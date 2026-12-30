"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowLeft, CheckCircle2, Lightbulb, Loader2, Plus, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { apiRequest } from "@/lib/apiClient";
import { useAuth } from "@clerk/nextjs";
import { PUZZLE_CATEGORIES, PUZZLE_TYPES, MCD_OBJECTIVE_DETAILS, DIFFICULTY_TIERS } from "@dwcode/shared";

interface OptionDraft {
  label: string;
  isCorrect: boolean;
}

export default function SuggestPuzzlePage() {
  const { isSignedIn, getToken } = useAuth();
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState(PUZZLE_CATEGORIES[0].id);
  const [type, setType] = useState<string>(PUZZLE_TYPES[0]);
  const [difficulty, setDifficulty] = useState(DIFFICULTY_TIERS[0].id);
  const [scenario, setScenario] = useState("");
  const [options, setOptions] = useState<OptionDraft[]>([
    { label: "", isCorrect: true },
    { label: "", isCorrect: false },
  ]);
  const [explanation, setExplanation] = useState("");
  const [mcdObjectives, setMcdObjectives] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const addOption = () => setOptions([...options, { label: "", isCorrect: false }]);
  const removeOption = (i: number) => setOptions(options.filter((_, idx) => idx !== i));
  const updateOption = (i: number, field: keyof OptionDraft, value: string | boolean) => {
    const next = [...options];
    next[i] = { ...next[i], [field]: value };
    setOptions(next);
  };

  const toggleObjective = (id: string) => {
    setMcdObjectives((prev) =>
      prev.includes(id) ? prev.filter((o) => o !== id) : [...prev, id],
    );
  };

  const handleSubmit = async () => {
    if (!isSignedIn) return;
    setError(null);
    setSubmitting(true);
    try {
      const token = (await getToken()) ?? undefined;
      await apiRequest("/api/v1/puzzles/suggest", {
        method: "POST",
        body: {
          title,
          category,
          type,
          difficulty,
          scenario,
          options: options.filter((o) => o.label.trim()),
          explanation,
          ...(mcdObjectives.length > 0 ? { mcdObjectives } : {}),
        },
        token,
      });
      setSubmitted(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to submit.");
    } finally {
      setSubmitting(false);
    }
  };

  if (!isSignedIn) {
    return (
      <div className="container max-w-screen-lg mx-auto py-10 px-4 text-center">
        <Lightbulb className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
        <h1 className="text-2xl font-bold mb-2">Suggest a Puzzle</h1>
        <p className="text-muted-foreground">Sign in to submit puzzle suggestions.</p>
      </div>
    );
  }

  if (submitted) {
    return (
      <div className="container max-w-screen-lg mx-auto py-10 px-4 text-center space-y-4">
        <CheckCircle2 className="w-12 h-12 text-green-500 mx-auto" />
        <h1 className="text-2xl font-bold">Suggestion Submitted!</h1>
        <p className="text-muted-foreground">Your puzzle will be reviewed before appearing in the lab.</p>
        <div className="flex gap-3 justify-center">
          <Button variant="outline" onClick={() => { setSubmitted(false); setTitle(""); setScenario(""); setExplanation(""); setOptions([{ label: "", isCorrect: true }, { label: "", isCorrect: false }]); }}>
            Submit Another
          </Button>
          <Link href="/mulesoft-lab">
            <Button>Back to Lab</Button>
          </Link>
        </div>
      </div>
    );
  }

  const canSubmit = title.trim().length >= 3 && scenario.trim().length >= 10 && explanation.trim().length >= 5 && options.filter((o) => o.label.trim()).length >= 2 && options.some((o) => o.isCorrect);

  return (
    <div className="container max-w-screen-md mx-auto py-10 px-4 space-y-6">
      <div className="flex items-start gap-3">
        <Link href="/mulesoft-lab">
          <Button variant="ghost" size="icon" className="mt-1"><ArrowLeft className="w-4 h-4" /></Button>
        </Link>
        <div>
          <div className="flex items-center gap-3">
            <Lightbulb className="w-6 h-6 text-primary" />
            <h1 className="text-2xl font-bold tracking-tight">Suggest a Puzzle</h1>
            <Badge variant="outline" className="text-xs border-primary/50 text-primary">Community</Badge>
          </div>
          <p className="text-muted-foreground text-sm mt-1">
            Help grow the puzzle library. Your suggestion will be reviewed before going live.
          </p>
        </div>
      </div>

      <Card>
        <CardContent className="p-6 space-y-5">
          <div className="space-y-1.5">
            <label className="text-sm font-medium">Title</label>
            <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Which connector handles scheduled polling?" maxLength={200} />
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="space-y-1.5">
              <label className="text-sm font-medium">Category</label>
              <select value={category} onChange={(e) => setCategory(e.target.value)} className="w-full rounded-md border bg-background px-3 py-2 text-sm">
                {PUZZLE_CATEGORIES.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium">Type</label>
              <select value={type} onChange={(e) => setType(e.target.value)} className="w-full rounded-md border bg-background px-3 py-2 text-sm">
                {PUZZLE_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium">Difficulty</label>
              <select value={difficulty} onChange={(e) => setDifficulty(e.target.value)} className="w-full rounded-md border bg-background px-3 py-2 text-sm">
                {DIFFICULTY_TIERS.map((d) => <option key={d.id} value={d.id}>{d.id}</option>)}
              </select>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-medium">Scenario</label>
            <Textarea value={scenario} onChange={(e) => setScenario(e.target.value)} placeholder="Describe the puzzle scenario…" rows={4} maxLength={2000} />
          </div>

          <div className="space-y-3">
            <label className="text-sm font-medium">Options</label>
            {options.map((opt, i) => (
              <div key={i} className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={opt.isCorrect}
                  onChange={(e) => updateOption(i, "isCorrect", e.target.checked)}
                  className="rounded"
                  title="Mark as correct answer"
                />
                <Input
                  value={opt.label}
                  onChange={(e) => updateOption(i, "label", e.target.value)}
                  placeholder={`Option ${i + 1}`}
                  className="flex-1"
                  maxLength={300}
                />
                {options.length > 2 && (
                  <Button variant="ghost" size="icon" onClick={() => removeOption(i)}>
                    <Trash2 className="w-3.5 h-3.5" />
                  </Button>
                )}
              </div>
            ))}
            {options.length < 8 && (
              <Button variant="outline" size="sm" onClick={addOption} className="gap-1.5">
                <Plus className="w-3.5 h-3.5" /> Add Option
              </Button>
            )}
            <p className="text-xs text-muted-foreground">Check the box next to correct answer(s).</p>
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-medium">Explanation</label>
            <Textarea value={explanation} onChange={(e) => setExplanation(e.target.value)} placeholder="Explain why the correct answer(s) are right…" rows={3} maxLength={1000} />
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-medium">MCD Objectives (optional)</label>
            <div className="flex flex-wrap gap-1.5">
              {MCD_OBJECTIVE_DETAILS.map((obj) => (
                <Badge
                  key={obj.id}
                  variant={mcdObjectives.includes(obj.id) ? "default" : "outline"}
                  className="cursor-pointer text-[10px]"
                  onClick={() => toggleObjective(obj.id)}
                >
                  {obj.label}
                </Badge>
              ))}
            </div>
          </div>

          {error && <p className="text-sm text-red-500">{error}</p>}

          <Button onClick={handleSubmit} disabled={!canSubmit || submitting} className="gap-2">
            {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Lightbulb className="w-4 h-4" />}
            Submit Suggestion
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
