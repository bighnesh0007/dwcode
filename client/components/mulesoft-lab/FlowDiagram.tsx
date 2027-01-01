"use client";

import type { FlowDefinition, FlowNode } from "@dwcode/shared";
import { getConnector } from "@dwcode/shared";
import { ChevronRight, Shield } from "lucide-react";
import { ConnectorIcon, getConnectorColor } from "./ConnectorIcon";
import { cn } from "@/lib/utils";

interface FlowDiagramProps {
  flow: FlowDefinition;
  highlightNodeId?: string;
  highlightColor?: "red" | "green" | "amber";
  className?: string;
}

export function FlowDiagram({ flow, highlightNodeId, highlightColor = "red", className }: FlowDiagramProps) {
  const highlightClasses: Record<string, string> = {
    red: "ring-2 ring-red-500 shadow-red-500/20 shadow-lg",
    green: "ring-2 ring-green-500 shadow-green-500/20 shadow-lg",
    amber: "ring-2 ring-amber-500 shadow-amber-500/20 shadow-lg",
  };

  return (
    <div className={cn("space-y-3", className)}>
      {/* Main flow */}
      <div className="flex items-center gap-1 overflow-x-auto pb-2">
        {flow.nodes.map((node, i) => (
          <div key={node.id} className="flex items-center gap-1 flex-shrink-0">
            <ProcessorCard
              node={node}
              className={highlightNodeId === node.id ? highlightClasses[highlightColor] : undefined}
            />
            {i < flow.nodes.length - 1 && (
              <ChevronRight className="w-4 h-4 text-muted-foreground flex-shrink-0" />
            )}
          </div>
        ))}
      </div>

      {/* Error handler */}
      {flow.errorHandler && <ErrorHandlerSection handler={flow.errorHandler} highlightNodeId={highlightNodeId} highlightColor={highlightColor} />}
    </div>
  );
}

export function ProcessorCard({
  node,
  size = "md",
  className,
}: {
  node: FlowNode;
  size?: "sm" | "md";
  className?: string;
}) {
  const connector = getConnector(node.connectorId);
  const colors = getConnectorColor(node.connectorId);
  const isSm = size === "sm";

  return (
    <div
      className={cn(
        "border rounded-lg transition-all",
        colors,
        isSm ? "px-2 py-1.5" : "px-3 py-2",
        className,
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
      {node.dataweave && !isSm && (
        <pre className="mt-1.5 text-[10px] leading-tight text-muted-foreground bg-muted/50 rounded p-1.5 overflow-x-auto max-w-[200px]">
          {node.dataweave.length > 80 ? node.dataweave.slice(0, 80) + "…" : node.dataweave}
        </pre>
      )}
    </div>
  );
}

function ErrorHandlerSection({
  handler,
  highlightNodeId,
  highlightColor = "red",
}: {
  handler: NonNullable<FlowDefinition["errorHandler"]>;
  highlightNodeId?: string;
  highlightColor?: "red" | "green" | "amber";
}) {
  const highlightClasses: Record<string, string> = {
    red: "ring-2 ring-red-500 shadow-red-500/20 shadow-lg",
    green: "ring-2 ring-green-500 shadow-green-500/20 shadow-lg",
    amber: "ring-2 ring-amber-500 shadow-amber-500/20 shadow-lg",
  };

  return (
    <div className="ml-4 border-l-2 border-orange-500/40 pl-3 space-y-2">
      <div className="flex items-center gap-1.5 text-xs text-orange-500 font-medium">
        <Shield className="w-3.5 h-3.5" />
        {handler.type === "on-error-continue" ? "On Error Continue" : "On Error Propagate"}
      </div>
      <div className="flex items-center gap-1 overflow-x-auto pb-1">
        {handler.nodes.map((node, i) => (
          <div key={node.id} className="flex items-center gap-1 flex-shrink-0">
            <ProcessorCard
              node={node}
              size="sm"
              className={highlightNodeId === node.id ? highlightClasses[highlightColor] : undefined}
            />
            {i < handler.nodes.length - 1 && (
              <ChevronRight className="w-3 h-3 text-muted-foreground flex-shrink-0" />
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
