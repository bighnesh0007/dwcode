"use client";

import type { ConnectorInfo } from "@dwcode/shared";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { ConnectorIcon } from "./ConnectorIcon";

interface ConnectorCardProps {
  connector: ConnectorInfo;
  className?: string;
}

const CATEGORY_LABELS: Record<string, string> = {
  core: "Core",
  messaging: "Messaging",
  database: "Database",
  saas: "SaaS",
  protocol: "Protocol",
  utility: "Utility",
};

export function ConnectorCard({ connector, className }: ConnectorCardProps) {
  return (
    <Card className={className}>
      <CardContent className="p-4 space-y-3">
        <div className="flex items-center gap-2">
          <ConnectorIcon connectorId={connector.id} category={connector.category} />
          <h3 className="font-semibold text-sm">{connector.label}</h3>
          <Badge variant="secondary" className="text-[10px] ml-auto">
            {CATEGORY_LABELS[connector.category] ?? connector.category}
          </Badge>
        </div>
        <p className="text-xs text-muted-foreground">{connector.description}</p>
        <div className="flex flex-wrap gap-1">
          {connector.operations.map((op) => (
            <Badge key={op} variant="outline" className="text-[10px]">{op}</Badge>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
