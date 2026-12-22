import test from "node:test";
import assert from "node:assert/strict";
import { MongoRateLimitStore } from "../src/rateLimitStore.js";

test("rate-limit stores can initialize before the MongoDB connection", async () => {
  const store = new MongoRateLimitStore("test");
  await store.init({ windowMs: 60_000 });
  assert.equal(store.windowMs, 60_000);
});

test("rate-limit storage keys do not expose source identifiers", () => {
  const store = new MongoRateLimitStore("test");
  const key = store.storageKey("203.0.113.1");
  assert.match(key, /^test:[a-f0-9]{64}$/);
  assert.equal(key.includes("203.0.113.1"), false);
});
