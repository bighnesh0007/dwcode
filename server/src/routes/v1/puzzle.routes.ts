import express, { Router } from "express";
import { LIMITS } from "../../config/constants.ts";
import type { PuzzleController } from "../../controllers/puzzle.controller.ts";
import { optionalAuth, requireAuth } from "../../middleware/auth.ts";
import { createLimiter } from "../../middleware/rateLimit.ts";
import { validate } from "../../middleware/validate.ts";
import type { TokenVerifier } from "../../types/ports.ts";
import { puzzleListQuery, puzzleSlugParams, submitPuzzleSchema, suggestPuzzleSchema } from "../../validation/puzzle.schema.ts";

const json = () => express.json({ limit: LIMITS.body.default });

/** /api/v1/puzzles */
export function puzzleRoutes(c: PuzzleController, verifier: TokenVerifier): Router {
  const router = Router();
  const auth = requireAuth(verifier);
  const optAuth = optionalAuth(verifier);

  router.get("/", createLimiter("read"), optAuth, validate({ query: puzzleListQuery }), c.list);
  router.get("/categories", createLimiter("read"), c.categories);
  router.get("/progress", createLimiter("read"), auth, c.progress);
  router.get("/readiness", createLimiter("read"), auth, c.readiness);
  router.get("/prep", createLimiter("read"), auth, c.prepSequence);
  router.get("/daily", createLimiter("read"), c.daily);
  router.post("/suggest", createLimiter("write"), auth, json(), validate({ body: suggestPuzzleSchema }), c.suggest);
  router.get("/suggestions/mine", createLimiter("read"), auth, c.mySuggestions);
  router.get("/:slug", createLimiter("read"), optAuth, validate({ params: puzzleSlugParams }), c.get);
  router.post("/:slug/submit", createLimiter("write"), auth, json(), validate({ params: puzzleSlugParams, body: submitPuzzleSchema }), c.submit);

  return router;
}
