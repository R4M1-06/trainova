import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      required: [true, "Username is required."],
      trim: true,
      lowercase: true,
      minlength: [3, "Username must be at least 3 characters."],
      maxlength: [30, "Username must be at most 30 characters."],
      // letters (any language), digits, dot, dash and underscore; no "@" so it never looks like an email
      match: [/^[\p{L}\p{N}._-]+$/u, "Username may only contain letters, numbers, dots, dashes and underscores."],
      unique: true,
    },
    email: {
      type: String,
      required: [true, "Email is required."],
      trim: true,
      lowercase: true,
      maxlength: [254, "Email is too long."],
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "Enter a valid email address."],
      unique: true,
    },
    // bcrypt hash of the password. The plain password is never stored.
    // select: false means queries leave it out unless they explicitly ask for "+passwordHash".
    passwordHash: { type: String, required: true, select: false },
    emailVerified: { type: Boolean, default: false },
    emailVerificationTokenHash: { type: String, select: false },
    emailVerificationExpiresAt: { type: Date, select: false },
    passwordResetTokenHash: { type: String, select: false },
    passwordResetExpiresAt: { type: Date, select: false },
    sessionVersion: { type: Number, default: 0 },
    starterWorkoutsVersion: { type: Number, default: 0, select: false },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      versionKey: false,
      // Whatever happens, the hash is never sent to the client.
      transform(doc, ret) {
        delete ret._id;
        delete ret.passwordHash;
        delete ret.emailVerificationTokenHash;
        delete ret.emailVerificationExpiresAt;
        delete ret.passwordResetTokenHash;
        delete ret.passwordResetExpiresAt;
        delete ret.sessionVersion;
        delete ret.starterWorkoutsVersion;
        return ret;
      },
    },
  }
);

export default mongoose.model("User", userSchema);
