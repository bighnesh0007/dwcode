import type { PlaygroundChallenge } from "./playgroundTypes";

export const PLAYGROUND_CHALLENGES: PlaygroundChallenge[] = [
  {
    id: "rest-api",
    title: "Build a REST API",
    difficulty: "Easy",
    description:
      "Build a simple REST API flow that receives an HTTP request, transforms the payload into a greeting, and logs the response. Place the processors in the correct order.",
    hint: "Start with a listener, then transform, then log.",
    availableConnectors: ["http-listener", "transform-message", "logger", "scheduler", "set-variable"],
    expectedFlow: {
      nodes: [
        { connectorId: "http-listener" },
        { connectorId: "transform-message" },
        { connectorId: "logger" },
      ],
    },
  },
  {
    id: "error-handling",
    title: "Add Error Handling",
    difficulty: "Medium",
    description:
      "This flow queries a database after receiving an HTTP request. Add an On Error Continue handler with a Logger so errors are caught and logged instead of propagating to the caller.",
    hint: "Click '+ Error Handler', then drag a Logger into the error handler zone.",
    availableConnectors: ["logger", "transform-message", "raise-error", "set-variable"],
    expectedFlow: {
      nodes: [
        { connectorId: "http-listener" },
        { connectorId: "database" },
        { connectorId: "transform-message" },
      ],
      errorHandler: {
        type: "on-error-continue",
        nodes: [{ connectorId: "logger" }],
      },
    },
    initialNodes: [
      { id: "eh-1", connectorId: "http-listener", label: "HTTP Listener" },
      { id: "eh-2", connectorId: "database", label: "Database", operation: "Select" },
      { id: "eh-3", connectorId: "transform-message", label: "Transform Message" },
    ],
  },
  {
    id: "salesforce-integration",
    title: "Salesforce Integration",
    difficulty: "Hard",
    description:
      "Build an integration flow: receive an HTTP request, store the account ID in a variable, query Salesforce for the account, transform the result, and send it back via HTTP Request. Five processors, correct order matters.",
    hint: "HTTP Listener → Set Variable → Salesforce Query → Transform → HTTP Request",
    availableConnectors: [
      "http-listener", "set-variable", "salesforce", "transform-message", "http-request",
      "logger", "database", "choice", "scheduler",
    ],
    expectedFlow: {
      nodes: [
        { connectorId: "http-listener" },
        { connectorId: "set-variable" },
        { connectorId: "salesforce" },
        { connectorId: "transform-message" },
        { connectorId: "http-request" },
      ],
    },
  },
];
