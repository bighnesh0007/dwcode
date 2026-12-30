import { PuzzleController } from "../controllers/puzzle.controller.ts";
import { PuzzleProgressRepository, PuzzleRepository, PuzzleSuggestionRepository } from "../repositories/puzzle.repository.ts";
import { puzzleRoutes } from "../routes/v1/puzzle.routes.ts";
import { PuzzleService } from "../services/puzzle/puzzle.service.ts";
import type { DomainDeps, DomainModule } from "./types.ts";

export function buildPuzzlesDomain(deps: DomainDeps): DomainModule[] {
  const service = new PuzzleService(new PuzzleRepository(), new PuzzleProgressRepository(), new PuzzleSuggestionRepository());
  const controller = new PuzzleController(service);
  return [{ path: "/puzzles", router: puzzleRoutes(controller, deps.tokenVerifier) }];
}
