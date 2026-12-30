"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowLeft, Loader2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { apiRequest } from "@/lib/apiClient";
import { getPuzzleCategory, difficultyClassName } from "@dwcode/shared";
import type { PuzzleSummary } from "@/lib/types";

export default function CategoryPage() {
  const { category } = useParams<{ category: string }>();
  const [puzzles, setPuzzles] = useState<PuzzleSummary[] | null>(null);
  const cat = getPuzzleCategory(category);

  useEffect(() => {
    apiRequest<PuzzleSummary[]>(`/api/v1/puzzles?category=${category}`)
      .then(setPuzzles)
      .catch(() => setPuzzles([]));
  }, [category]);

  if (!cat) {
    return (
      <div className="container max-w-screen-lg mx-auto py-10 px-4">
        <p className="text-muted-foreground">Unknown category.</p>
      </div>
    );
  }

  return (
    <div className="container max-w-screen-lg mx-auto py-10 px-4 space-y-6">
      <div className="flex items-center gap-3">
        <Link href="/mulesoft-lab">
          <Button variant="ghost" size="icon"><ArrowLeft className="w-4 h-4" /></Button>
        </Link>
        <div>
          <h1 className={`text-2xl font-bold tracking-tight ${cat.className.text}`}>{cat.label}</h1>
          <p className="text-muted-foreground text-sm">{cat.description}</p>
        </div>
      </div>

      {puzzles === null ? (
        <div className="flex items-center gap-2 text-muted-foreground py-16 justify-center">
          <Loader2 className="w-4 h-4 animate-spin" /> Loading…
        </div>
      ) : puzzles.length === 0 ? (
        <p className="text-muted-foreground py-16 text-center">No puzzles in this category yet.</p>
      ) : (
        <div className="grid gap-3">
          {puzzles.map((p) => {
            const dc = difficultyClassName(p.difficulty);
            return (
              <Link key={p._id} href={`/mulesoft-lab/puzzle/${p.slug}`}>
                <Card className="hover:border-primary/50 transition-colors cursor-pointer">
                  <CardContent className="p-4 flex items-center justify-between gap-4">
                    <div className="min-w-0">
                      <h3 className="font-medium truncate">{p.title}</h3>
                      <div className="flex gap-2 mt-1 flex-wrap">
                        <Badge variant="outline" className={dc.badge}>{p.difficulty}</Badge>
                        <Badge variant="outline" className="text-xs">{p.type}</Badge>
                        {p.tags.slice(0, 3).map((t) => (
                          <Badge key={t} variant="secondary" className="text-xs">{t}</Badge>
                        ))}
                      </div>
                    </div>
                    {p.timeLimitSeconds > 0 && (
                      <span className="text-xs text-muted-foreground whitespace-nowrap">{p.timeLimitSeconds}s</span>
                    )}
                  </CardContent>
                </Card>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
