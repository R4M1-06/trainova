// Loads the sample workouts into MongoDB, owned by a user called "demo".
// Usage (from the server folder):  npm run seed
// Running it again replaces the demo user's workouts; other users' data is never touched.
// The demo password is SEED_PASSWORD if set; otherwise a random one is generated and printed once.
import { randomBytes } from "node:crypto";
import mongoose from "mongoose";
import User from "../src/models/User.js";
import Workout from "../src/models/Workout.js";
import { checkPassword, hashPassword } from "../src/utils/password.js";
import { seedWorkouts } from "./seedWorkouts.js";

const uri = process.env.MONGODB_URI;
if (!uri) {
  console.error("Missing MONGODB_URI. Copy server/.env.example to server/.env and fill it in.");
  process.exit(1);
}

const givenPassword = process.env.SEED_PASSWORD;
if (givenPassword && checkPassword(givenPassword)) {
  console.error(`SEED_PASSWORD: ${checkPassword(givenPassword)}`);
  process.exit(1);
}

await mongoose.connect(uri);
await Promise.all([User.init(), Workout.init()]);

let demo = await User.findOne({ username: "demo" });
let password = null;
if (!demo || givenPassword) {
  password = givenPassword || randomBytes(9).toString("base64url");
  demo ??= new User({ username: "demo", email: "demo@example.com", emailVerified: true });
  demo.emailVerified = true;
  demo.passwordHash = await hashPassword(password);
}

demo.emailVerified = true;
await demo.save();
await Workout.deleteMany({ owner: demo._id });
await Workout.create(seedWorkouts.map((workout) => ({ ...workout, owner: demo._id })));

console.log(`Seeded ${seedWorkouts.length} workouts for user "demo" (demo@example.com).`);
console.log(password ? `Demo password: ${password}` : "The demo password was left unchanged.");
await mongoose.disconnect();
