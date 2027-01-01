import type { FlowNode } from "@dwcode/shared";

export interface SimulationStep {
  nodeId: string;
  zone: "main" | "error-handler";
  payload: unknown;
  variables: Record<string, unknown>;
  status: "success" | "error";
  message?: string;
}

export interface ErrorHandlerState {
  type: "on-error-continue" | "on-error-propagate";
  nodes: FlowNode[];
}

export interface SimulationState {
  status: "idle" | "running" | "complete" | "error";
  currentStep: number;
  trace: SimulationStep[];
  speed: number;
}

export interface PlaygroundChallenge {
  id: string;
  title: string;
  difficulty: "Easy" | "Medium" | "Hard";
  description: string;
  hint?: string;
  availableConnectors: string[];
  expectedFlow: {
    nodes: { connectorId: string }[];
    errorHandler?: {
      type: "on-error-continue" | "on-error-propagate";
      nodes: { connectorId: string }[];
    };
  };
  initialNodes?: FlowNode[];
  initialErrorHandler?: ErrorHandlerState;
}

export interface PlaygroundState {
  nodes: FlowNode[];
  errorHandler: ErrorHandlerState | null;
  dragState: { connectorId: string; source: "palette" | "main" | "error-handler"; nodeId?: string } | null;
  simulation: SimulationState;
  mode: "sandbox" | "challenge";
  activeChallenge: PlaygroundChallenge | null;
  challengeResult: "pending" | "correct" | "incorrect" | null;
}

export type PlaygroundAction =
  | { type: "ADD_NODE"; node: FlowNode; index: number; zone: "main" | "error-handler" }
  | { type: "REMOVE_NODE"; nodeId: string; zone: "main" | "error-handler" }
  | { type: "REORDER_NODE"; nodeId: string; newIndex: number; zone: "main" | "error-handler" }
  | { type: "SET_ERROR_HANDLER_TYPE"; handlerType: "on-error-continue" | "on-error-propagate" }
  | { type: "ADD_ERROR_HANDLER" }
  | { type: "REMOVE_ERROR_HANDLER" }
  | { type: "CLEAR_FLOW" }
  | { type: "SET_DRAG"; dragState: PlaygroundState["dragState"] }
  | { type: "START_SIMULATION"; trace: SimulationStep[] }
  | { type: "ADVANCE_SIMULATION" }
  | { type: "STOP_SIMULATION" }
  | { type: "SET_SPEED"; speed: number }
  | { type: "LOAD_CHALLENGE"; challenge: PlaygroundChallenge }
  | { type: "CHECK_CHALLENGE"; result: "correct" | "incorrect" }
  | { type: "EXIT_CHALLENGE" };
