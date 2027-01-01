"use client";

import { useCallback, useState } from "react";
import { ChevronRight, Plus, Shield, Trash2, X } from "lucide-react";
import { getConnector, type FlowNode } from "@dwcode/shared";
import { ConnectorIcon, getConnectorColor } from "../ConnectorIcon";
import { cn } from "@/lib/utils";
import type { PlaygroundAction, PlaygroundState, SimulationStep } from "@/lib/mulesoft-lab/playgroundTypes";

interface PlaygroundCanvasProps {
  state: PlaygroundState;
  dispatch: React.Dispatch<PlaygroundAction>;
}

export function PlaygroundCanvas({ state, dispatch }: PlaygroundCanvasProps) {
  const { nodes, errorHandler, simulation, dragState } = state;
  const [dragOverIdx, setDragOverIdx] = useState<{ zone: "main" | "error-handler"; idx: number } | null>(null);

  const currentStep = simulation.status === "running" || simulation.status === "complete" || simulation.status === "error"
    ? simulation.trace[simulation.currentStep]
    : null;

  const handleDrop = useCallback(
    (zone: "main" | "error-handler", idx: number, e: React.DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setDragOverIdx(null);

      if (dragState?.source === "palette") {
        const connector = getConnector(dragState.connectorId);
        if (!connector) return;
        const node: FlowNode = {
          id: crypto.randomUUID(),
          connectorId: connector.id,
          label: connector.label,
          operation: connector.operations[0],
        };
        dispatch({ type: "ADD_NODE", node, index: idx, zone });
      } else if (dragState?.nodeId) {
        dispatch({ type: "REORDER_NODE", nodeId: dragState.nodeId, newIndex: idx, zone });
      }
    },
    [dragState, dispatch],
  );

  const handleNodeDragStart = useCallback(
    (nodeId: string, zone: "main" | "error-handler", connectorId: string) => {
      dispatch({ type: "SET_DRAG", dragState: { connectorId, source: zone, nodeId } });
    },
    [dispatch],
  );

  return (
    <div className="space-y-4">
      {/* Main flow */}
      <div className="space-y-2">
        <p className="text-xs font-medium text-muted-foreground">
          Main Flow {nodes.length > 0 && `(${nodes.length} steps)`}
        </p>
        <div
          onDragOver={(e) => {
            e.preventDefault();
            if (dragOverIdx?.zone !== "main") {
              setDragOverIdx({ zone: "main", idx: nodes.length });
            }
          }}
          onDrop={(e) => handleDrop("main", nodes.length, e)}
          className={cn(
            "flex items-center gap-1 min-h-[80px] p-4 rounded-lg border-2 border-dashed transition-colors overflow-x-auto",
            dragState ? "border-primary/50 bg-primary/5" : "border-border",
            nodes.length === 0 && "justify-center",
          )}
        >
          {nodes.length === 0 ? (
            <span className="text-sm text-muted-foreground">Drag connectors here to build your flow</span>
          ) : (
            nodes.map((node, i) => (
              <div key={node.id} className="flex items-center gap-1 flex-shrink-0">
                <DropIndicator
                  visible={dragOverIdx?.zone === "main" && dragOverIdx.idx === i && Boolean(dragState)}
                  onDragOver={(e) => { e.preventDefault(); e.stopPropagation(); setDragOverIdx({ zone: "main", idx: i }); }}
                  onDrop={(e) => handleDrop("main", i, e)}
                />
                <CanvasNode
                  node={node}
                  zone="main"
                  isActive={currentStep?.nodeId === node.id && currentStep.zone === "main"}
                  step={simulation.trace.find((s) => s.nodeId === node.id && s.zone === "main")}
                  simStatus={simulation.status}
                  onDragStart={() => handleNodeDragStart(node.id, "main", node.connectorId)}
                  onDragEnd={() => dispatch({ type: "SET_DRAG", dragState: null })}
                  onRemove={() => dispatch({ type: "REMOVE_NODE", nodeId: node.id, zone: "main" })}
                />
                {i < nodes.length - 1 && (
                  <ChevronRight className={cn(
                    "w-4 h-4 flex-shrink-0 transition-colors",
                    currentStep && simulation.currentStep > i && simulation.trace[i]?.zone === "main"
                      ? "text-emerald-400"
                      : "text-muted-foreground",
                  )} />
                )}
              </div>
            ))
          )}
        </div>
      </div>

      {/* Error handler */}
      {errorHandler ? (
        <div className="ml-4 border-l-2 border-orange-500/40 pl-3 space-y-2">
          <div className="flex items-center gap-2">
            <Shield className="w-3.5 h-3.5 text-orange-500" />
            <select
              value={errorHandler.type}
              onChange={(e) => dispatch({ type: "SET_ERROR_HANDLER_TYPE", handlerType: e.target.value as "on-error-continue" | "on-error-propagate" })}
              className="text-xs font-medium text-orange-500 bg-transparent border-none outline-none cursor-pointer"
            >
              <option value="on-error-continue">On Error Continue</option>
              <option value="on-error-propagate">On Error Propagate</option>
            </select>
            <button
              onClick={() => dispatch({ type: "REMOVE_ERROR_HANDLER" })}
              className="ml-auto text-muted-foreground hover:text-foreground"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
          <div
            onDragOver={(e) => {
              e.preventDefault();
              if (dragOverIdx?.zone !== "error-handler") {
                setDragOverIdx({ zone: "error-handler", idx: errorHandler.nodes.length });
              }
            }}
            onDrop={(e) => handleDrop("error-handler", errorHandler.nodes.length, e)}
            className={cn(
              "flex items-center gap-1 min-h-[60px] p-3 rounded-lg border-2 border-dashed transition-colors overflow-x-auto",
              dragState ? "border-orange-500/30 bg-orange-500/5" : "border-border",
              errorHandler.nodes.length === 0 && "justify-center",
            )}
          >
            {errorHandler.nodes.length === 0 ? (
              <span className="text-xs text-muted-foreground">Drag error handling processors here</span>
            ) : (
              errorHandler.nodes.map((node, i) => (
                <div key={node.id} className="flex items-center gap-1 flex-shrink-0">
                  <DropIndicator
                    visible={dragOverIdx?.zone === "error-handler" && dragOverIdx.idx === i && Boolean(dragState)}
                    onDragOver={(e) => { e.preventDefault(); e.stopPropagation(); setDragOverIdx({ zone: "error-handler", idx: i }); }}
                    onDrop={(e) => handleDrop("error-handler", i, e)}
                  />
                  <CanvasNode
                    node={node}
                    zone="error-handler"
                    isActive={currentStep?.nodeId === node.id && currentStep.zone === "error-handler"}
                    step={simulation.trace.find((s) => s.nodeId === node.id && s.zone === "error-handler")}
                    simStatus={simulation.status}
                    onDragStart={() => handleNodeDragStart(node.id, "error-handler", node.connectorId)}
                    onDragEnd={() => dispatch({ type: "SET_DRAG", dragState: null })}
                    onRemove={() => dispatch({ type: "REMOVE_NODE", nodeId: node.id, zone: "error-handler" })}
                    size="sm"
                  />
                  {i < errorHandler.nodes.length - 1 && (
                    <ChevronRight className="w-3 h-3 text-muted-foreground flex-shrink-0" />
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      ) : (
        <button
          onClick={() => dispatch({ type: "ADD_ERROR_HANDLER" })}
          className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-orange-500 transition-colors ml-4"
        >
          <Plus className="w-3.5 h-3.5" />
          Add Error Handler
        </button>
      )}
    </div>
  );
}

function DropIndicator({
  visible,
  onDragOver,
  onDrop,
}: {
  visible: boolean;
  onDragOver: (e: React.DragEvent) => void;
  onDrop: (e: React.DragEvent) => void;
}) {
  return (
    <div
      onDragOver={onDragOver}
      onDrop={onDrop}
      className="w-4 h-12 flex items-center justify-center flex-shrink-0"
    >
      {visible && <div className="w-1 h-10 bg-primary rounded-full" />}
    </div>
  );
}

function CanvasNode({
  node,
  zone: _zone,
  isActive,
  step,
  simStatus,
  onDragStart,
  onDragEnd,
  onRemove,
  size = "md",
}: {
  node: FlowNode;
  zone: "main" | "error-handler";
  isActive: boolean;
  step?: SimulationStep;
  simStatus: string;
  onDragStart: () => void;
  onDragEnd: () => void;
  onRemove: () => void;
  size?: "sm" | "md";
}) {
  const connector = getConnector(node.connectorId);
  const colors = getConnectorColor(node.connectorId);
  const isSm = size === "sm";
  const simDone = simStatus === "complete" || simStatus === "error";
  const wasVisited = simDone && Boolean(step);

  return (
    <div className="relative group">
      <div
        draggable
        onDragStart={(e) => {
          e.dataTransfer.effectAllowed = "move";
          onDragStart();
        }}
        onDragEnd={onDragEnd}
        className={cn(
          "border rounded-lg transition-all cursor-grab active:cursor-grabbing",
          colors,
          isSm ? "px-2 py-1.5" : "px-3 py-2",
          isActive && "ring-2 ring-emerald-400 shadow-lg shadow-emerald-400/20 animate-pulse",
          wasVisited && step?.status === "success" && !isActive && "ring-1 ring-emerald-500/50",
          wasVisited && step?.status === "error" && !isActive && "ring-1 ring-red-500/50",
        )}
      >
        <div className="flex items-center gap-1.5">
          <ConnectorIcon connectorId={node.connectorId} category={connector?.category} />
          <div className="min-w-0">
            <div className={cn("font-medium truncate", isSm ? "text-xs" : "text-sm")}>
              {node.label}
            </div>
            {node.operation && !isSm && (
              <div className="text-xs text-muted-foreground truncate">{node.operation}</div>
            )}
          </div>
        </div>
      </div>

      {/* Delete button */}
      <button
        onClick={onRemove}
        className="absolute -top-2 -right-2 w-5 h-5 rounded-full bg-destructive text-destructive-foreground flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
      >
        <Trash2 className="w-3 h-3" />
      </button>

      {/* Payload tooltip during simulation */}
      {(isActive || (simDone && wasVisited)) && step && (
        <div className={cn(
          "absolute top-full left-1/2 -translate-x-1/2 mt-2 z-10 w-48 max-w-[200px]",
          "bg-popover border rounded-md shadow-lg p-2 text-[10px] font-mono",
          "pointer-events-none",
        )}>
          {step.message && (
            <div className={cn(
              "text-[10px] font-sans font-medium mb-1 truncate",
              step.status === "error" ? "text-red-400" : "text-emerald-400",
            )}>
              {step.message}
            </div>
          )}
          <div className="text-muted-foreground leading-tight overflow-hidden max-h-16">
            {JSON.stringify(step.payload, null, 1).slice(0, 120)}
          </div>
          {Object.keys(step.variables).length > 0 && (
            <>
              <div className="text-[9px] text-muted-foreground mt-1 font-sans">vars:</div>
              <div className="text-muted-foreground leading-tight overflow-hidden max-h-10">
                {JSON.stringify(step.variables, null, 1).slice(0, 80)}
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}
