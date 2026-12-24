"use client";

import Link from "next/link";
import { ArrowLeft, BookOpen, Code2, Play } from "lucide-react";
import {
  TUTORIAL_CATEGORIES,
  CATEGORY_DESCRIPTIONS,
  getTutorialsByCategory,
  type TutorialCategory,
} from "@/lib/tutorials";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

const CATEGORY_ICONS: Record<TutorialCategory, React.ReactNode> = {
  "Array Functions": <Code2 className="w-4 h-4" />,
  "Object Functions": <BookOpen className="w-4 h-4" />,
  "String Functions": <BookOpen className="w-4 h-4" />,
  "Utility Functions": <BookOpen className="w-4 h-4" />,
  Operators: <Code2 className="w-4 h-4" />,
};

export default function TutorialsPage() {
  return (
    <div className="container max-w-4xl mx-auto py-10 px-4 space-y-8">
      <div className="space-y-2">
        <Link
          href="/roadmap"
          className="text-sm text-muted-foreground hover:underline flex items-center gap-1"
        >
          <ArrowLeft className="w-3 h-3" /> Back to Learn
        </Link>
        <div className="flex items-center gap-3">
          <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-primary/10">
            <Play className="w-5 h-5 text-primary" />
          </div>
          <div>
            <h1 className="text-2xl font-bold">Function Tutorials</h1>
            <p className="text-muted-foreground">
              Learn every DataWeave function with live examples you can run and
              edit.
            </p>
          </div>
        </div>
      </div>

      {TUTORIAL_CATEGORIES.map((category) => {
        const tutorials = getTutorialsByCategory(category);
        return (
          <section key={category} className="space-y-3">
            <div className="flex items-center gap-2">
              <span className="text-primary">{CATEGORY_ICONS[category]}</span>
              <h2 className="text-lg font-semibold">{category}</h2>
              <Badge variant="secondary" className="text-xs">
                {tutorials.length}
              </Badge>
            </div>
            <p className="text-sm text-muted-foreground">
              {CATEGORY_DESCRIPTIONS[category]}
            </p>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {tutorials.map((t, i) => (
                <Link
                  key={t.slug}
                  href={`/roadmap/tutorials/${t.slug}`}
                  className="group"
                >
                  <Card className="h-full group-hover:border-primary/50 transition-colors">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-base font-mono flex items-center gap-2">
                        <span className="text-xs text-muted-foreground font-sans">
                          {i + 1}.
                        </span>
                        {t.title}
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm text-muted-foreground">
                        {t.summary}
                      </p>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}
