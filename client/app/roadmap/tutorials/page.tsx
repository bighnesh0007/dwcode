"use client";

import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Braces,
  Code2,
  FunctionSquare,
  Play,
  ShieldCheck,
  Type,
  Wrench,
} from "lucide-react";
import {
  TUTORIAL_CATEGORIES,
  CATEGORY_DESCRIPTIONS,
  getTutorialsByCategory,
  TUTORIALS,
  type TutorialCategory,
} from "@/lib/tutorials";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

const CATEGORY_ICONS: Record<TutorialCategory, React.ReactNode> = {
  "Core Concepts": <Braces className="w-5 h-5" />,
  "Array Functions": <FunctionSquare className="w-5 h-5" />,
  "Object Functions": <Code2 className="w-5 h-5" />,
  "String Functions": <Type className="w-5 h-5" />,
  "Utility Functions": <Wrench className="w-5 h-5" />,
  Operators: <ShieldCheck className="w-5 h-5" />,
};

const CATEGORY_COLORS: Record<TutorialCategory, string> = {
  "Core Concepts": "text-violet-500",
  "Array Functions": "text-blue-500",
  "Object Functions": "text-emerald-500",
  "String Functions": "text-orange-500",
  "Utility Functions": "text-cyan-500",
  Operators: "text-pink-500",
};

const CATEGORY_BG: Record<TutorialCategory, string> = {
  "Core Concepts": "bg-violet-500/10",
  "Array Functions": "bg-blue-500/10",
  "Object Functions": "bg-emerald-500/10",
  "String Functions": "bg-orange-500/10",
  "Utility Functions": "bg-cyan-500/10",
  Operators: "bg-pink-500/10",
};

const CATEGORY_OFFSETS: Record<TutorialCategory, number> =
  TUTORIAL_CATEGORIES.reduce(
    (acc, cat, i) => {
      acc[cat] = i === 0 ? 0 : acc[TUTORIAL_CATEGORIES[i - 1]] + getTutorialsByCategory(TUTORIAL_CATEGORIES[i - 1]).length;
      return acc;
    },
    {} as Record<TutorialCategory, number>,
  );

export default function TutorialsPage() {
  return (
    <div className="container max-w-5xl mx-auto py-10 px-4 space-y-10">
      {/* Header */}
      <div className="space-y-4">
        <Link
          href="/roadmap"
          className="text-sm text-muted-foreground hover:underline flex items-center gap-1"
        >
          <ArrowLeft className="w-3 h-3" /> Back to Learn
        </Link>

        <div className="flex items-start gap-4">
          <div className="flex items-center justify-center w-12 h-12 rounded-xl bg-primary/10 shrink-0 mt-0.5">
            <Play className="w-6 h-6 text-primary" />
          </div>
          <div>
            <h1 className="text-3xl font-bold tracking-tight">
              DataWeave Function Tutorials
            </h1>
            <p className="text-muted-foreground mt-1 max-w-2xl">
              Master DataWeave one function at a time. Each tutorial explains how
              a function works, gives you a live example to run, and an exercise
              to solve — all with an embedded compiler.
            </p>
          </div>
        </div>

        {/* Stats bar */}
        <div className="flex flex-wrap gap-4 text-sm text-muted-foreground pt-2">
          <span className="flex items-center gap-1.5">
            <BookOpen className="w-4 h-4" />
            {TUTORIALS.length} tutorials
          </span>
          <span className="flex items-center gap-1.5">
            <FunctionSquare className="w-4 h-4" />
            {TUTORIAL_CATEGORIES.length} categories
          </span>
          <span className="flex items-center gap-1.5">
            <Play className="w-4 h-4" />
            Live compiler in every lesson
          </span>
        </div>
      </div>

      {/* Quick-start CTA */}
      <Link href="/roadmap/tutorials/lambda" className="group block">
        <Card className="border-primary/30 bg-gradient-to-r from-primary/5 via-primary/10 to-primary/5 group-hover:border-primary/60 transition-colors">
          <CardContent className="flex items-center gap-4 py-4">
            <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-primary/10 shrink-0">
              <ArrowRight className="w-5 h-5 text-primary" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-semibold">New here? Start from the beginning</p>
              <p className="text-sm text-muted-foreground">
                Begin with lambdas and core concepts, then work through arrays,
                objects, strings and more.
              </p>
            </div>
            <Badge className="hidden sm:flex">Start learning</Badge>
          </CardContent>
        </Card>
      </Link>

      {/* Categories */}
      {TUTORIAL_CATEGORIES.map((category) => {
        const tutorials = getTutorialsByCategory(category);
        const startIndex = CATEGORY_OFFSETS[category];
        return (
          <section key={category} className="space-y-4">
            <div className="flex items-center gap-3">
              <div
                className={`flex items-center justify-center w-9 h-9 rounded-lg ${CATEGORY_BG[category]} ${CATEGORY_COLORS[category]}`}
              >
                {CATEGORY_ICONS[category]}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-xl font-semibold">{category}</h2>
                  <Badge variant="secondary" className="text-xs">
                    {tutorials.length}
                  </Badge>
                </div>
                <p className="text-sm text-muted-foreground">
                  {CATEGORY_DESCRIPTIONS[category]}
                </p>
              </div>
            </div>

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
                        <span
                          className={`text-xs font-sans font-bold w-5 h-5 rounded-full flex items-center justify-center ${CATEGORY_BG[category]} ${CATEGORY_COLORS[category]}`}
                        >
                          {startIndex + i + 1}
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
