import test from "node:test";
import assert from "node:assert/strict";
import { merge, key, match, evidence } from "./core.js";
import seed from "./seed.json" with { type: "json" };
test("100 distinct secure links", () =>
  assert.equal(merge([], seed).length, 100));
test("ignore duplicate applications", () =>
  assert.equal(
    key("https://example.org/job/apply?utm_medium=site"),
    key("https://example.org/job"),
  ));
test("unsafe links fail", () =>
  assert.throws(() => key("javascript:alert(1)")));
test("keyword overlap", () =>
  assert.equal(match("Python", { title: "Python SQL" }).score, 50));
test("grounded excerpts", () =>
  assert.deepEqual(
    evidence("Built reliable Python billing systems.\nWorked on sales.", {
      title: "Python",
    }),
    ["Built reliable Python billing systems."],
  ));
