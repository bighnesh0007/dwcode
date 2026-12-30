import mongoose from "mongoose";
import { DIFFICULTY_ENUM, PUZZLE_CATEGORY_ENUM, PUZZLE_TYPE_ENUM, MCD_OBJECTIVE_ENUM } from "@dwcode/shared";
import { modelFromSchema } from "./model.ts";

const OptionSchema = new mongoose.Schema({
  id: { type: String, required: true },
  label: { type: String, required: true },
  description: String,
  isCorrect: { type: Boolean, default: false },
});

const FlowNodeSchema = new mongoose.Schema({
  id: { type: String, required: true },
  connectorId: { type: String, required: true },
  operation: String,
  label: { type: String, required: true },
  config: { type: Map, of: String },
  dataweave: String,
});

const ErrorHandlerSchema = new mongoose.Schema({
  type: { type: String, enum: ["on-error-continue", "on-error-propagate"], required: true },
  nodes: [FlowNodeSchema],
});

const FlowDefinitionSchema = new mongoose.Schema({
  nodes: [FlowNodeSchema],
  errorHandler: ErrorHandlerSchema,
});

export const PuzzleSchema = new mongoose.Schema({
  title: { type: String, required: true },
  slug: { type: String, required: true, unique: true },
  category: { type: String, enum: PUZZLE_CATEGORY_ENUM, required: true },
  type: { type: String, enum: PUZZLE_TYPE_ENUM, required: true },
  difficulty: { type: String, enum: DIFFICULTY_ENUM, required: true },
  tags: [{ type: String }],
  mcdObjectives: [{ type: String, enum: MCD_OBJECTIVE_ENUM }],
  scenario: { type: String, required: true },
  options: [OptionSchema],
  /** Correct order of option ids (for ordering puzzles). */
  correctOrder: [{ type: String }],
  /** Flow to display in the visual renderer (debugging, predict, flow-builder). */
  flow: FlowDefinitionSchema,
  /** Explanation shown after answering. */
  explanation: { type: String, required: true },
  /** Seconds allowed for a time bonus (0 = no time limit). */
  timeLimitSeconds: { type: Number, default: 0 },
  /** Points for this puzzle, overrides formula when set. */
  pointsOverride: Number,
  createdAt: { type: Date, default: Date.now },
});

PuzzleSchema.index({ category: 1, difficulty: 1 });
PuzzleSchema.index({ mcdObjectives: 1 });

export const Puzzle = modelFromSchema("Puzzle", PuzzleSchema);

/** Per-user puzzle progress. */
export const PuzzleProgressSchema = new mongoose.Schema({
  userId: { type: String, required: true },
  puzzleId: { type: mongoose.Schema.Types.ObjectId, ref: "Puzzle", required: true },
  solved: { type: Boolean, default: false },
  attempts: { type: Number, default: 0 },
  firstAttempt: { type: Boolean, default: false },
  earnedPoints: { type: Number, default: 0 },
  solvedAt: Date,
});

PuzzleProgressSchema.index({ userId: 1, puzzleId: 1 }, { unique: true });
PuzzleProgressSchema.index({ userId: 1, solved: 1 });

export const PuzzleProgress = modelFromSchema("PuzzleProgress", PuzzleProgressSchema);

/** Community-submitted puzzle suggestions (pending moderation). */
const PuzzleSuggestionSchema = new mongoose.Schema({
  userId: { type: String, required: true },
  title: { type: String, required: true, maxlength: 200 },
  category: { type: String, enum: PUZZLE_CATEGORY_ENUM, required: true },
  type: { type: String, enum: PUZZLE_TYPE_ENUM, required: true },
  difficulty: { type: String, enum: DIFFICULTY_ENUM, required: true },
  scenario: { type: String, required: true, maxlength: 2000 },
  options: [{ label: { type: String, required: true }, isCorrect: { type: Boolean, default: false } }],
  explanation: { type: String, required: true, maxlength: 1000 },
  mcdObjectives: [{ type: String, enum: MCD_OBJECTIVE_ENUM }],
  status: { type: String, enum: ["pending", "approved", "rejected"], default: "pending" },
  createdAt: { type: Date, default: Date.now },
});

PuzzleSuggestionSchema.index({ userId: 1 });
PuzzleSuggestionSchema.index({ status: 1 });

export const PuzzleSuggestion = modelFromSchema("PuzzleSuggestion", PuzzleSuggestionSchema);
