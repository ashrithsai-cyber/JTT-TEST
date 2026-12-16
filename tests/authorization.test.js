import assert from "node:assert/strict";
import test from "node:test";
import { isAdminUser } from "../src/auth/authorization.js";

test("only the protected app_metadata admin claim grants dashboard access", () => {
  assert.equal(isAdminUser({ app_metadata: { role: "admin" } }), true);
  assert.equal(isAdminUser({ user_metadata: { role: "admin" } }), false);
  assert.equal(isAdminUser({ app_metadata: { role: "member" } }), false);
  assert.equal(isAdminUser(null), false);
});
