import assert from "node:assert/strict";
import test from "node:test";
import { normalizeEnquiry } from "../src/lib/enquiryValidation.js";

test("normalizeEnquiry trims and normalizes valid enquiry fields", () => {
  assert.deepEqual(normalizeEnquiry({
    name: "  Alex Doe ",
    email: "  ALEX@example.test ",
    message: "  I would like course information. ",
    courseId: "",
  }), {
    name: "Alex Doe",
    email: "alex@example.test",
    message: "I would like course information.",
    courseId: null,
  });
});

test("normalizeEnquiry rejects invalid contact details, oversized messages and course IDs", () => {
  const valid = { name: "Alex Doe", email: "alex@example.test", message: "Please send course information." };
  for (const input of [
    { ...valid, email: "not-an-email" },
    { ...valid, name: "A" },
    { ...valid, message: "short" },
    { ...valid, message: "x".repeat(1201) },
    { ...valid, courseId: "not-a-uuid" },
  ]) {
    assert.throws(() => normalizeEnquiry(input), Error);
  }
});
