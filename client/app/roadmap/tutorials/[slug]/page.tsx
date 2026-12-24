"use client";

import { useCallback, useRef, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import Editor, { type OnMount } from "@monaco-editor/react";
import { useTheme } from "next-themes";
import { useAuth } from "@clerk/nextjs";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  ChevronDown,
  ChevronUp,
  Code2,
  Copy,
  Eye,
  Lightbulb,
  Loader2,
  Play,
  RotateCcw,
} from "lucide-react";
import { playgroundRunViaApi } from "@/lib/compilerApi";
import { registerDataWeaveLanguage } from "@/app/playground/monarch";
import {
  getTutorial,
  getNextTutorial,
  getPrevTutorial,
  getTutorialsByCategory,
  TUTORIALS,
} from "@/lib/tutorials";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

type RunState =
  | { kind: "idle" }
  | { kind: "running" }
  | { kind: "success"; output: string; timeMs: string }
  | { kind: "error"; message: string };

function MiniPlayground({
  id,
  initialScript,
  initialInput,
  expectedOutput,
}: {
  id: string;
  initialScript: string;
  initialInput: string;
  expectedOutput?: string;
}) {
  const { resolvedTheme } = useTheme();
  const { getToken } = useAuth();
  const [script, setScript] = useState(initialScript);
  const [input, setInput] = useState(initialInput);
  const [run, setRun] = useState<RunState>({ kind: "idle" });
  const [copied, setCopied] = useState(false);
  // eslint-disable-next-line @typescript-eslint/no-redundant-type-constituents -- OnMount's Monaco param is typed `any`
  const monacoRef = useRef<Parameters<OnMount>[1] | null>(null);

  const handleEditorMount: OnMount = useCallback((_editor, monaco) => {
    monacoRef.current = monaco;
    registerDataWeaveLanguage(monaco);
  }, []);

  const handleRun = useCallback(async () => {
    setRun({ kind: "running" });
    try {
      const result = await playgroundRunViaApi(
        script,
        [{ name: "payload", value: input, mimeType: "application/json" }],
        getToken,
      );
      if (result.kind === "rate-limited") {
        setRun({ kind: "error", message: "Rate limited — wait a moment." });
        return;
      }
      if (result.success) {
        setRun({ kind: "success", output: result.output, timeMs: result.time });
      } else {
        setRun({ kind: "error", message: result.output });
      }
    } catch {
      setRun({ kind: "error", message: "Could not reach the compiler." });
    }
  }, [script, input, getToken]);

  const handleReset = useCallback(() => {
    setScript(initialScript);
    setInput(initialInput);
    setRun({ kind: "idle" });
  }, [initialScript, initialInput]);

  const handleCopy = useCallback(() => {
    void navigator.clipboard.writeText(script).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    });
  }, [script]);

  const editorTheme = resolvedTheme === "dark" ? "vs-dark" : "light";

  return (
    <div className="rounded-lg border overflow-hidden">
      <div className="flex items-center justify-between gap-2 border-b bg-muted/30 px-3 py-1.5">
        <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
          Editor
        </span>
        <div className="flex items-center gap-1">
          <Button
            size="sm"
            variant="ghost"
            className="h-7 px-2 text-xs"
            onClick={handleCopy}
          >
            {copied ? (
              <Check className="w-3 h-3 mr-1" />
            ) : (
              <Copy className="w-3 h-3 mr-1" />
            )}
            {copied ? "Copied" : "Copy"}
          </Button>
          <Button
            size="sm"
            variant="ghost"
            className="h-7 px-2 text-xs"
            onClick={handleReset}
          >
            <RotateCcw className="w-3 h-3 mr-1" /> Reset
          </Button>
          <Button
            size="sm"
            className="h-7 px-3 text-xs"
            onClick={() => void handleRun()}
            disabled={run.kind === "running"}
          >
            {run.kind === "running" ? (
              <Loader2 className="w-3 h-3 mr-1 animate-spin" />
            ) : (
              <Play className="w-3 h-3 mr-1" />
            )}
            Run
          </Button>
        </div>
      </div>

      <Tabs defaultValue="script" className="w-full">
        <TabsList className="w-full justify-start rounded-none border-b bg-transparent h-8">
          <TabsTrigger value="script" className="text-xs h-7">
            Script
          </TabsTrigger>
          <TabsTrigger value="input" className="text-xs h-7">
            Input (payload)
          </TabsTrigger>
        </TabsList>

        <TabsContent value="script" className="mt-0">
          <Editor
            key={`${id}-script`}
            height="200px"
            defaultLanguage="dataweave"
            value={script}
            onChange={(v) => setScript(v ?? "")}
            onMount={handleEditorMount}
            theme={editorTheme}
            options={{
              minimap: { enabled: false },
              fontSize: 13,
              lineNumbers: "on",
              scrollBeyondLastLine: false,
              automaticLayout: true,
              padding: { top: 8 },
              tabSize: 2,
              wordWrap: "on",
            }}
          />
        </TabsContent>
        <TabsContent value="input" className="mt-0">
          <Editor
            key={`${id}-input`}
            height="200px"
            defaultLanguage="json"
            value={input}
            onChange={(v) => setInput(v ?? "")}
            theme={editorTheme}
            options={{
              minimap: { enabled: false },
              fontSize: 13,
              lineNumbers: "on",
              scrollBeyondLastLine: false,
              automaticLayout: true,
              padding: { top: 8 },
              tabSize: 2,
              wordWrap: "on",
            }}
          />
        </TabsContent>
      </Tabs>

      {/* Output */}
      <div className="border-t">
        <div className="flex items-center gap-2 bg-muted/30 px-3 py-1.5">
          <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
            Output
          </span>
          {run.kind === "success" && (
            <Badge
              variant="secondary"
              className="text-[10px] h-4 bg-green-500/10 text-green-600 dark:text-green-400"
            >
              {run.timeMs}
            </Badge>
          )}
        </div>
        <div className="p-3 font-mono text-sm min-h-[60px] max-h-[200px] overflow-auto">
          {run.kind === "idle" && (
            <span className="text-muted-foreground italic">
              Click Run to see the output.
            </span>
          )}
          {run.kind === "running" && (
            <span className="text-muted-foreground flex items-center gap-2">
              <Loader2 className="w-3.5 h-3.5 animate-spin" /> Compiling…
            </span>
          )}
          {run.kind === "success" && (
            <pre className="whitespace-pre-wrap text-green-700 dark:text-green-400">
              {run.output}
            </pre>
          )}
          {run.kind === "error" && (
            <pre className="whitespace-pre-wrap text-red-600 dark:text-red-400">
              {run.message}
            </pre>
          )}
        </div>
      </div>

      {/* Expected output */}
      {expectedOutput && (
        <details className="border-t group">
          <summary className="flex items-center gap-2 px-3 py-1.5 cursor-pointer text-xs font-semibold text-muted-foreground uppercase tracking-wide hover:text-foreground transition-colors">
            <Eye className="w-3 h-3" />
            Expected output
            <ChevronDown className="w-3 h-3 ml-auto group-open:hidden" />
            <ChevronUp className="w-3 h-3 ml-auto hidden group-open:block" />
          </summary>
          <div className="px-3 pb-3">
            <pre className="font-mono text-sm text-muted-foreground whitespace-pre-wrap">
              {expectedOutput}
            </pre>
          </div>
        </details>
      )}
    </div>
  );
}

export default function TutorialPage() {
  const { slug } = useParams<{ slug: string }>();
  const tutorial = getTutorial(slug);
  const next = tutorial ? getNextTutorial(slug) : undefined;
  const prev = tutorial ? getPrevTutorial(slug) : undefined;
  const [showHint, setShowHint] = useState(false);

  if (!tutorial) {
    return (
      <div className="container py-16 text-center text-muted-foreground">
        Tutorial not found.{" "}
        <Link href="/roadmap/tutorials" className="underline">
          All tutorials
        </Link>
      </div>
    );
  }

  const categoryTutorials = getTutorialsByCategory(tutorial.category);
  const currentIdx = categoryTutorials.findIndex((t) => t.slug === slug);
  const globalIdx = TUTORIALS.findIndex((t) => t.slug === slug);

  return (
    <div key={slug} className="container max-w-4xl mx-auto py-10 px-4 space-y-8">
      {/* Breadcrumb */}
      <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
        <Link href="/roadmap" className="hover:underline">
          Learn
        </Link>
        <span>/</span>
        <Link href="/roadmap/tutorials" className="hover:underline">
          Tutorials
        </Link>
        <span>/</span>
        <span className="text-foreground font-medium">{tutorial.title}</span>
      </div>

      {/* Header */}
      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="text-xs">
            {tutorial.category}
          </Badge>
          <span className="text-xs text-muted-foreground">
            {currentIdx + 1} of {categoryTutorials.length} in category
          </span>
          <span className="text-xs text-muted-foreground">
            · {globalIdx + 1} of {TUTORIALS.length} overall
          </span>
        </div>
        <h1 className="text-3xl font-bold font-mono tracking-tight">
          {tutorial.title}
        </h1>
        <p className="text-lg text-muted-foreground">{tutorial.summary}</p>
      </div>

      {/* Step 1 — Learn */}
      <div className="space-y-4">
        <div className="flex items-center gap-3">
          <div className="flex items-center justify-center w-8 h-8 rounded-full bg-blue-500/10 text-blue-500 text-sm font-bold">
            1
          </div>
          <h2 className="text-xl font-semibold flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-blue-500" /> Understand
          </h2>
        </div>
        <Card>
          <CardContent className="pt-6 space-y-4">
            <p className="text-sm leading-relaxed">{tutorial.lesson}</p>
            <div className="rounded-lg bg-muted/50 p-4 border border-muted">
              <p className="text-xs font-semibold text-muted-foreground mb-2 uppercase tracking-wide">
                Syntax
              </p>
              <pre className="font-mono text-sm whitespace-pre-wrap">
                {tutorial.syntax}
              </pre>
            </div>
            {tutorial.tips.length > 0 && (
              <div className="space-y-2">
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                  Tips
                </p>
                <ul className="text-sm space-y-1.5">
                  {tutorial.tips.map((tip, i) => (
                    <li key={i} className="flex gap-2">
                      <Lightbulb className="w-3.5 h-3.5 text-yellow-500 shrink-0 mt-0.5" />
                      <span>{tip}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Step 2 — Example */}
      <div className="space-y-3">
        <div className="flex items-center gap-3">
          <div className="flex items-center justify-center w-8 h-8 rounded-full bg-green-500/10 text-green-500 text-sm font-bold">
            2
          </div>
          <h2 className="text-xl font-semibold flex items-center gap-2">
            <Code2 className="w-5 h-5 text-green-500" /> Try it
          </h2>
        </div>
        <p className="text-sm text-muted-foreground pl-11">
          Run the example below, then edit it to experiment.
        </p>
        <MiniPlayground
          id={`${slug}-example`}
          initialScript={tutorial.example.script}
          initialInput={tutorial.example.input}
          expectedOutput={tutorial.example.expectedOutput}
        />
      </div>

      {/* Step 3 — Exercise */}
      <div className="space-y-3">
        <div className="flex items-center gap-3">
          <div className="flex items-center justify-center w-8 h-8 rounded-full bg-yellow-500/10 text-yellow-500 text-sm font-bold">
            3
          </div>
          <h2 className="text-xl font-semibold flex items-center gap-2">
            <Play className="w-5 h-5 text-yellow-500" /> Practice
          </h2>
        </div>
        <p className="text-sm text-muted-foreground pl-11">
          {tutorial.exercise.prompt}
        </p>
        <MiniPlayground
          id={`${slug}-exercise`}
          initialScript={tutorial.exercise.script}
          initialInput={tutorial.exercise.input}
        />
        <Button
          variant="ghost"
          size="sm"
          className="text-xs"
          onClick={() => setShowHint((h) => !h)}
        >
          <Lightbulb className="w-3 h-3 mr-1" />
          {showHint ? "Hide hint" : "Show hint"}
        </Button>
        {showHint && (
          <p className="text-sm text-muted-foreground bg-yellow-500/5 border border-yellow-500/20 rounded-md px-3 py-2">
            {tutorial.exercise.hint}
          </p>
        )}
      </div>

      {/* See also */}
      {tutorial.seeAlso.length > 0 && (
        <div className="space-y-2">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
            Related functions
          </p>
          <div className="flex flex-wrap gap-2">
            {tutorial.seeAlso.map((s) => (
              <Link key={s} href={`/roadmap/tutorials/${s}`}>
                <Badge
                  variant="outline"
                  className="font-mono hover:bg-primary/10 cursor-pointer transition-colors"
                >
                  {s}
                </Badge>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Navigation */}
      <div className="flex items-center justify-between pt-4 border-t">
        {prev ? (
          <Link
            href={`/roadmap/tutorials/${prev.slug}`}
            className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>
              <span className="block text-xs text-muted-foreground">
                Previous
              </span>
              <span className="font-mono">{prev.title}</span>
            </span>
          </Link>
        ) : (
          <div />
        )}
        {next ? (
          <Link
            href={`/roadmap/tutorials/${next.slug}`}
            className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors text-right"
          >
            <span>
              <span className="block text-xs text-muted-foreground">Next</span>
              <span className="font-mono">{next.title}</span>
            </span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        ) : (
          <Link
            href="/roadmap/tutorials"
            className="text-sm text-primary hover:underline"
          >
            All tutorials
          </Link>
        )}
      </div>
    </div>
  );
}
