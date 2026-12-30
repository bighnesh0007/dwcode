import type { Request, Response } from "express";
import { UnauthenticatedError } from "../errors/AppError.ts";
import { validatedBody, validatedParams, validatedQuery } from "../middleware/validate.ts";
import type { PuzzleService } from "../services/puzzle/puzzle.service.ts";
import { created, ok } from "../utils/respond.ts";
import type { SubmitPuzzleInput, SuggestPuzzleInput } from "../validation/puzzle.schema.ts";

function requireUser(req: Request): string {
  const userId = req.auth?.userId;
  if (!userId) throw new UnauthenticatedError("Authentication required.");
  return userId;
}

export class PuzzleController {
  constructor(private readonly service: PuzzleService) {}

  list = async (req: Request, res: Response): Promise<void> => {
    const { category, difficulty } = validatedQuery<{ category?: string; difficulty?: string }>(req);
    ok(res, await this.service.list(category, difficulty));
  };

  get = async (req: Request, res: Response): Promise<void> => {
    const { slug } = validatedParams<{ slug: string }>(req);
    ok(res, await this.service.get(slug));
  };

  submit = async (req: Request, res: Response): Promise<void> => {
    const userId = requireUser(req);
    const { slug } = validatedParams<{ slug: string }>(req);
    const { answer } = validatedBody<SubmitPuzzleInput>(req);
    ok(res, await this.service.submit(userId, slug, answer));
  };

  progress = async (req: Request, res: Response): Promise<void> => {
    ok(res, await this.service.userProgress(requireUser(req)));
  };

  categories = async (_req: Request, res: Response): Promise<void> => {
    ok(res, await this.service.categories());
  };

  daily = async (_req: Request, res: Response): Promise<void> => {
    ok(res, await this.service.puzzleOfTheDay());
  };

  readiness = async (req: Request, res: Response): Promise<void> => {
    ok(res, await this.service.readiness(requireUser(req)));
  };

  prepSequence = async (req: Request, res: Response): Promise<void> => {
    const { objective } = validatedQuery<{ objective?: string }>(req);
    ok(res, await this.service.prepSequence(requireUser(req), objective));
  };

  suggest = async (req: Request, res: Response): Promise<void> => {
    const userId = requireUser(req);
    const body = validatedBody<SuggestPuzzleInput>(req);
    created(res, await this.service.suggest(userId, body));
  };

  mySuggestions = async (req: Request, res: Response): Promise<void> => {
    ok(res, await this.service.mySuggestions(requireUser(req)));
  };
}
