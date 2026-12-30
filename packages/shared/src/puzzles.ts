/**
 * MuleSoft Lab — puzzle types, categories, scoring and connector registry.
 *
 * Visual/interactive puzzles that teach MuleSoft beyond DataWeave syntax:
 * connectors, flows, error handling, architecture, and output prediction.
 *
 * Same philosophy as difficulty.ts: one registry, everything derives from it.
 */

// ── Puzzle categories ────────────────────────────────────────────────────────

export interface PuzzleCategory {
  readonly id: string;
  readonly label: string;
  readonly description: string;
  readonly icon: string;
  readonly order: number;
  readonly className: {
    readonly text: string;
    readonly badge: string;
    readonly accent: string;
  };
}

export const PUZZLE_CATEGORIES: readonly PuzzleCategory[] = [
  {
    id: "connectors",
    label: "Connector ID",
    description: "Pick the right connector and operation for a scenario.",
    icon: "Plug",
    order: 1,
    className: {
      text: "text-blue-500",
      badge: "text-blue-500 border-blue-500/40 bg-blue-500/10",
      accent: "before:bg-blue-500",
    },
  },
  {
    id: "flows",
    label: "Flow Builder",
    description: "Arrange processors in the right order to build a working flow.",
    icon: "Workflow",
    order: 2,
    className: {
      text: "text-emerald-500",
      badge: "text-emerald-500 border-emerald-500/40 bg-emerald-500/10",
      accent: "before:bg-emerald-500",
    },
  },
  {
    id: "debugging",
    label: "Flow Debugging",
    description: "Find the broken component from an error message or wrong output.",
    icon: "Bug",
    order: 3,
    className: {
      text: "text-red-500",
      badge: "text-red-500 border-red-500/40 bg-red-500/10",
      accent: "before:bg-red-500",
    },
  },
  {
    id: "predict",
    label: "Output Prediction",
    description: "Trace data through a flow and predict what comes out.",
    icon: "Eye",
    order: 4,
    className: {
      text: "text-amber-500",
      badge: "text-amber-500 border-amber-500/40 bg-amber-500/10",
      accent: "before:bg-amber-500",
    },
  },
  {
    id: "architecture",
    label: "Architecture",
    description: "Design API-led connectivity layers for a business requirement.",
    icon: "Building2",
    order: 5,
    className: {
      text: "text-purple-500",
      badge: "text-purple-500 border-purple-500/40 bg-purple-500/10",
      accent: "before:bg-purple-500",
    },
  },
  {
    id: "errors",
    label: "Error Handling",
    description: "Choose the right error handling strategy for a failure scenario.",
    icon: "ShieldAlert",
    order: 6,
    className: {
      text: "text-orange-500",
      badge: "text-orange-500 border-orange-500/40 bg-orange-500/10",
      accent: "before:bg-orange-500",
    },
  },
] as const;

export const PUZZLE_CATEGORY_IDS: readonly string[] = PUZZLE_CATEGORIES.map((c) => c.id);
export const PUZZLE_CATEGORY_ENUM: string[] = [...PUZZLE_CATEGORY_IDS];

const CATEGORY_BY_ID = new Map(PUZZLE_CATEGORIES.map((c) => [c.id, c]));
export function getPuzzleCategory(id: string): PuzzleCategory | undefined {
  return CATEGORY_BY_ID.get(id);
}

// ── Puzzle types (interaction mode) ──────────────────────────────────────────

export const PUZZLE_TYPES = [
  "multiple-choice",
  "multi-select",
  "ordering",
  "drag-drop",
  "fill-gap",
] as const;
export type PuzzleType = (typeof PUZZLE_TYPES)[number];
export const PUZZLE_TYPE_ENUM: string[] = [...PUZZLE_TYPES];

// ── Scoring ──────────────────────────────────────────────────────────────────

export interface PuzzleScoring {
  readonly base: number;
  readonly firstAttemptBonus: number;
  readonly timeBonus: number;
  readonly streakBonus: number;
}

export const PUZZLE_SCORING: Record<string, PuzzleScoring> = {
  Easy: { base: 5, firstAttemptBonus: 0.5, timeBonus: 0.25, streakBonus: 0.1 },
  Medium: { base: 10, firstAttemptBonus: 0.5, timeBonus: 0.25, streakBonus: 0.1 },
  Hard: { base: 20, firstAttemptBonus: 0.5, timeBonus: 0.25, streakBonus: 0.1 },
  Expert: { base: 30, firstAttemptBonus: 0.5, timeBonus: 0.25, streakBonus: 0.1 },
};

export function puzzlePoints(difficulty: string, firstAttempt: boolean, underTime: boolean, streak: number): number {
  const s = PUZZLE_SCORING[difficulty] ?? PUZZLE_SCORING.Medium!;
  let pts = s.base;
  if (firstAttempt) pts += s.base * s.firstAttemptBonus;
  if (underTime) pts += s.base * s.timeBonus;
  if (streak >= 3) pts += s.base * s.streakBonus * Math.min(streak - 2, 5);
  return Math.round(pts);
}

// ── MCD exam objective tags ──────────────────────────────────────────────────

export interface McdObjectiveInfo {
  readonly id: string;
  readonly exam: "MCD1" | "MCD2";
  readonly label: string;
  readonly description: string;
}

export const MCD_OBJECTIVE_DETAILS: readonly McdObjectiveInfo[] = [
  { id: "mcd1-describe-purpose-of-api-led", exam: "MCD1", label: "API-Led Connectivity", description: "Describe the purpose and benefits of API-led connectivity." },
  { id: "mcd1-identify-connector-types", exam: "MCD1", label: "Connector Types", description: "Identify the types of connectors available in MuleSoft." },
  { id: "mcd1-describe-flow-components", exam: "MCD1", label: "Flow Components", description: "Describe the components of a Mule flow." },
  { id: "mcd1-describe-error-handling", exam: "MCD1", label: "Error Handling Basics", description: "Describe error handling in Mule applications." },
  { id: "mcd1-describe-dataweave-basics", exam: "MCD1", label: "DataWeave Basics", description: "Describe DataWeave syntax and basic transformations." },
  { id: "mcd1-describe-anypoint-platform", exam: "MCD1", label: "Anypoint Platform", description: "Describe the components of Anypoint Platform." },
  { id: "mcd1-describe-api-lifecycle", exam: "MCD1", label: "API Lifecycle", description: "Describe the API lifecycle from design to retirement." },
  { id: "mcd2-design-integration-solutions", exam: "MCD2", label: "Integration Design", description: "Design integration solutions using MuleSoft." },
  { id: "mcd2-build-api-implementations", exam: "MCD2", label: "API Implementations", description: "Build API implementations with Mule applications." },
  { id: "mcd2-deploy-and-manage", exam: "MCD2", label: "Deploy & Manage", description: "Deploy and manage Mule applications on CloudHub and on-premises." },
  { id: "mcd2-test-mule-applications", exam: "MCD2", label: "Testing", description: "Test Mule applications using MUnit and other strategies." },
  { id: "mcd2-error-handling-strategies", exam: "MCD2", label: "Error Strategies", description: "Implement error handling strategies in Mule applications." },
  { id: "mcd2-dataweave-transformations", exam: "MCD2", label: "DataWeave Advanced", description: "Build complex DataWeave transformations." },
] as const;

export const MCD_OBJECTIVES = MCD_OBJECTIVE_DETAILS.map((o) => o.id);
export type McdObjective = string;
export const MCD_OBJECTIVE_ENUM: string[] = [...MCD_OBJECTIVES];

const OBJECTIVE_BY_ID = new Map(MCD_OBJECTIVE_DETAILS.map((o) => [o.id, o]));
export function getMcdObjective(id: string): McdObjectiveInfo | undefined {
  return OBJECTIVE_BY_ID.get(id);
}

// ── Connector registry (icons, descriptions, categorisation) ─────────────────

export interface ConnectorInfo {
  readonly id: string;
  readonly label: string;
  readonly category: "core" | "messaging" | "database" | "saas" | "protocol" | "utility";
  readonly operations: readonly string[];
  readonly description: string;
}

export const CONNECTORS: readonly ConnectorInfo[] = [
  { id: "http-listener", label: "HTTP Listener", category: "core", operations: ["Listener"], description: "Receives inbound HTTP requests to trigger a flow." },
  { id: "http-request", label: "HTTP Request", category: "core", operations: ["Request"], description: "Makes outbound HTTP calls to external APIs." },
  { id: "scheduler", label: "Scheduler", category: "core", operations: ["Fixed Frequency", "Cron"], description: "Triggers a flow on a time-based schedule." },
  { id: "database", label: "Database", category: "database", operations: ["Select", "Insert", "Update", "Delete", "Stored Procedure", "Bulk Insert"], description: "Connects to relational databases via JDBC." },
  { id: "salesforce", label: "Salesforce", category: "saas", operations: ["Create", "Update", "Upsert", "Query", "Delete", "On New/Modified Object"], description: "Integrates with Salesforce CRM for CRUD and event operations." },
  { id: "sap", label: "SAP", category: "saas", operations: ["Execute BAPI", "Send IDoc", "Receive IDoc"], description: "Connects to SAP ERP for business API and IDoc exchanges." },
  { id: "amazon-s3", label: "Amazon S3", category: "saas", operations: ["Put Object", "Get Object", "Delete Object", "List Objects", "On New Object"], description: "Interacts with AWS S3 buckets for object storage." },
  { id: "amazon-sqs", label: "Amazon SQS", category: "messaging", operations: ["Send Message", "Receive Messages", "Delete Message"], description: "Sends and receives messages via AWS SQS queues." },
  { id: "anypoint-mq", label: "Anypoint MQ", category: "messaging", operations: ["Publish", "Subscriber", "Consume", "Ack"], description: "MuleSoft's native message queue for async messaging." },
  { id: "jms", label: "JMS", category: "messaging", operations: ["Publish", "Consume", "On New Message", "Publish Consume"], description: "Java Message Service connector for enterprise messaging." },
  { id: "kafka", label: "Kafka", category: "messaging", operations: ["Publish", "Consumer", "Batch Consumer"], description: "Connects to Apache Kafka topics for event streaming." },
  { id: "file", label: "File", category: "protocol", operations: ["Read", "Write", "List", "On New/Updated File"], description: "Reads and writes files on the local filesystem." },
  { id: "ftp", label: "FTP/SFTP", category: "protocol", operations: ["Read", "Write", "List", "On New/Updated File"], description: "Transfers files over FTP or SFTP." },
  { id: "email", label: "Email", category: "protocol", operations: ["Send (SMTP)", "List (IMAP)", "On New Email (IMAP)"], description: "Sends and receives email over SMTP and IMAP." },
  { id: "vm", label: "VM", category: "utility", operations: ["Publish", "Consume", "Publish Consume"], description: "In-memory messaging between flows within the same Mule app." },
  { id: "object-store", label: "Object Store", category: "utility", operations: ["Store", "Retrieve", "Remove", "Contains"], description: "Persists key-value pairs for state management." },
  { id: "batch", label: "Batch", category: "utility", operations: ["Batch Job", "Batch Step", "Batch Aggregator"], description: "Processes large data sets in batched steps." },
  { id: "apikit-router", label: "APIkit Router", category: "core", operations: ["Router"], description: "Routes incoming requests based on a RAML/OAS API specification." },
  { id: "transform-message", label: "Transform Message", category: "core", operations: ["Transform"], description: "Applies a DataWeave transformation to the message payload." },
  { id: "set-variable", label: "Set Variable", category: "utility", operations: ["Set"], description: "Stores a value in a Mule variable for later use in the flow." },
  { id: "set-payload", label: "Set Payload", category: "utility", operations: ["Set"], description: "Replaces the message payload with a new value." },
  { id: "logger", label: "Logger", category: "utility", operations: ["Log"], description: "Logs a message for debugging and monitoring." },
  { id: "choice", label: "Choice Router", category: "core", operations: ["When", "Otherwise"], description: "Routes messages to different branches based on conditions." },
  { id: "scatter-gather", label: "Scatter-Gather", category: "core", operations: ["Route"], description: "Sends a message to multiple routes concurrently and aggregates results." },
  { id: "try", label: "Try Scope", category: "core", operations: ["Try"], description: "Wraps processors in an error handling scope." },
  { id: "until-successful", label: "Until Successful", category: "core", operations: ["Retry"], description: "Retries a block until it succeeds or the max attempts are reached." },
  { id: "for-each", label: "For Each", category: "core", operations: ["Iterate"], description: "Iterates over a collection, processing each element sequentially." },
  { id: "parallel-for-each", label: "Parallel For Each", category: "core", operations: ["Iterate"], description: "Iterates over a collection, processing elements concurrently." },
] as const;

const CONNECTOR_BY_ID = new Map(CONNECTORS.map((c) => [c.id, c]));
export function getConnector(id: string): ConnectorInfo | undefined {
  return CONNECTOR_BY_ID.get(id);
}

// ── Flow node types (for the visual renderer) ────────────────────────────────

export interface FlowNode {
  readonly id: string;
  readonly connectorId: string;
  readonly operation?: string;
  readonly label: string;
  readonly config?: Record<string, string>;
  readonly dataweave?: string;
}

export interface FlowDefinition {
  readonly nodes: readonly FlowNode[];
  readonly errorHandler?: {
    readonly type: "on-error-continue" | "on-error-propagate";
    readonly nodes: readonly FlowNode[];
  };
}
