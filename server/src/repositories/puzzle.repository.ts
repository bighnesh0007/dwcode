import { Puzzle, PuzzleProgress, PuzzleSuggestion } from "../models/Puzzle.ts";

export class PuzzleRepository {
  async list(category?: string, difficulty?: string) {
    const filter: Record<string, string> = {};
    if (category) filter.category = category;
    if (difficulty) filter.difficulty = difficulty;
    return Puzzle.find(filter)
      .select("title slug category type difficulty tags mcdObjectives timeLimitSeconds")
      .sort({ category: 1, difficulty: 1 })
      .lean();
  }

  async getBySlug(slug: string) {
    return Puzzle.findOne({ slug }).lean();
  }

  async getById(id: string) {
    return Puzzle.findById(id).lean();
  }

  async count(category?: string) {
    const filter: Record<string, string> = {};
    if (category) filter.category = category;
    return Puzzle.countDocuments(filter);
  }

  async listPaginated(skip: number, limit: number) {
    return Puzzle.find()
      .select("title slug category type difficulty tags mcdObjectives timeLimitSeconds")
      .sort({ _id: 1 })
      .skip(skip)
      .limit(limit)
      .lean();
  }

  async countByObjective(): Promise<Record<string, number>> {
    const result = await Puzzle.aggregate<{ _id: string; count: number }>([
      { $unwind: "$mcdObjectives" },
      { $group: { _id: "$mcdObjectives", count: { $sum: 1 } } },
    ]);
    return Object.fromEntries(result.map((r) => [r._id, r.count]));
  }

  async listByObjective(objective: string) {
    return Puzzle.find({ mcdObjectives: objective })
      .select("title slug category type difficulty tags mcdObjectives timeLimitSeconds")
      .sort({ difficulty: 1 })
      .lean();
  }
}

export class PuzzleProgressRepository {
  async getForUser(userId: string) {
    return PuzzleProgress.find({ userId }).lean();
  }

  async getOne(userId: string, puzzleId: string) {
    return PuzzleProgress.findOne({ userId, puzzleId }).lean();
  }

  async upsert(userId: string, puzzleId: string, solved: boolean, firstAttempt: boolean, points: number) {
    return PuzzleProgress.findOneAndUpdate(
      { userId, puzzleId },
      {
        $set: { solved, firstAttempt, earnedPoints: points, ...(solved ? { solvedAt: new Date() } : {}) },
        $inc: { attempts: 1 },
        $setOnInsert: { userId, puzzleId },
      },
      { upsert: true, returnDocument: "after" },
    ).lean();
  }

  async stats(userId: string) {
    const progress = await PuzzleProgress.find({ userId, solved: true }).lean();
    const totalPoints = progress.reduce((sum, p) => sum + (p.earnedPoints ?? 0), 0);
    return { solved: progress.length, totalPoints };
  }

  async solvedPuzzleIds(userId: string): Promise<Set<string>> {
    const docs = await PuzzleProgress.find({ userId, solved: true }).select("puzzleId").lean();
    return new Set(docs.map((d) => String(d.puzzleId)));
  }
}

export class PuzzleSuggestionRepository {
  async create(data: Record<string, unknown>) {
    return PuzzleSuggestion.create(data);
  }

  async listByUser(userId: string) {
    return PuzzleSuggestion.find({ userId }).sort({ createdAt: -1 }).lean();
  }

  async countByUser(userId: string) {
    return PuzzleSuggestion.countDocuments({ userId });
  }
}
