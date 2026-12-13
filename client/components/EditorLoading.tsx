"use client";

import { useEffect, useState } from "react";
import { loader } from "@monaco-editor/react";

/**
 * Shown by <Editor loading={...}> until Monaco is ready.
 *
 * Monaco is fetched from a CDN at runtime. When that fetch fails (offline, a
 * corporate proxy, a content blocker) the stock placeholder said "Loading…"
 * forever, leaving the problem unsolvable with no hint why. This says what
 * went wrong and offers a reload.
 */
export function EditorLoading() {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    // loader.init() is memoised: this shares the request the Editor started.
    const init = loader.init();
    init.catch((error: unknown) => {
      const isCancel = (error as { type?: string } | null)?.type === "cancelation";
      if (!cancelled && !isCancel) setFailed(true);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  if (!failed) return <span className="text-sm text-muted-foreground">Loading editor…</span>;

  return (
    <div role="alert" className="flex max-w-sm flex-col items-center gap-3 p-4 text-center text-sm">
      <p className="font-medium">The code editor couldn&apos;t load.</p>
      <p className="text-muted-foreground">
        It is downloaded from a CDN, which may be blocked by your network or a browser extension.
      </p>
      <button
        type="button"
        onClick={() => window.location.reload()}
        className="rounded-md border px-3 py-1.5 text-xs font-medium hover:bg-muted"
      >
        Reload
      </button>
    </div>
  );
}
