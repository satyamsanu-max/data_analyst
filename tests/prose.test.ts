import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { Prose } from "@/components/deep-dive/prose";

const html = (text: string) => renderToStaticMarkup(createElement(Prose, null, text));

describe("Prose code blocks", () => {
  it("keeps the line breaks of a worked calculation", () => {
    const out = html("Before\n```\nPeak: 30 x 4 = 120\nTotal = 200\n```\nAfter");
    expect(out).toContain("Peak: 30 x 4 = 120\nTotal = 200</pre>");
    expect(out).not.toContain("```");
    expect(out).toMatch(/<p>Before<\/p>.*<pre.*<p>After<\/p>/s);
  });

  it("leaves lists, pipes and stars inside a block alone", () => {
    const out = html("```sql\n- not a list\n| not | a table |\n**not bold**\n```");
    expect(out).toContain("- not a list\n| not | a table |\n**not bold**</pre>");
  });

  it("shows an unclosed block rather than losing or looping on it", () => {
    expect(html("```\nleft open")).toContain("left open</pre>");
  });
});
