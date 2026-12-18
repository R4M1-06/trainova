import { createHash } from "node:crypto";
import mongoose from "mongoose";

const COLLECTION = "rateLimitCounters";

export class MongoRateLimitStore {
  constructor(prefix) {
    this.prefix = prefix;
  }

  storageKey(key) {
    const digest = createHash("sha256").update(String(key)).digest("hex");
    return `${this.prefix}:${digest}`;
  }

  async init(options) {
    this.windowMs = options.windowMs;
  }

  get collection() {
    if (!mongoose.connection.db) {
      throw new Error("MongoDB must be connected before applying rate limits.");
    }
    return mongoose.connection.db.collection(COLLECTION);
  }

  async increment(key) {
    const now = new Date();
    const resetTime = new Date(now.getTime() + this.windowMs);
    const document = await this.collection.findOneAndUpdate(
      { _id: this.storageKey(key) },
      [
        {
          $set: {
            hits: {
              $cond: [
                { $gt: ["$expiresAt", now] },
                { $add: [{ $ifNull: ["$hits", 0] }, 1] },
                1,
              ],
            },
            expiresAt: {
              $cond: [{ $gt: ["$expiresAt", now] }, "$expiresAt", resetTime],
            },
          },
        },
      ],
      { upsert: true, returnDocument: "after" }
    );
    return { totalHits: document.hits, resetTime: document.expiresAt };
  }

  async decrement(key) {
    await this.collection.updateOne(
      { _id: this.storageKey(key), hits: { $gt: 0 } },
      { $inc: { hits: -1 } }
    );
  }

  async resetKey(key) {
    await this.collection.deleteOne({ _id: this.storageKey(key) });
  }
}
