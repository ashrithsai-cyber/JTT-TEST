import assert from "node:assert/strict";
import test from "node:test";
import { normalizeLearningPoints } from "../src/lib/courseFormValues.js";

test("course editor normalizes newline topics and existing database arrays", () => {
  assert.deepEqual(normalizeLearningPoints("  Market structure\r\n\nRisk planning  "), [
    "Market structure",
    "Risk planning",
  ]);
  assert.deepEqual(normalizeLearningPoints([" Market structure ", null, "Risk planning"]), [
    "Market structure",
    "Risk planning",
  ]);
});
