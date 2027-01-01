"use client";

import { useState } from "react";
import { ChevronDown, ChevronRight } from "lucide-react";
import { CONNECTORS, type ConnectorInfo } from "@dwcode/shared";
import { ConnectorIcon, getConnectorColor } from "../ConnectorIcon";
import { cn } from "@/lib/utils";

const CATEGORIES = ["core", "messaging", "database", "saas", "protocol", "utility"] as const;
const CATEGORY_LABELS: Record<string, string> = {
  core: "Core", messaging: "Messaging", database: "Database",
  saas: "SaaS", protocol: "Protocol", utility: "Utility",
};

interface ConnectorPaletteProps {
  allowedConnectors?: string[];
  onDragStart: (connectorId: string) => void;
  onDragEnd: () => void;
}

export function ConnectorPalette({ allowedConnectors, onDragStart, onDragEnd }: ConnectorPaletteProps) {
  const [collapsed, setCollapsed] = useState<Set<string>>(new Set());
  const connectors = allowedConnectors
    ? CONNECTORS.filter((c) => allowedConnectors.includes(c.id))
    : CONNECTORS;

  const grouped = new Map<string, ConnectorInfo[]>();
  for (const c of connectors) {
    const list = grouped.get(c.category) ?? [];
    list.push(c);
    grouped.set(c.category, list);
  }

  const toggleCategory = (cat: string) => {
    setCollapsed((prev) => {
      const next = new Set(prev);
      if (next.has(cat)) next.delete(cat);
      else next.add(cat);
      return next;
    });
  };

  return (
    <div className="space-y-1 overflow-y-auto">
      <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider px-2 pb-1">
        Connectors
      </h3>
      {CATEGORIES.map((cat) => {
        const items = grouped.get(cat);
        if (!items || items.length === 0) return null;
        const isCollapsed = collapsed.has(cat);
        return (
          <div key={cat}>
            <button
              onClick={() => toggleCategory(cat)}
              className="flex items-center gap-1.5 w-full px-2 py-1 text-xs font-medium text-muted-foreground hover:text-foreground transition-colors"
            >
              {isCollapsed ? <ChevronRight className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
              {CATEGORY_LABELS[cat]} ({items.length})
            </button>
            {!isCollapsed && (
              <div className="space-y-0.5 pl-1 pr-1 pb-1">
                {items.map((connector) => (
                  <PaletteItem
                    key={connector.id}
                    connector={connector}
                    onDragStart={() => onDragStart(connector.id)}
                    onDragEnd={onDragEnd}
                  />
                ))}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

function PaletteItem({
  connector,
  onDragStart,
  onDragEnd,
}: {
  connector: ConnectorInfo;
  onDragStart: () => void;
  onDragEnd: () => void;
}) {
  const colors = getConnectorColor(connector.id);
  return (
    <div
      draggable
      onDragStart={(e) => {
        e.dataTransfer.effectAllowed = "copy";
        e.dataTransfer.setData("text/plain", connector.id);
        onDragStart();
      }}
      onDragEnd={onDragEnd}
      className={cn(
        "flex items-center gap-2 px-2 py-1.5 rounded-md border text-xs cursor-grab active:cursor-grabbing hover:shadow-sm transition-all",
        colors,
      )}
    >
      <ConnectorIcon connectorId={connector.id} category={connector.category} />
      <span className="font-medium truncate">{connector.label}</span>
    </div>
  );
}
