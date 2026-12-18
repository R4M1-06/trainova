import mongoose from "mongoose";
import { config } from "./config.js";
import { createApp } from "./app.js";
import User from "./models/User.js";
import Workout from "./models/Workout.js";

try {
  await mongoose.connect(config.mongoUri);
  await Promise.all([User.init(), Workout.init()]); // make sure the unique indexes exist
  console.log("Connected to MongoDB");
} catch (err) {
  console.error("Could not connect to MongoDB:", err.message);
  process.exit(1);
}

const server = createApp().listen(config.port, () => {
  console.log(`Trainova API listening on http://localhost:${config.port}`);
  console.log(`Allowed client origins: ${config.clientOrigins.join(", ")}`);
});

// Render sends SIGTERM before replacing the service during a deploy.
for (const signal of ["SIGTERM", "SIGINT"]) {
  process.on(signal, () => {
    server.close(async () => {
      await mongoose.disconnect();
      process.exit(0);
    });
  });
}
