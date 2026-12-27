/**
 * Submit: grade → record → reward → publish. The server-side replacement for
 * the Next.js POST /api/submissions, with the same rules:
 *
 *   - the verdict is computed here, from the problem document; the request
 *     carries only { problemId, code, input? } (audit C-4)
 *   - identity comes from the verified token and Clerk, never the body
 *   - coins are paid against this verdict, on a user's FIRST Accepted for a
 *     problem only: the first-solve coins plus the difficulty bonus. Paying the
 *     bonus on every Accepted let one solved Expert problem be resubmitted for
 *     35 coins a time, about 420 a minute at the submission rate limit.
 *
 * And one rule the Next.js route could not keep: when the compiler is
 * unavailable, NOTHING is recorded and no coins move. The job fails, the queue
 * retries it, and the user is told to resubmit only if every attempt fails.
 */
import { COIN_RULES, coinRewardFor, type GradeResult, type TestResult } from "@dwcode/shared";
import { CompilerUnavailableError, NotFoundError } from "../../errors/AppError.ts";
import { contextLogger } from "../../lib/logger.ts";
import type { CoinsRepository } from "../../repositories/coins.repository.ts";
import type { ProblemRepository } from "../../repositories/problem.repository.ts";
import type { SubmissionRepository } from "../../repositories/submission.repository.ts";
import type { IdentityProvider } from "../../types/ports.ts";
import type { AcceptedRewards } from "../engagement/engagement.service.ts";
import type { GradingService } from "../grading/grading.service.ts";
import type { PublishSolutionJob } from "../github/solutionPublisher.ts";

export interface SubmitCommand {
  userId: string;
  problemId: string;
  code: string;
  input?: string;
}

export interface SubmitOutcome {
  submissionId: string;
  problemSlug: string;
  status: GradeResult["status"];
  summary: string;
  results: TestResult[];
  executionTime: string;
  output: string;
  createdAt: string;
  /** Accepted only: daily bonus paid and achievements unlocked by this solve. */
  rewards?: AcceptedRewards;
}

export class SubmissionService {
  constructor(
    private readonly problems: ProblemRepository,
    private readonly submissions: SubmissionRepository,
    private readonly coins: CoinsRepository,
    private readonly identity: IdentityProvider,
    private readonly grading: GradingService,
    /** Fire-and-forget: GitHub publishing is its own retried job. */
    private readonly publishSolution: (job: PublishSolutionJob) => Promise<void>,
    /** Daily bonus and newly unlocked achievements, after an Accepted verdict is recorded. */
    private readonly rewardAccepted?: (userId: string, problemSlug: string, submissionId: string) => Promise<AcceptedRewards>,
  ) {}

  async submit(cmd: SubmitCommand): Promise<SubmitOutcome> {
    const log = contextLogger();
    const problem = await this.problems.findForGrading(cmd.problemId);
    if (!problem) throw new NotFoundError("Problem not found.");

    const grade = await this.grading.grade(cmd.code, problem);
    if (grade.unavailable) {
      // Thrown, not returned: the queue retries a thrown job, and nothing below
      // — the record, the coins — may happen for a verdict we did not reach.
      throw new CompilerUnavailableError("The compiler is unavailable. Your submission was not recorded.", 5);
    }

    const user = await this.identity.getUser(cmd.userId);
    const saved = await this.submissions.create({
      problemId: problem.id,
      problemSlug: problem.slug,
      userId: cmd.userId,
      userName: user?.displayName ?? "Anonymous",
      userImageUrl: user?.imageUrl ?? "",
      code: cmd.code,
      input: typeof cmd.input === "string" ? cmd.input : "{}",
      output: grade.output,
      status: grade.status,
      executionTime: grade.executionTime,
    });

    let rewards: AcceptedRewards | undefined;
    if (grade.status === "Accepted") {
      // The submission is recorded; a reward failure must not undo or fail it.
      try {
        if (!(await this.submissions.hasOtherAccepted(cmd.userId, problem.id, saved.id))) {
          await this.coins.award(cmd.userId, COIN_RULES.firstSolve, "first_solve", `First solve: ${problem.slug}`);
          await this.coins.award(cmd.userId, coinRewardFor(problem.difficulty), "difficulty_bonus", `${problem.difficulty} problem solved`);
        }
      } catch (err) {
        log.error({ err, submissionId: saved.id }, "[submissions] coin award failed");
      }
      if (this.rewardAccepted) {
        try {
          rewards = await this.rewardAccepted(cmd.userId, problem.slug, saved.id);
        } catch (err) {
          log.error({ err, submissionId: saved.id }, "[submissions] engagement rewards failed");
        }
      }
      void this.publishSolution({
        userId: cmd.userId,
        problem: { title: problem.title, slug: problem.slug, difficulty: problem.difficulty },
        code: cmd.code,
      }).catch((err: unknown) => log.warn({ err }, "[submissions] could not enqueue GitHub publish"));
    }

    return {
      submissionId: saved.id,
      problemSlug: problem.slug,
      status: grade.status,
      summary: grade.summary,
      results: grade.results,
      executionTime: grade.executionTime,
      output: grade.output,
      createdAt: saved.createdAt.toISOString(),
      ...(rewards ? { rewards } : {}),
    };
  }
}
