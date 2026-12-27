import { describe, expect, it } from "vitest";
import { renderMarkdown } from "@/lib/markdown";

describe("renderMarkdown — code is rendered verbatim", () => {
  const block = renderMarkdown("Intro\n\n```dw\n%dw 2.0\n---\n\npayload map $ * 2 * 3\n# comment\n```\n\nAfter");

  it("keeps asterisks inside a fenced block", () => {
    expect(block).toContain("payload map $ * 2 * 3");
    expect(block).not.toContain("<em>");
  });

  it("does not turn a # line inside a block into a heading", () => {
    expect(block).not.toContain("<h1");
    expect(block).toContain("# comment");
  });

  it("keeps a blank line inside the block and never nests <pre> in <p>", () => {
    expect(block).toMatch(/<pre[^>]*><code>%dw 2\.0\n---\n\npayload/);
    expect(block).not.toMatch(/<p[^>]*><pre/);
  });

  it("keeps asterisks inside inline code", () => {
    expect(renderMarkdown("Use `a * b * c` here")).toContain(">a * b * c</code>");
  });

  it("still escapes HTML inside code", () => {
    expect(renderMarkdown("```\n<script>x</script>\n```")).toContain("&lt;script&gt;");
  });

  it("strips NUL so placeholders cannot be forged", () => {
    expect(renderMarkdown("\u00000\u0000")).not.toContain("\u0000");
  });
});
