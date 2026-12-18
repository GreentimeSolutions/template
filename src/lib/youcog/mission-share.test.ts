import { test } from "node:test";
import assert from "node:assert/strict";
import { briefToPlainText, buildMissionShareText, buildMissionShareTextForX, xLength } from "./mission-share.ts";

const brief = `## Summary

**YOUCOG** is a community token on Base.[[1]](https://example.com/a) See [the docs](https://youcognito.com/docs) for more.

- Holders can run Deep Missions
- Reports are research, not advice

${"Long sentence about research findings. ".repeat(40)}`;

test("plain text strips markdown", () => {
  const p = briefToPlainText(brief);
  assert.ok(!p.includes("[["));
  assert.ok(!p.includes("**"));
  assert.ok(!p.includes("http"));
  assert.ok(p.includes("See the docs for more."));
  assert.ok(p.startsWith("Summary"));
});

test("share text has mission and footer", () => {
  const s = buildMissionShareText("mission", "What is YOUCOG?", brief);
  assert.ok(s.startsWith("My Youcognito mission: What is YOUCOG?"));
  assert.ok(s.endsWith("Private AI research with Youcog 👻"));
  const d = buildMissionShareText("deep", "Deep dive YOUCOG", brief);
  assert.ok(d.startsWith("My Youcognito Deep Mission: Deep dive YOUCOG"));
});

test("X text fits 280 with link", () => {
  for (const m of ["x", "A very long mission ".repeat(30)]) {
    const x = buildMissionShareTextForX("deep", m, brief);
    assert.ok(xLength(x, true) <= 280, String(xLength(x, true)));
  }
});
