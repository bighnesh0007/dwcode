"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import { ArrowLeft, Check, ChevronRight, Clock, Link2, Loader2, RotateCcw, Trophy, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { apiRequest } from "@/lib/apiClient";
import { difficultyClassName, getPuzzleCategory } from "@dwcode/shared";
import { useAuth } from "@clerk/nextjs";
import type { Puzzle, PuzzleSubmitResult } from "@/lib/types";
import { cn } from "@/lib/utils";
import { FlowDiagram } from "@/components/mulesoft-lab/FlowDiagram";
import { FlowBuilder } from "@/components/mulesoft-lab/FlowBuilder";
import type { FlowNode } from "@dwcode/shared";

export default function PuzzlePage() {
  const { slug } = useParams<{ slug: string }>();
  const { isSignedIn, getToken } = useAuth();
  const [puzzle, setPuzzle] = useState<Puzzle | null>(null);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<string[]>([]);
  const [result, setResult] = useState<PuzzleSubmitResult | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [timer, setTimer] = useState(0);
  const [timerActive, setTimerActive] = useState(false);

  useEffect(() => {
    apiRequest<Puzzle>(`/api/v1/puzzles/${slug}`)
      .then((p) => {
        setPuzzle(p);
        if (p.timeLimitSeconds > 0) {
          setTimer(p.timeLimitSeconds);
          setTimerActive(true);
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [slug]);

  useEffect(() => {
    if (!timerActive || timer <= 0) return;
    const id = setInterval(() => {
      setTimer((t) => {
        if (t <= 1) {
          setTimerActive(false);
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [timerActive, timer]);

  const isOrdering = puzzle?.type === "ordering";
  const isDragDrop = puzzle?.type === "drag-drop";
  const isMultiSelect = puzzle?.type === "multi-select";

  const toggleOption = useCallback(
    (id: string) => {
      if (result) return;
      if (isOrdering || isDragDrop) {
        setSelected((prev) =>
          prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
        );
      } else if (isMultiSelect) {
        setSelected((prev) =>
          prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
        );
      } else {
        setSelected([id]);
      }
    },
    [result, isOrdering, isDragDrop, isMultiSelect],
  );

  const removeFromOrder = useCallback(
    (id: string) => {
      if (result) return;
      setSelected((prev) => prev.filter((x) => x !== id));
    },
    [result],
  );

  const handleSubmit = async () => {
    if (!puzzle || selected.length === 0 || !isSignedIn) return;
    setSubmitting(true);
    setTimerActive(false);
    try {
      const token = await getToken();
      const res = await apiRequest<PuzzleSubmitResult>(`/api/v1/puzzles/${slug}/submit`, {
        method: "POST",
        body: { answer: selected },
        token: token ?? undefined,
      });
      setResult(res);
    } catch {
      // show nothing
    } finally {
      setSubmitting(false);
    }
  };

  const reset = () => {
    setSelected([]);
    setResult(null);
    if (puzzle?.timeLimitSeconds) {
      setTimer(puzzle.timeLimitSeconds);
      setTimerActive(true);
    }
  };

  const cat = puzzle ? getPuzzleCategory(puzzle.category) : undefined;
  const dc = puzzle ? difficultyClassName(puzzle.difficulty) : undefined;

  // For ordering: map option ids to labels
  const optionMap = useMemo(() => {
    if (!puzzle) return new Map<string, string>();
    return new Map(puzzle.options.map((o) => [o.id, o.label]));
  }, [puzzle]);

  if (loading) {
    return (
      <div className="flex items-center gap-2 text-muted-foreground py-24 justify-center">
        <Loader2 className="w-4 h-4 animate-spin" /> Loading…
      </div>
    );
  }

  if (!puzzle) {
    return (
      <div className="container max-w-screen-lg mx-auto py-10 px-4">
        <p className="text-muted-foreground">Puzzle not found.</p>
      </div>
    );
  }

  return (
    <div className="container max-w-screen-lg mx-auto py-10 px-4 space-y-6">
      {/* Header */}
      <div className="flex items-start gap-3">
        <Link href={cat ? `/mulesoft-lab/${cat.id}` : "/mulesoft-lab"}>
          <Button variant="ghost" size="icon" className="mt-1"><ArrowLeft className="w-4 h-4" /></Button>
        </Link>
        <div className="flex-1 min-w-0">
          <h1 className="text-xl font-bold tracking-tight">{puzzle.title}</h1>
          <div className="flex flex-wrap gap-2 mt-1">
            {cat && <Badge variant="outline" className={cat.className.badge}>{cat.label}</Badge>}
            {dc && <Badge variant="outline" className={dc.badge}>{puzzle.difficulty}</Badge>}
            <Badge variant="outline" className="text-xs">{puzzle.type}</Badge>
          </div>
        </div>
        {puzzle.timeLimitSeconds > 0 && (
          <div className={cn(
            "flex items-center gap-1 text-sm font-mono px-2 py-1 rounded",
            timer <= 10 && timer > 0 ? "text-red-500 bg-red-500/10" : "text-muted-foreground bg-muted",
          )}>
            <Clock className="w-3.5 h-3.5" />
            {timer}s
          </div>
        )}
      </div>

      {/* Scenario */}
      <Card>
        <CardContent className="p-5 space-y-4">
          <div className="prose prose-sm dark:prose-invert max-w-none whitespace-pre-wrap">
            {puzzle.scenario}
          </div>
          {puzzle.flow && (
            <FlowDiagram flow={puzzle.flow} className="pt-2 border-t" />
          )}
        </CardContent>
      </Card>

      {/* Ordering: show selected order */}
      {(isOrdering || isDragDrop) && !puzzle.flow && selected.length > 0 && (
        <div className="space-y-2">
          <p className="text-sm font-medium text-muted-foreground">Your order:</p>
          <div className="flex flex-wrap gap-2">
            {selected.map((id, i) => (
              <button
                key={id}
                onClick={() => removeFromOrder(id)}
                disabled={Boolean(result)}
                className={cn(
                  "flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm border transition-colors",
                  result
                    ? result.correct
                      ? "border-green-500/50 bg-green-500/10 text-green-500"
                      : "border-red-500/50 bg-red-500/10 text-red-500"
                    : "border-primary/50 bg-primary/10 text-primary hover:bg-primary/20",
                )}
              >
                <span className="font-mono text-xs opacity-60">{i + 1}</span>
                {optionMap.get(id)}
                {!result && <X className="w-3 h-3 ml-1" />}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Flow Builder for ordering/drag-drop puzzles with flow data */}
      {(isOrdering || isDragDrop) && puzzle.flow && (
        <FlowBuilder
          palette={puzzle.flow.nodes as unknown as FlowNode[]}
          value={selected}
          onChange={setSelected}
          disabled={Boolean(result)}
          result={result?.correctAnswer ? { correctOrder: result.correctAnswer } : null}
        />
      )}

      {/* Options (for non-flow-builder puzzles) */}
      <div className={cn("grid gap-2", ((isOrdering || isDragDrop) && puzzle.flow) && "hidden")}>
        {puzzle.options.map((option) => {
          const isSelected = selected.includes(option.id);
          const isCorrectAnswer = result?.correctAnswer?.includes(option.id);
          const showCorrect = result && isCorrectAnswer;
          const showWrong = result && isSelected && !result.correct && !isCorrectAnswer;

          return (
            <button
              key={option.id}
              onClick={() => toggleOption(option.id)}
              disabled={Boolean(result)}
              className={cn(
                "w-full text-left border rounded-lg p-4 transition-all",
                result
                  ? showCorrect
                    ? "border-green-500 bg-green-500/10"
                    : showWrong
                      ? "border-red-500 bg-red-500/10"
                      : isSelected && result.correct
                        ? "border-green-500 bg-green-500/10"
                        : "border-border opacity-60"
                  : isSelected
                    ? "border-primary bg-primary/5 ring-1 ring-primary/30"
                    : "border-border hover:border-primary/40 hover:bg-muted/50",
              )}
            >
              <div className="flex items-start gap-3">
                <div className={cn(
                  "flex-shrink-0 w-5 h-5 rounded-full border-2 mt-0.5 flex items-center justify-center",
                  result
                    ? showCorrect || (isSelected && result.correct)
                      ? "border-green-500 bg-green-500 text-white"
                      : showWrong
                        ? "border-red-500 bg-red-500 text-white"
                        : "border-muted-foreground/30"
                    : isSelected
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-muted-foreground/30",
                )}>
                  {result && (showCorrect || (isSelected && result.correct)) && <Check className="w-3 h-3" />}
                  {result && showWrong && <X className="w-3 h-3" />}
                </div>
                <div>
                  <span className="font-medium text-sm">{option.label}</span>
                  {option.description && (
                    <p className="text-xs text-muted-foreground mt-0.5">{option.description}</p>
                  )}
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Result */}
      {result && (
        <Card className={result.correct ? "border-green-500/50" : "border-red-500/50"}>
          <CardContent className="p-5 space-y-3">
            <div className="flex items-center gap-2">
              {result.correct ? (
                <>
                  <Trophy className="w-5 h-5 text-green-500" />
                  <span className="font-semibold text-green-500">Correct! +{result.points} points</span>
                </>
              ) : (
                <>
                  <X className="w-5 h-5 text-red-500" />
                  <span className="font-semibold text-red-500">Not quite</span>
                </>
              )}
            </div>
            <div className="text-sm text-muted-foreground whitespace-pre-wrap">{result.explanation}</div>
          </CardContent>
        </Card>
      )}

      {/* Actions */}
      <div className="flex gap-3">
        {!result ? (
          <Button
            onClick={handleSubmit}
            disabled={selected.length === 0 || submitting || !isSignedIn}
            className="gap-2"
          >
            {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <ChevronRight className="w-4 h-4" />}
            {!isSignedIn ? "Sign in to submit" : "Submit"}
          </Button>
        ) : (
          <>
            <Button variant="outline" onClick={reset} className="gap-2">
              <RotateCcw className="w-4 h-4" /> Try again
            </Button>
            <Link href={cat ? `/mulesoft-lab/${cat.id}` : "/mulesoft-lab"}>
              <Button variant="outline" className="gap-2">
                <ChevronRight className="w-4 h-4" /> Next puzzle
              </Button>
            </Link>
          </>
        )}
      </div>

      {/* Share + MCD Objectives */}
      <div className="flex items-center justify-between text-xs text-muted-foreground">
        <div>
          {puzzle.mcdObjectives && puzzle.mcdObjectives.length > 0 && (
            <>
              <span className="font-medium">Exam objectives:</span>{" "}
              {puzzle.mcdObjectives.join(", ")}
            </>
          )}
        </div>
        <Button
          variant="ghost"
          size="sm"
          className="text-xs gap-1.5"
          onClick={() => navigator.clipboard.writeText(window.location.href)}
        >
          <Link2 className="w-3.5 h-3.5" /> Share
        </Button>
      </div>
    </div>
  );
}
