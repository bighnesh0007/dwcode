"use client";

import {
  ArrowRightLeft,
  Binary,
  Box,
  Calendar,
  Cloud,
  Database,
  FileText,
  Globe,
  HardDrive,
  Layers,
  ListTree,
  Mail,
  MessageSquare,
  Plug,
  RefreshCw,
  Repeat,
  Route,
  Send,
  Server,
  Shield,
  Split,
  Variable,
  Workflow,
} from "lucide-react";

const ICON_MAP: Record<string, React.ReactNode> = {
  "http-listener": <Globe className="w-4 h-4" />,
  "http-request": <Cloud className="w-4 h-4" />,
  scheduler: <Calendar className="w-4 h-4" />,
  database: <Database className="w-4 h-4" />,
  salesforce: <Cloud className="w-4 h-4" />,
  sap: <Server className="w-4 h-4" />,
  "amazon-s3": <HardDrive className="w-4 h-4" />,
  "amazon-sqs": <MessageSquare className="w-4 h-4" />,
  "anypoint-mq": <MessageSquare className="w-4 h-4" />,
  jms: <Send className="w-4 h-4" />,
  kafka: <Workflow className="w-4 h-4" />,
  file: <FileText className="w-4 h-4" />,
  ftp: <FileText className="w-4 h-4" />,
  email: <Mail className="w-4 h-4" />,
  vm: <ArrowRightLeft className="w-4 h-4" />,
  "object-store": <Box className="w-4 h-4" />,
  batch: <Layers className="w-4 h-4" />,
  "apikit-router": <Route className="w-4 h-4" />,
  "transform-message": <Binary className="w-4 h-4" />,
  "set-variable": <Variable className="w-4 h-4" />,
  "set-payload": <Plug className="w-4 h-4" />,
  logger: <ListTree className="w-4 h-4" />,
  choice: <Split className="w-4 h-4" />,
  "scatter-gather": <Split className="w-4 h-4" />,
  try: <Shield className="w-4 h-4" />,
  "until-successful": <RefreshCw className="w-4 h-4" />,
  "for-each": <Repeat className="w-4 h-4" />,
  "parallel-for-each": <Repeat className="w-4 h-4" />,
};

const COLOR_MAP: Record<string, string> = {
  core: "text-blue-500",
  messaging: "text-purple-500",
  database: "text-emerald-500",
  saas: "text-cyan-500",
  protocol: "text-amber-500",
  utility: "text-gray-400",
};

export function ConnectorIcon({ connectorId, category }: { connectorId: string; category?: string }) {
  const icon = ICON_MAP[connectorId];
  const color = category ? COLOR_MAP[category] ?? "text-muted-foreground" : "text-muted-foreground";
  return <span className={color}>{icon ?? <Plug className="w-4 h-4" />}</span>;
}

export function getConnectorColor(connectorId: string): string {
  // Derive a border/bg color from the connector category
  const categoryColors: Record<string, { border: string; bg: string }> = {
    "http-listener": { border: "border-blue-500/50", bg: "bg-blue-500/10" },
    "http-request": { border: "border-blue-500/50", bg: "bg-blue-500/10" },
    scheduler: { border: "border-blue-500/50", bg: "bg-blue-500/10" },
    database: { border: "border-emerald-500/50", bg: "bg-emerald-500/10" },
    salesforce: { border: "border-cyan-500/50", bg: "bg-cyan-500/10" },
    sap: { border: "border-cyan-500/50", bg: "bg-cyan-500/10" },
    "amazon-s3": { border: "border-cyan-500/50", bg: "bg-cyan-500/10" },
    "amazon-sqs": { border: "border-purple-500/50", bg: "bg-purple-500/10" },
    "anypoint-mq": { border: "border-purple-500/50", bg: "bg-purple-500/10" },
    jms: { border: "border-purple-500/50", bg: "bg-purple-500/10" },
    kafka: { border: "border-purple-500/50", bg: "bg-purple-500/10" },
    "transform-message": { border: "border-blue-500/50", bg: "bg-blue-500/10" },
    choice: { border: "border-blue-500/50", bg: "bg-blue-500/10" },
    "scatter-gather": { border: "border-blue-500/50", bg: "bg-blue-500/10" },
    try: { border: "border-orange-500/50", bg: "bg-orange-500/10" },
    "until-successful": { border: "border-orange-500/50", bg: "bg-orange-500/10" },
    logger: { border: "border-gray-500/50", bg: "bg-gray-500/10" },
    "set-variable": { border: "border-gray-500/50", bg: "bg-gray-500/10" },
    "set-payload": { border: "border-gray-500/50", bg: "bg-gray-500/10" },
  };
  return `${categoryColors[connectorId]?.border ?? "border-border"} ${categoryColors[connectorId]?.bg ?? "bg-muted/50"}`;
}
