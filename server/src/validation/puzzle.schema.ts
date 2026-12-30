import { z } from "zod";
import { PUZZLE_CATEGORY_ENUM, PUZZLE_TYPE_ENUM, DIFFICULTY_ENUM, MCD_OBJECTIVE_ENUM } from "@dwcode/shared";

export const puzzleSlugParams = z.object({ slug: z.string().min(1).max(200) }).strict();

export const submitPuzzleSchema = z
  .object({ answer: z.array(z.string().min(1).max(100)).min(1).max(20) })
  .strict();
export type SubmitPuzzleInput = z.infer<typeof submitPuzzleSchema>;

export const puzzleListQuery = z.object({
  category: z.string().min(1).max(40).optional(),
  difficulty: z.string().min(1).max(20).optional(),
}).strict();

export const suggestPuzzleSchema = z.object({
  title: z.string().min(3).max(200),
  category: z.enum(PUZZLE_CATEGORY_ENUM as unknown as [string, ...string[]]),
  type: z.enum(PUZZLE_TYPE_ENUM as unknown as [string, ...string[]]),
  difficulty: z.enum(DIFFICULTY_ENUM as unknown as [string, ...string[]]),
  scenario: z.string().min(10).max(2000),
  options: z.array(z.object({
    label: z.string().min(1).max(300),
    isCorrect: z.boolean(),
  })).min(2).max(8),
  explanation: z.string().min(5).max(1000),
  mcdObjectives: z.array(z.enum(MCD_OBJECTIVE_ENUM as unknown as [string, ...string[]])).max(5).optional(),
}).strict();
export type SuggestPuzzleInput = z.infer<typeof suggestPuzzleSchema>;
