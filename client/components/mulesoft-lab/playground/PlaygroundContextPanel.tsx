"use client";

import { useState } from "react";
import { BookOpen, CheckCircle2, ChevronRight, Eye, Lightbulb, Trophy, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { PlaygroundAction, PlaygroundState } from "@/lib/mulesoft-lab/playgroundTypes";
import { PLAYGROUND_CHALLENGES } from "@/lib/mulesoft-lab/playgroundChallenges";
import { difficultyClassName } from "@dwcode/shared";

interface PlaygroundContextPanelProps {
  state: PlaygroundState;
  dispatch: React.Dispatch<PlaygroundAction>;
  onCheckChallenge: () => void;
}

export function PlaygroundContextPanel({ state, dispatch, onCheckChallenge }: PlaygroundContextPanelProps) {
  const { simulation, mode, activeChallenge } = state;

  // Show simulation output when running or complete
  if (simulation.status !== "idle") {
    const step = simulation.trace[simulation.currentStep];
    return (
      <div className="space-y-4">
        <h3 className="text-sm font-semibold flex items-center gap-2">
          <Eye className="w-4 h-4" /> Simulation
        </h3>

        {step && (
          <Card className={step.status === "error" ? "border-red-500/30" : "border-emerald-500/30"}>
            <CardContent className="p-3 space-y-2">
              <div className={cn(
                "text-xs font-medium",
                step.status === "error" ? "text-red-400" : "text-emerald-400",
              )}>
                Step {simulation.currentStep + 1} of {simulation.trace.length}
                {step.zone === "error-handler" && " (Error Handler)"}
              </div>
              {step.message && (
                <p className="text-xs text-muted-foreground">{step.message}</p>
              )}
              <div className="space-y-1">
                <p className="text-[10px] font-medium text-muted-foreground uppercase">Payload</p>
                <pre className="text-[10px] leading-tight text-foreground bg-muted/50 rounded p-2 overflow-auto max-h-32">
                  {JSON.stringify(step.payload, null, 2)}
                </pre>
              </div>
              {Object.keys(step.variables).length > 0 && (
                <div className="space-y-1">
                  <p className="text-[10px] font-medium text-muted-foreground uppercase">Variables</p>
                  <pre className="text-[10px] leading-tight text-foreground bg-muted/50 rounded p-2 overflow-auto max-h-20">
                    {JSON.stringify(step.variables, null, 2)}
                  </pre>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {simulation.status === "complete" && (
          <div className="flex items-center gap-2 text-emerald-400 text-sm">
            <CheckCircle2 className="w-4 h-4" /> Simulation complete
          </div>
        )}
        {simulation.status === "error" && (
          <div className="flex items-center gap-2 text-red-400 text-sm">
            <X className="w-4 h-4" /> Flow ended with error
          </div>
        )}
      </div>
    );
  }

  // Challenge mode
  if (mode === "challenge" && activeChallenge) {
    return <ChallengePanel
      state={state}
      dispatch={dispatch}
      onCheckChallenge={onCheckChallenge}
    />;
  }

  // Default: sandbox guide + challenge list
  return (
    <div className="space-y-5">
      <div className="space-y-2">
        <h3 className="text-sm font-semibold flex items-center gap-2">
          <BookOpen className="w-4 h-4" /> How to Use
        </h3>
        <ol className="text-xs text-muted-foreground space-y-1.5 list-decimal list-inside">
          <li>Drag connectors from the palette into the flow canvas</li>
          <li>Reorder nodes by dragging within the flow</li>
          <li>Add an error handler for fault tolerance</li>
          <li>Click <strong>Simulate</strong> to watch execution step-by-step</li>
          <li>Or try a challenge below!</li>
        </ol>
      </div>

      <div className="space-y-2">
        <h3 className="text-sm font-semibold flex items-center gap-2">
          <Trophy className="w-4 h-4" /> Challenges
        </h3>
        <div className="space-y-1.5">
          {PLAYGROUND_CHALLENGES.map((ch) => {
            const dc = difficultyClassName(ch.difficulty);
            return (
              <button
                key={ch.id}
                onClick={() => dispatch({ type: "LOAD_CHALLENGE", challenge: ch })}
                className="w-full text-left border rounded-lg p-3 hover:border-primary/40 hover:bg-muted/30 transition-all"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-medium">{ch.title}</span>
                  <Badge variant="outline" className={cn("text-[10px]", dc.badge)}>{ch.difficulty}</Badge>
                </div>
                <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">{ch.description}</p>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function ChallengePanel({
  state,
  dispatch,
  onCheckChallenge,
}: {
  state: PlaygroundState;
  dispatch: React.Dispatch<PlaygroundAction>;
  onCheckChallenge: () => void;
}) {
  const { activeChallenge, challengeResult, nodes } = state;
  const [showHint, setShowHint] = useState(false);
  if (!activeChallenge) return null;

  const dc = difficultyClassName(activeChallenge.difficulty);

  return (
    <div className="space-y-4">
      <div className="flex items-start justify-between gap-2">
        <div>
          <h3 className="text-sm font-semibold">{activeChallenge.title}</h3>
          <Badge variant="outline" className={cn("text-[10px] mt-1", dc.badge)}>{activeChallenge.difficulty}</Badge>
        </div>
        <Button variant="ghost" size="sm" onClick={() => dispatch({ type: "EXIT_CHALLENGE" })} className="text-xs">
          Exit
        </Button>
      </div>

      <p className="text-xs text-muted-foreground">{activeChallenge.description}</p>

      {activeChallenge.hint && (
        <button
          onClick={() => setShowHint((v) => !v)}
          className="flex items-center gap-1.5 text-xs text-amber-500 hover:text-amber-400 transition-colors"
        >
          <Lightbulb className="w-3.5 h-3.5" />
          {showHint ? "Hide hint" : "Show hint"}
        </button>
      )}
      {showHint && activeChallenge.hint && (
        <p className="text-xs text-amber-500/80 bg-amber-500/10 rounded p-2">{activeChallenge.hint}</p>
      )}

      {challengeResult === "correct" && (
        <Card className="border-green-500/50">
          <CardContent className="p-3 flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-green-500" />
            <div>
              <p className="text-sm font-semibold text-green-500">Correct!</p>
              <p className="text-xs text-muted-foreground">Your flow matches the expected solution.</p>
            </div>
          </CardContent>
        </Card>
      )}

      {challengeResult === "incorrect" && (
        <Card className="border-red-500/50">
          <CardContent className="p-3 flex items-center gap-2">
            <X className="w-5 h-5 text-red-500" />
            <div>
              <p className="text-sm font-semibold text-red-500">Not quite</p>
              <p className="text-xs text-muted-foreground">
                Check the order and types of your processors.
                Expected {activeChallenge.expectedFlow.nodes.length} node(s)
                {activeChallenge.expectedFlow.errorHandler && " with an error handler"}.
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="flex gap-2">
        <Button
          size="sm"
          onClick={onCheckChallenge}
          disabled={nodes.length === 0}
          className="gap-1.5"
        >
          <ChevronRight className="w-3.5 h-3.5" /> Check Answer
        </Button>
        <Button
          size="sm"
          variant="outline"
          onClick={() => dispatch({ type: "CLEAR_FLOW" })}
        >
          Reset
        </Button>
      </div>
    </div>
  );
}
