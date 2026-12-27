"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "@/components/ui/resizable";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Play, Send, RotateCcw, Star, Eye, EyeOff, Timer, PauseCircle, PlayCircle, Copy, Check, FileInput } from "lucide-react";
import { EditorLoading } from "@/components/EditorLoading";
import Editor from "@monaco-editor/react";
import { useTheme } from "next-themes";
import { useAuth } from "@clerk/nextjs";
import { Comments } from "@/components/Comments";
import { ReportProblem } from "@/components/ReportProblem";
import { renderMarkdown } from "@/lib/markdown";
import { formatPayload } from "@/lib/format";
import { difficultyClassName } from "@dwcode/shared";
import { getErrorMessage } from "@/lib/errors";
import { runViaApi, submitViaApi } from "@/lib/compilerApi";
import type { BookmarkSummary, Problem, SubmissionSummary } from "@/lib/types";
import { apiRequest } from "@/lib/apiClient";
import { Celebration, hasRewards } from "@/components/Celebration";
import { ProgressiveHints } from "@/components/ProgressiveHints";
import { LearningPanel } from "@/components/LearningPanel";
import { CodeSizePanel } from "@/components/CodeSizePanel";
import { ExplainError } from "@/components/ExplainError";
import { useEditorTheme } from "@/components/useEditorTheme";
import type { AcceptedRewards } from "@dwcode/shared";

export default function Workspace({ problem }: { problem: Problem }) {
  const { resolvedTheme } = useTheme();
  const { getToken, isSignedIn } = useAuth();
  const editorTheme = useEditorTheme(resolvedTheme);

  const [code, setCode] = useState(problem.starterCode || "%dw 2.0\noutput application/json\n---\n");
  // Seeded from the first example, formatted — the stored value is usually compact
  // JSON and dropping that raw into an editable box is hostile to edit.
  const [customInput, setCustomInput] = useState(
    () => formatPayload(problem.examples?.[0]?.input || "{}"),
  );
  const [output, setOutput] = useState("");
  const [outputStatus, setOutputStatus] = useState<"idle" | "success" | "error">("idle");
  const [isRunning, setIsRunning] = useState(false);
  const [activeTab, setActiveTab] = useState("input");
  const [activeDescTab, setActiveDescTab] = useState("description");
  const [isMobileLayout, setIsMobileLayout] = useState(false);

  // Bookmark
  const [isBookmarked, setIsBookmarked] = useState(false);

  // Note
  const [note, setNote] = useState("");
  const noteSaveTimeout = useRef<NodeJS.Timeout | null>(null);

  // Solution reveal
  const [showSolution, setShowSolution] = useState(false);
  // Once the solution is viewed, we track it for the lifetime of this session.
  // Hiding it again does NOT reset this flag — the user already saw the answer.
  const [solutionWasViewed, setSolutionWasViewed] = useState(false);
  const [rewards, setRewards] = useState<AcceptedRewards | null>(null);
  const closeRewards = useCallback(() => setRewards(null), []);
  /** The last compiler error, for "Explain this error"; cleared on the next run. */
  const [lastError, setLastError] = useState<string | null>(null);
  /** Bumped after an Accepted submit so the code-size ranking refetches. */
  const [sizeRefresh, setSizeRefresh] = useState(0);
  // Loaded on demand: the problem payload no longer carries the solution, so
  // it is not sitting in the page source for anyone who opens dev tools.
  const [solutionText, setSolutionText] = useState<string | null>(problem.solution ?? null);
  const [solutionError, setSolutionError] = useState<string | null>(null);

  // Timer
  const [seconds, setSeconds] = useState(0);
  const [timerRunning, setTimerRunning] = useState(true);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Submissions
  const [submissions, setSubmissions] = useState<SubmissionSummary[]>([]);
  const [copiedSubmission, setCopiedSubmission] = useState<number | null>(null);

  useEffect(() => {
    const media = window.matchMedia("(max-width: 767px)");
    const updateLayout = () => setIsMobileLayout(media.matches);
    queueMicrotask(updateLayout);
    media.addEventListener("change", updateLayout);
    return () => media.removeEventListener("change", updateLayout);
  }, []);

  // --- Timer ---
  useEffect(() => {
    if (timerRunning) {
      timerRef.current = setInterval(() => setSeconds(s => s + 1), 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [timerRunning]);

  const formatTime = (s: number) => {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")}`;
  };

  // --- Bookmark ---
  useEffect(() => {
    void apiRequest<BookmarkSummary[]>("/api/v1/bookmarks").then((data) => {
      if (Array.isArray(data)) {
        setIsBookmarked(data.some(b => b.problemId === problem._id));
      }
    }).catch(() => { /* leave unbookmarked */ });
  }, [problem._id]);

  const toggleBookmark = async () => {
    try {
      const data = await apiRequest<{ bookmarked: boolean }>("/api/v1/bookmarks", {
        method: "POST",
        body: { problemId: problem._id, problemSlug: problem.slug },
      });
      setIsBookmarked(data.bookmarked);
    } catch { /* signed out or failed: leave as is */ }
  };

  // --- Notes ---
  useEffect(() => {
    void apiRequest<{ content?: string }>(`/api/v1/notes?problemId=${encodeURIComponent(problem._id)}`).then(data => {
      setNote(data.content || "");
    }).catch(() => { /* signed out: no note */ });
  }, [problem._id]);

  const handleNoteChange = (val: string) => {
    setNote(val);
    if (noteSaveTimeout.current) clearTimeout(noteSaveTimeout.current);
    noteSaveTimeout.current = setTimeout(() => {
      void apiRequest("/api/v1/notes", {
        method: "PUT",
        body: { problemId: problem._id, problemSlug: problem.slug, content: val },
      }).catch(() => { /* best-effort autosave */ });
    }, 800);
  };

  // --- Submissions ---
  // The last five for this problem. Signed out → 401 → simply no history.
  const loadSubmissions = useCallback(
    () =>
      apiRequest<SubmissionSummary[]>(`/api/v1/submissions?limit=5&problemSlug=${encodeURIComponent(problem.slug)}`)
        .then(setSubmissions)
        .catch(() => setSubmissions([])),
    [problem.slug],
  );
  useEffect(() => {
    void loadSubmissions();
  }, [loadSubmissions]);

  // --- Run (custom input only, no submission recorded) ---
  const handleRun = async () => {
    setIsRunning(true);
    setOutputStatus("idle");
    setActiveTab("output");
    setLastError(null);
    const r = await runViaApi(code, customInput, () => getToken());
    if (r.kind === "error") setLastError(r.message);
    setOutputStatus(r.kind === "ok" ? "success" : "error");
    setOutput(
      r.kind === "ok"
        ? `⏱ ${r.timeMs}ms\n\n${formatPayload(r.output)}`
        : r.kind === "unavailable"
          ? `⚠ ${r.message}`
          : `✗ Error:\n${r.message}`,
    );
    setIsRunning(false);
  };

  const showVerdict = (finalStatus: "Accepted" | "Attempted" | "Error", summary: string) => {
    const statusEmoji =
      finalStatus === "Accepted" ? "✅ Accepted" : finalStatus === "Error" ? "✗ Error" : "✗ Wrong Answer";

    setOutputStatus(finalStatus === "Accepted" ? "success" : "error");
    setOutput(`${statusEmoji}\n\n${summary}`);

    // Persist accepted solves to localStorage for guests
    if (finalStatus === "Accepted") {
      try {
        const raw = localStorage.getItem("dwcode_guest_progress");
        const existing: string[] = raw ? JSON.parse(raw) : [];
        if (!existing.includes(problem.slug)) {
          existing.push(problem.slug);
          localStorage.setItem("dwcode_guest_progress", JSON.stringify(existing));
        }
      } catch {
        // localStorage unavailable (private mode, SSR guard) — fail silently
      }
    }
  };

  // --- Submit (test-case comparison → real status) ---
  const handleSubmit = async () => {
    setIsRunning(true);
    setOutputStatus("idle");
    setActiveTab("output");
    // A stale Run error must not stay attached to "Explain this error".
    setLastError(null);

    // Submissions are recorded per user. Say so, instead of the API's bare
    // "Authentication required." under an error heading.
    if (!isSignedIn) {
      setIsRunning(false);
      setOutputStatus("error");
      setOutput("Sign in to submit.\n\nYou can still use Run to test your code against custom input without an account.");
      return;
    }
    setOutput("⏳ Evaluating test cases…");

    // ── Solution-copy guard ──────────────────────────────────────────────
    // Only block credit when the user actually revealed the solution. We do
    // NOT compare code against the stored solution: for many DataWeave
    // problems there is a single idiomatic answer, so a legitimate solve
    // naturally matches the canonical solution and would be falsely blocked.
    if (solutionWasViewed) {
      setIsRunning(false);
      setOutputStatus("error");
      setOutput(
        "⚠ Submission blocked\n\n" +
        "You viewed the solution for this problem, so this submission won't be counted as solved.\n\n" +
        "Close this problem, reload the page, and solve it without peeking to earn credit."
      );
      return;
    }
    // ────────────────────────────────────────────────────────────────────

    // Graded on the server's queue; the verdict is polled for.
    try {
      const r = await submitViaApi(
        { problemId: problem._id, code, input: customInput },
        () => getToken(),
        setOutput,
      );
      if (r.kind !== "graded") {
        setOutputStatus("error");
        // `unavailable` is ours, and nothing was recorded: say so, never "Wrong Answer".
        setOutput(r.kind === "unavailable" ? `⚠ ${r.message}` : `✗ Error:\n${r.message}`);
        return;
      }
      showVerdict(r.result.status, r.result.summary);
      setLastError(r.result.status === "Error" ? r.result.summary : null);
      if (r.result.status === "Accepted") setSizeRefresh((n) => n + 1);
      if (hasRewards(r.result.rewards)) setRewards(r.result.rewards);
      await loadSubmissions();
    } finally {
      setIsRunning(false);
    }
  };

  const outputClass = outputStatus === "success"
    ? "text-green-400"
    : outputStatus === "error"
      ? "text-red-400"
      : "text-muted-foreground";

  return (
    <>
    {rewards && <Celebration rewards={rewards} onClose={closeRewards} />}
    <ResizablePanelGroup
      orientation={isMobileLayout ? "vertical" : "horizontal"}
      className="flex-1 w-full border-t"
    >
      {/* LEFT: Description Panel */}
      <ResizablePanel defaultSize={38} minSize={25}>
        <div className="h-full flex flex-col bg-card">
          {/* Problem Header */}
          <div className="px-5 pt-5 pb-3 border-b flex-shrink-0">
            <div className="flex items-start justify-between gap-2">
              <div className="flex-1 min-w-0">
                <h2 className="text-xl font-bold leading-tight">{problem.title}</h2>
                <div className="flex items-center gap-2 mt-2 flex-wrap">
                  {/* Badge styling comes from the shared difficulty registry
                      (REF-01) — previously a per-tier ternary duplicated here,
                      on the problems list, and on both contest pages. */}
                  <Badge variant="outline" className={difficultyClassName(problem.difficulty).badge}>
                    {problem.difficulty}
                  </Badge>
                  {problem.tags?.map((tag: string) => (
                    <Badge key={tag} variant="secondary" className="text-xs">{tag}</Badge>
                  ))}
                </div>
              </div>
              <Button
                variant="ghost"
                size="icon"
                onClick={toggleBookmark}
                className={isBookmarked ? "text-yellow-400 hover:text-yellow-500" : "text-muted-foreground hover:text-yellow-400"}
              >
                <Star className="w-5 h-5" fill={isBookmarked ? "currentColor" : "none"} />
              </Button>
            </div>
          </div>

          {/* Tabs: Description / Notes / Submissions */}
          <Tabs value={activeDescTab} onValueChange={setActiveDescTab} className="flex-1 flex flex-col min-h-0">
            <TabsList className="h-10 flex-shrink-0 justify-start gap-1 overflow-x-auto rounded-none border-b bg-transparent px-2 sm:gap-2 sm:px-4">
              <TabsTrigger value="description" className="text-xs rounded-sm data-[state=active]:bg-muted">
                Description
              </TabsTrigger>
              <TabsTrigger value="notes" className="text-xs rounded-sm data-[state=active]:bg-muted">
                My Notes
              </TabsTrigger>
              <TabsTrigger value="submissions" className="text-xs rounded-sm data-[state=active]:bg-muted">
                History
              </TabsTrigger>
              <TabsTrigger value="comments" className="text-xs rounded-sm data-[state=active]:bg-muted">
                Discussion
              </TabsTrigger>
              <TabsTrigger value="learn" className="text-xs rounded-sm data-[state=active]:bg-muted">
                Learn
              </TabsTrigger>
              <TabsTrigger value="size" className="text-xs rounded-sm data-[state=active]:bg-muted">
                Code size
              </TabsTrigger>
            </TabsList>

            <TabsContent value="learn" className="flex-1 overflow-y-auto px-5 py-4 mt-0">
              <LearningPanel category={problem.category} tags={problem.tags} />
            </TabsContent>

            <TabsContent value="size" className="flex-1 overflow-y-auto px-5 py-4 mt-0">
              <CodeSizePanel slug={problem.slug} code={code} refreshKey={sizeRefresh} />
            </TabsContent>

            <TabsContent value="description" className="flex-1 overflow-y-auto px-5 py-4 mt-0 space-y-5">
              {/* No `prose` classes: @tailwindcss/typography is not installed, so they
                  were inert no-ops. lib/markdown.ts emits the real styling. */}
              <div
                className="text-sm leading-relaxed text-foreground/90 max-w-none break-words"
                dangerouslySetInnerHTML={{ __html: renderMarkdown(problem.description || "") }}
              />

              {problem.examples?.length > 0 && (
                <div className="space-y-4">
                  <p className="text-sm font-semibold">Examples</p>
                  {problem.examples.map((ex, i) => (
                    <div key={i} className="bg-muted/60 rounded-lg p-3 text-xs space-y-2">
                      {/*
                        Label ABOVE the value, value in its own scrollable block.
                        These used to sit inline on one line, so a stored example
                        like [{"id":1,"name":"alice"}] rendered as a single
                        unreadable run of text on every problem page.
                      */}
                      <div>
                        <div className="font-bold text-foreground/60 mb-1">Input</div>
                        <pre className="font-mono whitespace-pre-wrap break-words overflow-x-auto rounded bg-background/60 p-2 max-h-64">
                          {formatPayload(ex.input)}
                        </pre>
                      </div>
                      <div>
                        <div className="font-bold text-foreground/60 mb-1">Output</div>
                        <pre className="font-mono whitespace-pre-wrap break-words overflow-x-auto rounded bg-background/60 p-2 max-h-64">
                          {formatPayload(ex.output)}
                        </pre>
                      </div>
                      {ex.explanation && (
                        <div className="text-muted-foreground italic pt-1">{ex.explanation}</div>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {problem.constraints?.length > 0 && (
                <div>
                  <p className="text-sm font-semibold mb-2">Constraints</p>
                  <ul className="list-disc pl-4 space-y-1 text-xs text-muted-foreground">
                    {problem.constraints.map((c: string, i: number) => <li key={i}>{c}</li>)}
                  </ul>
                </div>
              )}

              <ProgressiveHints hints={problem.hints ?? []} />

              {/*
                Report. Sits after the problem content and before the solution
                reveal — reachable once you have read enough to know something is
                wrong, without competing with the task itself.
              */}
              <div className="border-t pt-4">
                <ReportProblem problemId={problem._id} />
              </div>

              {(problem.hasSolution || problem.solution) && (
                <div>
                  <Button
                    variant="outline"
                    size="sm"
                    className="text-xs"
                    onClick={() => {
                      const next = !showSolution;
                      setShowSolution(next);
                      // Mark solution as viewed the moment user opens it
                      if (next) setSolutionWasViewed(true);
                      if (next && solutionText === null) {
                        apiRequest<{ solution: string }>(`/api/v1/problems/${encodeURIComponent(problem._id)}/solution`)
                          .then((r) => setSolutionText(r.solution))
                          .catch((e: unknown) => setSolutionError(getErrorMessage(e, "Could not load the solution.")));
                      }
                    }}
                  >
                    {showSolution ? <><EyeOff className="w-3.5 h-3.5 mr-1.5" /> Hide Solution</> : <><Eye className="w-3.5 h-3.5 mr-1.5" /> Reveal Solution</>}
                  </Button>
                  {!solutionWasViewed && (
                    <p className="text-xs text-muted-foreground mt-2">
                      ⚠ Revealing the solution will disable submission credit for this session.
                    </p>
                  )}
                  {solutionWasViewed && (
                    <p className="text-xs text-yellow-500 mt-2">
                      Solution viewed — submissions are disabled for this session.
                    </p>
                  )}
                  {showSolution && (
                    <div className="mt-3 bg-muted/60 rounded-lg p-3 text-xs font-mono whitespace-pre-wrap border border-border">
                      {solutionText ?? solutionError ?? "Loading…"}
                    </div>
                  )}
                </div>
              )}
            </TabsContent>

            <TabsContent value="notes" className="flex-1 flex flex-col min-h-0 px-5 py-4 mt-0">
              <p className="text-xs text-muted-foreground mb-2">Saved automatically</p>
              <textarea
                className="flex-1 w-full rounded-md border border-input bg-muted/30 p-3 text-sm font-mono focus:outline-none focus:ring-1 focus:ring-ring resize-none"
                placeholder="Write your notes here... (auto-saved)"
                value={note}
                onChange={e => handleNoteChange(e.target.value)}
              />
            </TabsContent>

            <TabsContent value="submissions" className="flex-1 overflow-y-auto px-5 py-4 mt-0">
              {submissions.length === 0 ? (
                <p className="text-sm text-muted-foreground italic">No submissions yet. Run your code!</p>
              ) : (
                <div className="space-y-3">
                  {submissions.map((s, i) => (
                    <div key={i} className="border rounded-md p-3 text-xs space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className={`font-semibold ${s.status === "Accepted" ? "text-green-500" : s.status === "Error" ? "text-red-500" : "text-yellow-500"}`}>
                          {s.status}
                        </span>
                        <span className="text-muted-foreground">{s.executionTime} · {new Date(s.createdAt).toLocaleTimeString()}</span>
                      </div>
                      {/* The submitted code, so a solved problem can be revisited or
                          reused as a starting point (issue #44). */}
                      <pre className="bg-muted/50 rounded p-2 text-xs overflow-auto max-h-48 font-mono whitespace-pre">{s.code}</pre>
                      <div className="flex items-center gap-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-6 px-2 text-xs gap-1"
                          onClick={() => {
                            void navigator.clipboard.writeText(s.code).then(() => {
                              setCopiedSubmission(i);
                              setTimeout(() => setCopiedSubmission(null), 2000);
                            });
                          }}
                        >
                          {copiedSubmission === i ? <Check className="w-3 h-3 text-green-500" /> : <Copy className="w-3 h-3" />}
                          {copiedSubmission === i ? "Copied" : "Copy"}
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-6 px-2 text-xs gap-1"
                          onClick={() => {
                            if (code !== s.code && !window.confirm("Replace the code in the editor with this submission?")) return;
                            setCode(s.code);
                          }}
                        >
                          <FileInput className="w-3 h-3" /> Load into editor
                        </Button>
                      </div>
                      <details>
                        <summary className="cursor-pointer text-muted-foreground select-none">Output</summary>
                        <pre className="mt-1.5 bg-muted/50 rounded p-2 text-xs overflow-auto max-h-24 font-mono whitespace-pre-wrap break-words">{formatPayload(s.output).slice(0, 500)}</pre>
                      </details>
                    </div>
                  ))}
                </div>
              )}
            </TabsContent>

            <TabsContent value="comments" className="flex-1 overflow-y-auto mt-0">
              <Comments targetType="problem" targetId={problem.slug} />
            </TabsContent>
          </Tabs>
        </div>
      </ResizablePanel>

      <ResizableHandle withHandle />

      {/* RIGHT: Editor + Console */}
      <ResizablePanel defaultSize={62} minSize={30}>
        <ResizablePanelGroup orientation="vertical">
          {/* Editor */}
          <ResizablePanel defaultSize={65} minSize={30}>
            <div className="h-full flex flex-col">
              {/* Editor toolbar */}
              <div className="flex min-h-10 flex-shrink-0 flex-wrap items-center justify-between gap-2 border-b bg-muted/30 px-2 py-1 sm:px-4">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-medium text-muted-foreground">DataWeave 2.0</span>
                  {isRunning && (
                    <span className="text-xs text-primary animate-pulse">● Running…</span>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  {/* Timer */}
                  <div className="flex items-center gap-1 text-xs text-muted-foreground border rounded px-2 py-0.5">
                    <Timer className="w-3 h-3" />
                    <span className="font-mono">{formatTime(seconds)}</span>
                    <button onClick={() => setTimerRunning(!timerRunning)} className="hover:text-foreground">
                      {timerRunning ? <PauseCircle className="w-3 h-3" /> : <PlayCircle className="w-3 h-3" />}
                    </button>
                  </div>
                  <Button variant="ghost" size="sm" className="h-7 text-xs" onClick={() => setCode(problem.starterCode || "%dw 2.0\noutput application/json\n---\n")}>
                    <RotateCcw className="w-3 h-3 mr-1" /> Reset
                  </Button>
                </div>
              </div>
              <div className="flex-1 min-h-0">
                <Editor loading={<EditorLoading />}
                  height="100%"
                  defaultLanguage="plaintext"
                  theme={editorTheme}
                  value={code}
                  onChange={(val) => setCode(val || "")}
                  options={{
                    minimap: { enabled: false },
                    fontSize: 14,
                    lineNumbers: "on",
                    scrollBeyondLastLine: false,
                    automaticLayout: true,
                    wordWrap: "on",
                    padding: { top: 8 },
                  }}
                />
              </div>
            </div>
          </ResizablePanel>

          <ResizableHandle withHandle />

          {/* Console */}
          <ResizablePanel defaultSize={35} minSize={15}>
            <div className="h-full flex flex-col">
              {/* Console toolbar */}
              <div className="h-10 border-b flex items-center justify-between px-4 bg-muted/30 flex-shrink-0">
                <Tabs value={activeTab} onValueChange={setActiveTab} className="h-full">
                  <TabsList className="h-full bg-transparent p-0 gap-2">
                    <TabsTrigger value="input" className="text-xs rounded-sm data-[state=active]:bg-muted">
                      Input
                    </TabsTrigger>
                    <TabsTrigger value="output" className="text-xs rounded-sm data-[state=active]:bg-muted">
                      Output
                    </TabsTrigger>
                  </TabsList>
                </Tabs>
                <div className="flex items-center gap-2">
                  <Button size="sm" variant="outline" onClick={handleRun} disabled={isRunning} className="h-7 text-xs">
                    <Play className="w-3.5 h-3.5 mr-1.5" />
                    Run
                  </Button>
                  <Button size="sm" onClick={handleSubmit} disabled={isRunning} className="h-7 text-xs bg-green-600 hover:bg-green-700 text-white border-0">
                    <Send className="w-3.5 h-3.5 mr-1.5" />
                    Submit
                  </Button>
                </div>
              </div>

              {/* Console content */}
              <div className="flex-1 min-h-0">
                {activeTab === "input" && (
                  <div className="h-full">
                    <Editor loading={<EditorLoading />}
                      height="100%"
                      defaultLanguage="json"
                      theme={editorTheme}
                      value={customInput}
                      onChange={(val) => setCustomInput(val || "")}
                      options={{
                        minimap: { enabled: false },
                        fontSize: 12,
                        lineNumbers: "off",
                        scrollBeyondLastLine: false,
                        automaticLayout: true,
                        wordWrap: "on",
                        padding: { top: 8 },
                      }}
                    />
                  </div>
                )}
                {activeTab === "output" && (
                  <div className="h-full overflow-auto p-4 font-mono text-sm">
                    {output ? (
                      <>
                        <pre className={outputClass}>{output}</pre>
                        {lastError && !isRunning && (
                          <div className="mt-3 font-sans">
                            <ExplainError key={lastError} code={code} error={lastError} />
                          </div>
                        )}
                      </>
                    ) : (
                      <p className="text-muted-foreground italic text-xs">Run your code to see output here…</p>
                    )}
                  </div>
                )}
              </div>
            </div>
          </ResizablePanel>
        </ResizablePanelGroup>
      </ResizablePanel>
    </ResizablePanelGroup>
    </>
  );
}
