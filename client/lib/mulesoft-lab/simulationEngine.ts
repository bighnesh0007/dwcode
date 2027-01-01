import type { FlowNode } from "@dwcode/shared";
import type { ErrorHandlerState, SimulationStep } from "./playgroundTypes";

interface SimContext {
  payload: unknown;
  variables: Record<string, unknown>;
}

function simulateNode(node: FlowNode, ctx: SimContext): { ctx: SimContext; status: "success" | "error"; message?: string } {
  const cid = node.connectorId;

  if (cid === "http-listener") {
    return {
      ctx: {
        payload: { method: "GET", path: "/api/resource", queryParams: { id: "42" }, body: { name: "John", email: "john@example.com" } },
        variables: { ...ctx.variables, httpMethod: "GET" },
      },
      status: "success",
      message: "Received HTTP GET /api/resource",
    };
  }

  if (cid === "http-request") {
    return {
      ctx: {
        payload: { statusCode: 200, body: { result: "ok", data: ctx.payload } },
        variables: ctx.variables,
      },
      status: "success",
      message: "HTTP 200 from external API",
    };
  }

  if (cid === "transform-message") {
    const transformed = node.dataweave
      ? { transformed: true, source: "DataWeave", original: ctx.payload }
      : (() => {
        const p = ctx.payload as Record<string, unknown>;
        const name = typeof p?.name === "string" ? p.name : "World";
        return { greeting: `Hello, ${name}!`, ...p };
      })();
    return {
      ctx: { payload: transformed, variables: ctx.variables },
      status: "success",
      message: node.dataweave ? `Transform: ${node.dataweave.slice(0, 50)}` : "Payload transformed",
    };
  }

  if (cid === "database") {
    const op = node.operation?.toLowerCase() ?? "select";
    if (op === "select") {
      return {
        ctx: { payload: [{ id: 1, name: "John" }, { id: 2, name: "Jane" }], variables: ctx.variables },
        status: "success",
        message: "SELECT returned 2 rows",
      };
    }
    return {
      ctx: { payload: { affectedRows: 1 }, variables: ctx.variables },
      status: "success",
      message: `${node.operation ?? "Query"} completed: 1 row affected`,
    };
  }

  if (cid === "set-variable") {
    const varName = node.config?.name ?? "myVar";
    const varValue = node.config?.value ?? JSON.stringify(ctx.payload);
    return {
      ctx: { payload: ctx.payload, variables: { ...ctx.variables, [varName]: varValue } },
      status: "success",
      message: `Set variable '${varName}'`,
    };
  }

  if (cid === "logger") {
    const summary = JSON.stringify(ctx.payload).slice(0, 60);
    return {
      ctx,
      status: "success",
      message: `Logged: ${summary}${JSON.stringify(ctx.payload).length > 60 ? "…" : ""}`,
    };
  }

  if (cid === "choice") {
    return {
      ctx,
      status: "success",
      message: "Evaluated condition → taking 'When' route",
    };
  }

  if (cid === "scatter-gather") {
    return {
      ctx: { payload: { route1: ctx.payload, route2: { processed: true } }, variables: ctx.variables },
      status: "success",
      message: "Scatter-Gather: 2 routes completed",
    };
  }

  if (cid === "vm") {
    return {
      ctx: { payload: ctx.payload, variables: {} },
      status: "success",
      message: "Published to VM queue (variables reset)",
    };
  }

  if (cid === "salesforce") {
    return {
      ctx: {
        payload: [{ Id: "001xx000003ABCD", Name: "Acme Corp", Type: "Customer" }],
        variables: ctx.variables,
      },
      status: "success",
      message: `Salesforce ${node.operation ?? "Query"}: 1 record`,
    };
  }

  if (cid === "scheduler") {
    return {
      ctx: { payload: { scheduledAt: new Date().toISOString() }, variables: ctx.variables },
      status: "success",
      message: "Scheduler triggered",
    };
  }

  if (cid === "try") {
    return { ctx, status: "success", message: "Try scope: executing inner flow" };
  }

  if (cid === "raise-error") {
    return { ctx, status: "error", message: "MULE:CUSTOM error raised" };
  }

  // Default: pass-through
  return {
    ctx: { payload: { ...(ctx.payload as Record<string, unknown>), [`${cid}_processed`]: true }, variables: ctx.variables },
    status: "success",
    message: `${node.label} processed`,
  };
}

export function buildTrace(
  nodes: readonly FlowNode[],
  errorHandler: ErrorHandlerState | null,
): SimulationStep[] {
  const trace: SimulationStep[] = [];
  let ctx: SimContext = { payload: {}, variables: {} };

  for (const node of nodes) {
    const result = simulateNode(node, ctx);
    trace.push({
      nodeId: node.id,
      zone: "main",
      payload: result.ctx.payload,
      variables: result.ctx.variables,
      status: result.status,
      message: result.message,
    });

    if (result.status === "error") {
      if (errorHandler && errorHandler.nodes.length > 0) {
        for (const ehNode of errorHandler.nodes) {
          const ehResult = simulateNode(ehNode, result.ctx);
          trace.push({
            nodeId: ehNode.id,
            zone: "error-handler",
            payload: ehResult.ctx.payload,
            variables: ehResult.ctx.variables,
            status: ehResult.status,
            message: ehResult.message,
          });
          ctx = ehResult.ctx;
        }
        if (errorHandler.type === "on-error-propagate") {
          return trace;
        }
        continue;
      }
      return trace;
    }
    ctx = result.ctx;
  }

  return trace;
}
