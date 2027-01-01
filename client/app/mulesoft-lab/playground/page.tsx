"use client";

import Link from "next/link";
import { useCallback, useEffect, useReducer } from "react";
import { ArrowLeft, Workflow } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { playgroundReducer, initialPlaygroundState } from "@/lib/mulesoft-lab/playgroundReducer";
import { buildTrace } from "@/lib/mulesoft-lab/simulationEngine";
import { ConnectorPalette } from "@/components/mulesoft-lab/playground/ConnectorPalette";
import { PlaygroundCanvas } from "@/components/mulesoft-lab/playground/PlaygroundCanvas";
import { PlaygroundToolbar } from "@/components/mulesoft-lab/playground/PlaygroundToolbar";
import { PlaygroundContextPanel } from "@/components/mulesoft-lab/playground/PlaygroundContextPanel";

export default function PlaygroundPage() {
  const [state, dispatch] = useReducer(playgroundReducer, initialPlaygroundState);

  // Advance simulation steps
  useEffect(() => {
    if (state.simulation.status !== "running") return;
    const timer = setTimeout(() => {
      dispatch({ type: "ADVANCE_SIMULATION" });
    }, state.simulation.speed);
    return () => clearTimeout(timer);
  }, [state.simulation.status, state.simulation.currentStep, state.simulation.speed]);

  const handleSimulate = useCallback(() => {
    if (state.nodes.length === 0) return;
    const trace = buildTrace(state.nodes, state.errorHandler);
    dispatch({ type: "START_SIMULATION", trace });
  }, [state.nodes, state.errorHandler]);

  const handleCheckChallenge = useCallback(() => {
    if (!state.activeChallenge) return;
    const expected = state.activeChallenge.expectedFlow;
    const builtConnectors = state.nodes.map((n) => n.connectorId);
    const expectedConnectors = expected.nodes.map((n) => n.connectorId);

    let correct = JSON.stringify(builtConnectors) === JSON.stringify(expectedConnectors);

    if (correct && expected.errorHandler) {
      if (!state.errorHandler) {
        correct = false;
      } else {
        const ehMatch =
          state.errorHandler.type === expected.errorHandler.type &&
          JSON.stringify(state.errorHandler.nodes.map((n) => n.connectorId)) ===
            JSON.stringify(expected.errorHandler.nodes.map((n) => n.connectorId));
        correct = ehMatch;
      }
    }

    dispatch({ type: "CHECK_CHALLENGE", result: correct ? "correct" : "incorrect" });
  }, [state.activeChallenge, state.nodes, state.errorHandler]);

  const paletteConnectors = state.activeChallenge?.availableConnectors;

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <div className="border-b px-4 py-3 flex items-center gap-3">
        <Link href="/mulesoft-lab">
          <Button variant="ghost" size="icon"><ArrowLeft className="w-4 h-4" /></Button>
        </Link>
        <Workflow className="w-5 h-5 text-primary" />
        <h1 className="text-lg font-bold tracking-tight">Flow Playground</h1>
        <Badge variant="outline" className="text-xs border-primary/50 text-primary">Beta</Badge>
        {state.activeChallenge && (
          <Badge variant="outline" className="text-xs ml-2">
            Challenge: {state.activeChallenge.title}
          </Badge>
        )}
      </div>

      {/* Main layout */}
      <div className="flex-1 flex flex-col xl:flex-row overflow-hidden">
        {/* Palette sidebar */}
        <div className="w-full xl:w-60 border-b xl:border-b-0 xl:border-r p-3 overflow-y-auto max-h-48 xl:max-h-none">
          <ConnectorPalette
            allowedConnectors={paletteConnectors}
            onDragStart={(connectorId) => dispatch({ type: "SET_DRAG", dragState: { connectorId, source: "palette" } })}
            onDragEnd={() => dispatch({ type: "SET_DRAG", dragState: null })}
          />
        </div>

        {/* Canvas + toolbar */}
        <div className="flex-1 flex flex-col p-4 overflow-auto min-w-0">
          <div className="flex-1">
            <PlaygroundCanvas state={state} dispatch={dispatch} />
          </div>
          <div className="mt-4 pt-3 border-t">
            <PlaygroundToolbar state={state} dispatch={dispatch} onSimulate={handleSimulate} />
          </div>
        </div>

        {/* Context panel */}
        <div className="w-full xl:w-72 border-t xl:border-t-0 xl:border-l p-4 overflow-y-auto">
          <PlaygroundContextPanel
            state={state}
            dispatch={dispatch}
            onCheckChallenge={handleCheckChallenge}
          />
        </div>
      </div>
    </div>
  );
}
