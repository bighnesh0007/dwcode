import { describe, expect, it } from "vitest";
import { toAppError } from "../../src/errors/toAppError.ts";

describe("toAppError", () => {
  it("maps Express's path-param URIError to 400, not 500", () => {
    // What Express throws for `/problems/%E0%A4%A`.
    const err = Object.assign(new URIError("Failed to decode param '%E0%A4%A'"), { status: 400 });
    const app = toAppError(err);
    expect(app.status).toBe(400);
    expect(app.message).toBe("Malformed URL.");
  });

  it("leaves an unrelated URIError (no 400 status) as an internal error", () => {
    expect(toAppError(new URIError("URI malformed")).status).toBe(500);
  });
});
