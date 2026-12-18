import test from "node:test";
import assert from "node:assert/strict";
import { checkPassword, MIN_PASSWORD_LENGTH } from "../src/utils/password.js";

test("password policy requires twelve characters", () => {
  assert.equal(MIN_PASSWORD_LENGTH, 12);
  assert.match(checkPassword("short"), /at least 12/);
  assert.equal(checkPassword("correct-horse"), null);
});

test("password policy rejects common choices and bcrypt-overlong values", () => {
  assert.match(checkPassword("Password1234"), /less common/);
  assert.match(checkPassword("password-super-secret"), /less common/);
  assert.match(checkPassword("a".repeat(73)), /too long/);
});
