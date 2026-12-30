"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowLeft, BookOpen, CheckCircle2, GraduationCap, Loader2, Target } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { apiRequest } from "@/lib/apiClient";
import { useAuth } from "@clerk/nextjs";
import { SkillRadar } from "@/components/SkillRadar";
import type { McdObjectiveReadiness, PuzzleSummary } from "@/lib/types";

export default function PrepModePage() {
  const { isSignedIn, getToken } = useAuth();
  const [readiness, setReadiness] = useState<McdObjectiveReadiness[] | null>(null);
  const [sequence, setSequence] = useState<PuzzleSummary[] | null>(null);
  const [selectedExam, setSelectedExam] = useState<"all" | "MCD1" | "MCD2">("all");
  const [loading, setLoading] = useState(Boolean(isSignedIn));

  useEffect(() => {
    if (!isSignedIn) return;
    let cancelled = false;
    const load = async () => {
      const token = (await getToken()) ?? undefined;
      const [r, s] = await Promise.all([
        apiRequest<McdObjectiveReadiness[]>("/api/v1/puzzles/readiness", { token }),
        apiRequest<PuzzleSummary[]>("/api/v1/puzzles/prep", { token }),
      ]);
      if (!cancelled) {
        setReadiness(r);
        setSequence(s);
        setLoading(false);
      }
    };
    load().catch(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [isSignedIn, getToken]);

  if (!isSignedIn) {
    return (
      <div className="container max-w-screen-lg mx-auto py-10 px-4 text-center">
        <GraduationCap className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
        <h1 className="text-2xl font-bold mb-2">MCD Prep Mode</h1>
        <p className="text-muted-foreground">Sign in to track your exam readiness.</p>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex items-center gap-2 text-muted-foreground py-24 justify-center">
        <Loader2 className="w-4 h-4 animate-spin" /> Loading readiness data…
      </div>
    );
  }

  const filtered = readiness?.filter((o) => selectedExam === "all" || o.exam === selectedExam) ?? [];
  const totalPuzzles = filtered.reduce((s, o) => s + o.total, 0);
  const totalSolved = filtered.reduce((s, o) => s + o.solved, 0);
  const readyObjectives = filtered.filter((o) => o.total > 0 && o.solved >= o.total).length;
  const coveredObjectives = filtered.filter((o) => o.total > 0).length;

  const radarSkills = filtered
    .filter((o) => o.total > 0)
    .map((o) => ({ category: o.label, solved: o.solved, total: o.total }));

  return (
    <div className="container max-w-screen-lg mx-auto py-10 px-4 space-y-8">
      <div className="flex items-start gap-3">
        <Link href="/mulesoft-lab">
          <Button variant="ghost" size="icon" className="mt-1"><ArrowLeft className="w-4 h-4" /></Button>
        </Link>
        <div>
          <div className="flex items-center gap-3">
            <GraduationCap className="w-7 h-7 text-primary" />
            <h1 className="text-2xl font-bold tracking-tight">MCD Prep Mode</h1>
            <Badge variant="outline" className="text-xs border-primary/50 text-primary">Beta</Badge>
          </div>
          <p className="text-muted-foreground text-sm mt-1">
            Track your readiness for MuleSoft Certified Developer exams, objective by objective.
          </p>
        </div>
      </div>

      {/* Exam filter */}
      <div className="flex gap-2">
        {(["all", "MCD1", "MCD2"] as const).map((exam) => (
          <Badge
            key={exam}
            variant={selectedExam === exam ? "default" : "outline"}
            className="cursor-pointer"
            onClick={() => setSelectedExam(exam)}
          >
            {exam === "all" ? "All Objectives" : `${exam} Level ${exam === "MCD1" ? "1" : "2"}`}
          </Badge>
        ))}
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold">{readyObjectives}/{coveredObjectives}</div>
            <div className="text-xs text-muted-foreground">Objectives ready</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold">{totalSolved}/{totalPuzzles}</div>
            <div className="text-xs text-muted-foreground">Puzzles solved</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold">
              {totalPuzzles > 0 ? Math.round((totalSolved / totalPuzzles) * 100) : 0}%
            </div>
            <div className="text-xs text-muted-foreground">Overall readiness</div>
          </CardContent>
        </Card>
      </div>

      {/* Radar chart */}
      {radarSkills.length > 0 && (
        <Card>
          <CardContent className="p-6">
            <h2 className="text-sm font-semibold mb-4 flex items-center gap-2">
              <Target className="w-4 h-4" /> Readiness Radar
            </h2>
            <SkillRadar skills={radarSkills} />
          </CardContent>
        </Card>
      )}

      {/* Per-objective breakdown */}
      <div className="space-y-3">
        <h2 className="text-sm font-semibold flex items-center gap-2">
          <BookOpen className="w-4 h-4" /> Objective Breakdown
        </h2>
        {filtered.map((obj) => {
          const pct = obj.total > 0 ? Math.round((obj.solved / obj.total) * 100) : 0;
          const isComplete = obj.total > 0 && obj.solved >= obj.total;
          return (
            <Card key={obj.id} className={isComplete ? "border-green-500/30" : ""}>
              <CardContent className="p-4 space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      {isComplete && <CheckCircle2 className="w-4 h-4 text-green-500 flex-shrink-0" />}
                      <span className="font-medium text-sm">{obj.label}</span>
                      <Badge variant="outline" className="text-[10px] px-1.5">{obj.exam}</Badge>
                    </div>
                    <p className="text-xs text-muted-foreground mt-0.5">{obj.description}</p>
                  </div>
                  <span className="text-sm font-mono text-muted-foreground flex-shrink-0">
                    {obj.solved}/{obj.total}
                  </span>
                </div>
                <div className="h-1.5 rounded-full bg-muted overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all ${isComplete ? "bg-green-500" : "bg-primary"}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Unsolved sequence */}
      {sequence && sequence.length > 0 && (
        <div className="space-y-3">
          <h2 className="text-sm font-semibold">Next puzzles to solve ({sequence.length} remaining)</h2>
          <div className="grid gap-2 sm:grid-cols-2">
            {sequence.slice(0, 10).map((p) => (
              <Link key={p.slug} href={`/mulesoft-lab/puzzle/${p.slug}`}>
                <Card className="hover:border-primary/50 transition-colors cursor-pointer">
                  <CardContent className="p-3 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <span className="text-sm font-medium truncate block">{p.title}</span>
                      <span className="text-xs text-muted-foreground">{p.category} · {p.difficulty}</span>
                    </div>
                    <Badge variant="outline" className="text-[10px] flex-shrink-0">{p.type}</Badge>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
          {sequence.length > 10 && (
            <p className="text-xs text-muted-foreground text-center">
              and {sequence.length - 10} more…
            </p>
          )}
        </div>
      )}

      {sequence?.length === 0 && (
        <div className="text-center py-8">
          <CheckCircle2 className="w-12 h-12 text-green-500 mx-auto mb-3" />
          <h2 className="text-lg font-semibold">All puzzles complete!</h2>
          <p className="text-muted-foreground text-sm">You&apos;ve solved every available MCD prep puzzle.</p>
        </div>
      )}
    </div>
  );
}
