import { puzzlePoints, PUZZLE_CATEGORIES, MCD_OBJECTIVE_DETAILS } from "@dwcode/shared";
import { NotFoundError } from "../../errors/AppError.ts";
import type { PuzzleProgressRepository, PuzzleRepository, PuzzleSuggestionRepository } from "../../repositories/puzzle.repository.ts";
import { ForbiddenError } from "../../errors/AppError.ts";

interface OptionDoc {
  id: string;
  label: string;
  description?: string | null;
  isCorrect: boolean;
}

export class PuzzleService {
  constructor(
    private readonly puzzles: PuzzleRepository,
    private readonly progressRepo: PuzzleProgressRepository,
    private readonly suggestions?: PuzzleSuggestionRepository,
  ) {}

  async list(category?: string, difficulty?: string) {
    return this.puzzles.list(category, difficulty);
  }

  async get(slug: string) {
    const puzzle = await this.puzzles.getBySlug(slug);
    if (!puzzle) throw new NotFoundError("Puzzle not found.");
    const options = (puzzle.options ?? []) as unknown as OptionDoc[];
    return {
      ...puzzle,
      options: options.map((o) => ({
        id: o.id,
        label: o.label,
        description: o.description,
      })),
      correctOrder: undefined,
    };
  }

  async submit(userId: string, slug: string, answer: string[]) {
    const puzzle = await this.puzzles.getBySlug(slug);
    if (!puzzle) throw new NotFoundError("Puzzle not found.");

    const existing = await this.progressRepo.getOne(userId, String(puzzle._id));
    const isFirstAttempt = !existing;
    const options = (puzzle.options ?? []) as unknown as OptionDoc[];

    let correct = false;
    if (puzzle.type === "ordering" || puzzle.type === "drag-drop") {
      correct = JSON.stringify(answer) === JSON.stringify(puzzle.correctOrder);
    } else if (puzzle.type === "multi-select") {
      const correctIds = options.filter((o) => o.isCorrect).map((o) => o.id).sort();
      correct = JSON.stringify([...answer].sort()) === JSON.stringify(correctIds);
    } else {
      const correctId = options.find((o) => o.isCorrect)?.id;
      correct = answer.length === 1 && answer[0] === correctId;
    }

    const points = correct ? puzzlePoints(puzzle.difficulty, isFirstAttempt, false, 0) : 0;
    await this.progressRepo.upsert(userId, String(puzzle._id), correct, isFirstAttempt, points);

    return {
      correct,
      points,
      explanation: puzzle.explanation,
      correctAnswer: correct
        ? undefined
        : puzzle.type === "ordering" || puzzle.type === "drag-drop"
          ? puzzle.correctOrder
          : options.filter((o) => o.isCorrect).map((o) => o.id),
    };
  }

  async userProgress(userId: string) {
    const [all, stats] = await Promise.all([
      this.progressRepo.getForUser(userId),
      this.progressRepo.stats(userId),
    ]);
    return { progress: all, ...stats };
  }

  async categories() {
    const counts: Record<string, number> = {};
    for (const cat of PUZZLE_CATEGORIES) {
      counts[cat.id] = await this.puzzles.count(cat.id);
    }
    return counts;
  }

  async readiness(userId: string) {
    const [objectiveCounts, solvedIds] = await Promise.all([
      this.puzzles.countByObjective(),
      this.progressRepo.solvedPuzzleIds(userId),
    ]);

    const allPuzzles = await this.puzzles.list();
    const solvedByObjective: Record<string, number> = {};
    for (const p of allPuzzles) {
      if (!solvedIds.has(String(p._id))) continue;
      for (const obj of p.mcdObjectives ?? []) {
        solvedByObjective[obj] = (solvedByObjective[obj] ?? 0) + 1;
      }
    }

    return MCD_OBJECTIVE_DETAILS.map((obj) => ({
      id: obj.id,
      exam: obj.exam,
      label: obj.label,
      description: obj.description,
      total: objectiveCounts[obj.id] ?? 0,
      solved: solvedByObjective[obj.id] ?? 0,
    }));
  }

  async puzzleOfTheDay() {
    const total = await this.puzzles.count();
    if (total === 0) return null;
    const today = new Date();
    const dayHash = today.getFullYear() * 10000 + (today.getMonth() + 1) * 100 + today.getDate();
    const index = dayHash % total;
    const [puzzle] = await this.puzzles.listPaginated(index, 1);
    return puzzle ?? null;
  }

  async prepSequence(userId: string, objective?: string) {
    const solvedIds = await this.progressRepo.solvedPuzzleIds(userId);
    const objectives = objective ? [objective] : MCD_OBJECTIVE_DETAILS.map((o) => o.id);

    const puzzles = [];
    for (const obj of objectives) {
      const objPuzzles = await this.puzzles.listByObjective(obj);
      for (const p of objPuzzles) {
        if (!solvedIds.has(String(p._id))) {
          puzzles.push(p);
        }
      }
    }

    // Deduplicate by _id
    const seen = new Set<string>();
    return puzzles.filter((p) => {
      const id = String(p._id);
      if (seen.has(id)) return false;
      seen.add(id);
      return true;
    });
  }

  async suggest(userId: string, data: {
    title: string;
    category: string;
    type: string;
    difficulty: string;
    scenario: string;
    options: { label: string; isCorrect: boolean }[];
    explanation: string;
    mcdObjectives?: string[] | undefined;
  }) {
    if (!this.suggestions) throw new Error("Suggestions not configured.");
    const count = await this.suggestions.countByUser(userId);
    if (count >= 20) throw new ForbiddenError("You have reached the maximum number of pending suggestions.");
    return this.suggestions.create({ ...data, userId });
  }

  async mySuggestions(userId: string) {
    if (!this.suggestions) return [];
    return this.suggestions.listByUser(userId);
  }
}
