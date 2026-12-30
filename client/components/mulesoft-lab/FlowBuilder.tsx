"use client";

import { useCallback, useRef, useState } from "react";
import { ChevronRight, GripVertical } from "lucide-react";
import { getConnector, type FlowNode } from "@dwcode/shared";
import { ConnectorIcon, getConnectorColor } from "./ConnectorIcon";
import { cn } from "@/lib/utils";

interface FlowBuilderProps {
  /** Available processors the user can drag into the flow. */
  palette: FlowNode[];
  /** Current order chosen by the user (array of node ids). */
  value: string[];
  /** Called when the user changes the order. */
  onChange: (order: string[]) => void;
  disabled?: boolean;
  /** Highlight correct/incorrect after submission. */
  result?: { correctOrder: string[] } | null;
}

export function FlowBuilder({ palette, value, onChange, disabled, result }: FlowBuilderProps) {
  const nodeMap = new Map(palette.map((n) => [n.id, n]));
  const [dragId, setDragId] = useState<string | null>(null);
  const [dragOverIdx, setDragOverIdx] = useState<number | null>(null);
  const dropZoneRef = useRef<HTMLDivElement>(null);

  // Items not yet placed
  const availableItems = palette.filter((n) => !value.includes(n.id));
  // Items in the flow
  const placedItems = value.map((id) => nodeMap.get(id)).filter(Boolean) as FlowNode[];

  const handlePaletteDragStart = useCallback((id: string) => {
    setDragId(id);
  }, []);

  const handleFlowDragStart = useCallback((id: string) => {
    setDragId(id);
  }, []);

  const handleDragOver = useCallback((e: React.DragEvent, idx: number) => {
    e.preventDefault();
    setDragOverIdx(idx);
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent, targetIdx: number) => {
      e.preventDefault();
      if (!dragId || disabled) return;

      const isAlreadyPlaced = value.includes(dragId);
      let newOrder: string[];

      if (isAlreadyPlaced) {
        // Reorder within the flow
        const filtered = value.filter((id) => id !== dragId);
        filtered.splice(targetIdx, 0, dragId);
        newOrder = filtered;
      } else {
        // Add from palette
        newOrder = [...value];
        newOrder.splice(targetIdx, 0, dragId);
      }

      onChange(newOrder);
      setDragId(null);
      setDragOverIdx(null);
    },
    [dragId, value, onChange, disabled],
  );

  const handleDropOnZone = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      if (!dragId || disabled) return;
      if (!value.includes(dragId)) {
        onChange([...value, dragId]);
      }
      setDragId(null);
      setDragOverIdx(null);
    },
    [dragId, value, onChange, disabled],
  );

  const removeFromFlow = useCallback(
    (id: string) => {
      if (disabled) return;
      onChange(value.filter((v) => v !== id));
    },
    [value, onChange, disabled],
  );

  return (
    <div className="space-y-4">
      {/* Palette — available processors */}
      {availableItems.length > 0 && (
        <div className="space-y-2">
          <p className="text-xs font-medium text-muted-foreground">Available processors — drag into the flow:</p>
          <div className="flex flex-wrap gap-2">
            {availableItems.map((node) => (
              <DraggableNode
                key={node.id}
                node={node}
                onDragStart={() => handlePaletteDragStart(node.id)}
                disabled={disabled}
              />
            ))}
          </div>
        </div>
      )}

      {/* Drop zone — the flow being built */}
      <div className="space-y-2">
        <p className="text-xs font-medium text-muted-foreground">
          Your flow{placedItems.length > 0 ? ` (${placedItems.length} steps)` : ""}:
        </p>
        <div
          ref={dropZoneRef}
          onDragOver={(e) => {
            e.preventDefault();
            if (dragOverIdx === null) setDragOverIdx(placedItems.length);
          }}
          onDrop={handleDropOnZone}
          className={cn(
            "flex items-center gap-1 min-h-[60px] p-3 rounded-lg border-2 border-dashed transition-colors overflow-x-auto",
            dragId && !value.includes(dragId)
              ? "border-primary/50 bg-primary/5"
              : "border-border",
            placedItems.length === 0 && "justify-center",
          )}
        >
          {placedItems.length === 0 ? (
            <span className="text-sm text-muted-foreground">Drag processors here to build the flow</span>
          ) : (
            placedItems.map((node, i) => {
              const isCorrectPos = result ? result.correctOrder[i] === node.id : undefined;
              return (
                <div
                  key={node.id}
                  className="flex items-center gap-1 flex-shrink-0"
                  onDragOver={(e) => handleDragOver(e, i)}
                  onDrop={(e) => handleDrop(e, i)}
                >
                  {dragOverIdx === i && dragId && (
                    <div className="w-1 h-10 bg-primary rounded-full flex-shrink-0" />
                  )}
                  <DraggableNode
                    node={node}
                    placed
                    onDragStart={() => handleFlowDragStart(node.id)}
                    onRemove={() => removeFromFlow(node.id)}
                    disabled={disabled}
                    correct={isCorrectPos}
                  />
                  {i < placedItems.length - 1 && (
                    <ChevronRight className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}

function DraggableNode({
  node,
  placed,
  onDragStart,
  onRemove,
  disabled,
  correct,
}: {
  node: FlowNode;
  placed?: boolean;
  onDragStart: () => void;
  onRemove?: () => void;
  disabled?: boolean;
  correct?: boolean;
}) {
  const connector = getConnector(node.connectorId);
  const colors = getConnectorColor(node.connectorId);

  return (
    <div
      draggable={!disabled}
      onDragStart={(e) => {
        e.dataTransfer.effectAllowed = "move";
        onDragStart();
      }}
      className={cn(
        "flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-sm transition-all select-none",
        colors,
        disabled ? "opacity-70" : "cursor-grab active:cursor-grabbing hover:shadow-md",
        correct === true && "ring-2 ring-green-500",
        correct === false && "ring-2 ring-red-500",
      )}
    >
      {!disabled && <GripVertical className="w-3 h-3 text-muted-foreground flex-shrink-0" />}
      <ConnectorIcon connectorId={node.connectorId} category={connector?.category} />
      <span className="font-medium truncate max-w-[150px]">{node.label}</span>
      {placed && !disabled && onRemove && (
        <button
          onClick={(e) => { e.stopPropagation(); onRemove(); }}
          className="ml-1 text-muted-foreground hover:text-foreground"
        >
          ×
        </button>
      )}
    </div>
  );
}
