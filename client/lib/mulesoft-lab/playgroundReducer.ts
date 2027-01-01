import type { PlaygroundState, PlaygroundAction } from "./playgroundTypes";

export const initialPlaygroundState: PlaygroundState = {
  nodes: [],
  errorHandler: null,
  dragState: null,
  simulation: { status: "idle", currentStep: -1, trace: [], speed: 800 },
  mode: "sandbox",
  activeChallenge: null,
  challengeResult: null,
};

export function playgroundReducer(state: PlaygroundState, action: PlaygroundAction): PlaygroundState {
  switch (action.type) {
    case "ADD_NODE": {
      if (action.zone === "main") {
        const nodes = [...state.nodes];
        nodes.splice(action.index, 0, action.node);
        return { ...state, nodes, dragState: null };
      }
      if (!state.errorHandler) return state;
      const ehNodes = [...state.errorHandler.nodes];
      ehNodes.splice(action.index, 0, action.node);
      return { ...state, errorHandler: { ...state.errorHandler, nodes: ehNodes }, dragState: null };
    }

    case "REMOVE_NODE": {
      if (action.zone === "main") {
        return { ...state, nodes: state.nodes.filter((n) => n.id !== action.nodeId) };
      }
      if (!state.errorHandler) return state;
      return {
        ...state,
        errorHandler: {
          ...state.errorHandler,
          nodes: state.errorHandler.nodes.filter((n) => n.id !== action.nodeId),
        },
      };
    }

    case "REORDER_NODE": {
      if (action.zone === "main") {
        const nodes = state.nodes.filter((n) => n.id !== action.nodeId);
        const moved = state.nodes.find((n) => n.id === action.nodeId);
        if (!moved) return state;
        nodes.splice(action.newIndex, 0, moved);
        return { ...state, nodes, dragState: null };
      }
      if (!state.errorHandler) return state;
      const ehNodes = state.errorHandler.nodes.filter((n) => n.id !== action.nodeId);
      const moved = state.errorHandler.nodes.find((n) => n.id === action.nodeId);
      if (!moved) return state;
      ehNodes.splice(action.newIndex, 0, moved);
      return { ...state, errorHandler: { ...state.errorHandler, nodes: ehNodes }, dragState: null };
    }

    case "ADD_ERROR_HANDLER":
      if (state.errorHandler) return state;
      return { ...state, errorHandler: { type: "on-error-continue", nodes: [] } };

    case "REMOVE_ERROR_HANDLER":
      return { ...state, errorHandler: null };

    case "SET_ERROR_HANDLER_TYPE":
      if (!state.errorHandler) return state;
      return { ...state, errorHandler: { ...state.errorHandler, type: action.handlerType } };

    case "CLEAR_FLOW":
      return {
        ...state,
        nodes: state.activeChallenge?.initialNodes ?? [],
        errorHandler: state.activeChallenge?.initialErrorHandler ?? null,
        simulation: { ...state.simulation, status: "idle", currentStep: -1, trace: [] },
        challengeResult: null,
      };

    case "SET_DRAG":
      return { ...state, dragState: action.dragState };

    case "START_SIMULATION":
      return {
        ...state,
        simulation: { ...state.simulation, status: "running", currentStep: 0, trace: action.trace },
      };

    case "ADVANCE_SIMULATION": {
      const next = state.simulation.currentStep + 1;
      if (next >= state.simulation.trace.length) {
        const lastStep = state.simulation.trace[state.simulation.trace.length - 1];
        return {
          ...state,
          simulation: {
            ...state.simulation,
            status: lastStep?.status === "error" ? "error" : "complete",
            currentStep: state.simulation.trace.length - 1,
          },
        };
      }
      return { ...state, simulation: { ...state.simulation, currentStep: next } };
    }

    case "STOP_SIMULATION":
      return { ...state, simulation: { ...state.simulation, status: "idle", currentStep: -1, trace: [] } };

    case "SET_SPEED":
      return { ...state, simulation: { ...state.simulation, speed: action.speed } };

    case "LOAD_CHALLENGE":
      return {
        ...state,
        mode: "challenge",
        activeChallenge: action.challenge,
        challengeResult: null,
        nodes: action.challenge.initialNodes ?? [],
        errorHandler: action.challenge.initialErrorHandler ?? null,
        simulation: { ...state.simulation, status: "idle", currentStep: -1, trace: [] },
      };

    case "CHECK_CHALLENGE":
      return { ...state, challengeResult: action.result };

    case "EXIT_CHALLENGE":
      return {
        ...state,
        mode: "sandbox",
        activeChallenge: null,
        challengeResult: null,
        nodes: [],
        errorHandler: null,
        simulation: { ...state.simulation, status: "idle", currentStep: -1, trace: [] },
      };

    default:
      return state;
  }
}
