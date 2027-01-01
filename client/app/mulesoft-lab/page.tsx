"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { apiRequest } from "@/lib/apiClient";
import { PUZZLE_CATEGORIES, type PuzzleCategory } from "@dwcode/shared";
import { Bug, Building2, Calendar, Eye, FlaskConical, GraduationCap, Lightbulb, Loader2, Plug, Share2, ShieldAlert, Workflow } from "lucide-react";
import { useAuth } from "@clerk/nextjs";
import type { PuzzleProgressSummary, PuzzleSummary } from "@/lib/types";

const ICONS: Record<string, React.ReactNode> = {
  Plug: <Plug className="w-6 h-6" />,
  Workflow: <Workflow className="w-6 h-6" />,
  Bug: <Bug className="w-6 h-6" />,
  Eye: <Eye className="w-6 h-6" />,
  Building2: <Building2 className="w-6 h-6" />,
  ShieldAlert: <ShieldAlert className="w-6 h-6" />,
};

export default function MuleSoftLabPage() {
  const { isSignedIn } = useAuth();
  const [counts, setCounts] = useState<Record<string, number> | null>(null);
  const [progress, setProgress] = useState<PuzzleProgressSummary | null>(null);
  const [daily, setDaily] = useState<PuzzleSummary | null>(null);

  useEffect(() => {
    apiRequest<Record<string, number>>("/api/v1/puzzles/categories")
      .then(setCounts)
      .catch(() => setCounts({}));
    apiRequest<PuzzleSummary>("/api/v1/puzzles/daily")
      .then(setDaily)
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!isSignedIn) return;
    apiRequest<PuzzleProgressSummary>("/api/v1/puzzles/progress")
      .then(setProgress)
      .catch(() => {});
  }, [isSignedIn]);


  return (
    <div className="container max-w-screen-lg mx-auto py-10 px-4 space-y-8">
      <div>
        <div className="flex items-center gap-3">
          <FlaskConical className="w-8 h-8 text-primary" />
          <h1 className="text-3xl font-bold tracking-tight">MuleSoft Lab</h1>
          <Badge variant="outline" className="text-xs border-primary/50 text-primary">Beta</Badge>
        </div>
        <p className="text-muted-foreground mt-2 max-w-2xl">
          Interactive puzzles that teach MuleSoft beyond DataWeave. Connectors, flows,
          error handling, architecture — the integration context DataWeave lives inside.
        </p>
      </div>

      {progress && (
        <div className="flex gap-6 text-sm">
          <div className="flex flex-col items-center px-4 py-2 rounded-lg bg-muted">
            <span className="text-2xl font-bold">{progress.solved}</span>
            <span className="text-muted-foreground">Solved</span>
          </div>
          <div className="flex flex-col items-center px-4 py-2 rounded-lg bg-muted">
            <span className="text-2xl font-bold">{progress.totalPoints}</span>
            <span className="text-muted-foreground">Points</span>
          </div>
        </div>
      )}

      {/* Puzzle of the Day */}
      {daily && (
        <Link href={`/mulesoft-lab/puzzle/${daily.slug}`}>
          <Card className="hover:border-primary/50 transition-colors cursor-pointer border-primary/20 bg-primary/5">
            <CardContent className="p-5 flex items-center gap-4">
              <div className="flex-shrink-0 w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                <Calendar className="w-5 h-5 text-primary" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-primary uppercase tracking-wider">Puzzle of the Day</span>
                </div>
                <h3 className="font-semibold mt-0.5">{daily.title}</h3>
                <p className="text-xs text-muted-foreground">{daily.category} · {daily.difficulty} · {daily.type}</p>
              </div>
              <Share2
                className="w-4 h-4 text-muted-foreground flex-shrink-0"
                onClick={(e) => {
                  e.preventDefault();
                  void navigator.clipboard.writeText(window.location.origin + "/mulesoft-lab/puzzle/" + daily.slug);
                }}
              />
            </CardContent>
          </Card>
        </Link>
      )}

      {counts === null ? (
        <div className="flex items-center gap-2 text-muted-foreground py-16 justify-center">
          <Loader2 className="w-4 h-4 animate-spin" /> Loading…
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {PUZZLE_CATEGORIES.map((cat: PuzzleCategory) => (
            <CategoryCard key={cat.id} category={cat} count={counts[cat.id] ?? 0} />
          ))}
        </div>
      )}

      {/* Quick links */}
      <div className="flex flex-wrap gap-3">
        <Link href="/mulesoft-lab/prep">
          <Badge variant="outline" className="px-3 py-1.5 text-sm cursor-pointer hover:bg-muted">
            <GraduationCap className="w-3.5 h-3.5 mr-1.5" /> MCD Prep Mode
          </Badge>
        </Link>
        <Link href="/mulesoft-lab/connectors">
          <Badge variant="outline" className="px-3 py-1.5 text-sm cursor-pointer hover:bg-muted">
            <Plug className="w-3.5 h-3.5 mr-1.5" /> Connector Reference
          </Badge>
        </Link>
        <Link href="/mulesoft-lab/suggest">
          <Badge variant="outline" className="px-3 py-1.5 text-sm cursor-pointer hover:bg-muted">
            <Lightbulb className="w-3.5 h-3.5 mr-1.5" /> Suggest a Puzzle
          </Badge>
        </Link>
        <Link href="/mulesoft-lab/playground">
          <Badge variant="outline" className="px-3 py-1.5 text-sm cursor-pointer hover:bg-muted border-primary/30">
            <Workflow className="w-3.5 h-3.5 mr-1.5" /> Flow Playground
          </Badge>
        </Link>
      </div>

      <div className="border rounded-lg p-6 bg-muted/30 space-y-3">
        <h2 className="text-lg font-semibold">What you&apos;ll learn</h2>
        <ul className="grid gap-2 sm:grid-cols-2 text-sm text-muted-foreground">
          <li className="flex items-start gap-2"><span className="text-primary mt-0.5">•</span> Pick the right connector for a scenario</li>
          <li className="flex items-start gap-2"><span className="text-primary mt-0.5">•</span> Build Mule flows in the correct order</li>
          <li className="flex items-start gap-2"><span className="text-primary mt-0.5">•</span> Debug errors from their error types</li>
          <li className="flex items-start gap-2"><span className="text-primary mt-0.5">•</span> Predict what a flow outputs</li>
          <li className="flex items-start gap-2"><span className="text-primary mt-0.5">•</span> Design API-led architectures</li>
          <li className="flex items-start gap-2"><span className="text-primary mt-0.5">•</span> Choose the right error handling strategy</li>
        </ul>
        <p className="text-xs text-muted-foreground">
          Puzzles are mapped to MCD Level 1 &amp; 2 exam objectives.
        </p>
      </div>
    </div>
  );
}

function CategoryCard({ category, count }: { category: PuzzleCategory; count: number }) {
  return (
    <Link href={`/mulesoft-lab/${category.id}`}>
      <Card className="hover:border-primary/50 transition-colors cursor-pointer h-full">
        <CardContent className="p-5 space-y-3">
          <div className="flex items-center justify-between">
            <div className={category.className.text}>
              {ICONS[category.icon] ?? <FlaskConical className="w-6 h-6" />}
            </div>
            <Badge variant="outline" className={category.className.badge}>
              {count} {count === 1 ? "puzzle" : "puzzles"}
            </Badge>
          </div>
          <div>
            <h3 className="font-semibold">{category.label}</h3>
            <p className="text-sm text-muted-foreground mt-1">{category.description}</p>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
