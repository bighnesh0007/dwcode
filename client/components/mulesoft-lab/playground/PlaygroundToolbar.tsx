"use client";

import { Play, Square, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { PlaygroundAction, PlaygroundState } from "@/lib/mulesoft-lab/playgroundTypes";
import { cn } from "@/lib/utils";

interface PlaygroundToolbarProps {
  state: PlaygroundState;
  dispatch: React.Dispatch<PlaygroundAction>;
  onSimulate: () => void;
}

const SPEEDS = [
  { label: "Fast", value: 400 },
  { label: "Normal", value: 800 },
  { label: "Slow", value: 1200 },
] as const;

export function PlaygroundToolbar({ state, dispatch, onSimulate }: PlaygroundToolbarProps) {
  const { simulation, nodes } = state;
  const isRunning = simulation.status === "running";
  const canSimulate = nodes.length > 0 && !isRunning;

  return (
    <div className="flex items-center gap-2 flex-wrap">
      <Button
        size="sm"
        onClick={isRunning ? () => dispatch({ type: "STOP_SIMULATION" }) : onSimulate}
        disabled={!isRunning && !canSimulate}
        className="gap-1.5"
        variant={isRunning ? "destructive" : "default"}
      >
        {isRunning ? (
          <><Square className="w-3.5 h-3.5" /> Stop</>
        ) : (
          <><Play className="w-3.5 h-3.5" /> Simulate</>
        )}
      </Button>

      <Button
        size="sm"
        variant="outline"
        onClick={() => dispatch({ type: "CLEAR_FLOW" })}
        disabled={isRunning}
        className="gap-1.5"
      >
        <Trash2 className="w-3.5 h-3.5" /> Clear
      </Button>

      {/* Speed selector */}
      <div className="flex items-center gap-1 ml-auto">
        <span className="text-xs text-muted-foreground">Speed:</span>
        {SPEEDS.map((s) => (
          <button
            key={s.value}
            onClick={() => dispatch({ type: "SET_SPEED", speed: s.value })}
            className={cn(
              "text-xs px-2 py-0.5 rounded transition-colors",
              simulation.speed === s.value
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            {s.label}
          </button>
        ))}
      </div>

      {/* Step counter */}
      {(simulation.status === "running" || simulation.status === "complete" || simulation.status === "error") && (
        <span className={cn(
          "text-xs font-mono px-2 py-0.5 rounded",
          simulation.status === "error" ? "text-red-400 bg-red-500/10" : "text-emerald-400 bg-emerald-500/10",
        )}>
          Step {simulation.currentStep + 1}/{simulation.trace.length}
        </span>
      )}
    </div>
  );
}
