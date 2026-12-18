import bcrypt from "bcryptjs";

// bcrypt adds a random salt to every hash; 12 rounds take a few hundred milliseconds,
// which makes guessing passwords from a leaked hash slow.
const ROUNDS = 12;
const COMMON_PASSWORDS = new Set([
  "123456789012", "1234567890", "qwertyuiop12", "password123", "password1234",
  "password12345", "admin123456", "letmein12345", "welcome1234", "iloveyou123",
  "trainova123", "qwerty123456", "abc123456789", "111111111111", "000000000000",
]);

// Compared against when the user does not exist, so a wrong username takes as long to reject
// as a wrong password (the response time does not reveal which accounts exist).
const DUMMY_HASH = bcrypt.hashSync("trainova-dummy-password", ROUNDS);

export const MIN_PASSWORD_LENGTH = 12;

// Returns an error message, or null when the password is acceptable.
export function checkPassword(password) {
  if (typeof password !== "string" || password.length < MIN_PASSWORD_LENGTH) {
    return `Password must be at least ${MIN_PASSWORD_LENGTH} characters.`;
  }
  const normalized = password.toLowerCase().replace(/[^a-z0-9]/g, "");
  if (
    COMMON_PASSWORDS.has(normalized) ||
    /^(password|qwerty|letmein|welcome|admin|iloveyou|trainova)/.test(normalized) ||
    /^(0123456789|1234567890|abcdefghij)/.test(normalized)
  ) {
    return "Choose a less common password.";
  }
  // bcrypt only uses the first 72 bytes of a password.
  if (Buffer.byteLength(password, "utf8") > 72) return "Password is too long.";
  return null;
}

export function hashPassword(password) {
  return bcrypt.hash(password, ROUNDS);
}

export async function verifyPassword(password, hash) {
  const matches = await bcrypt.compare(password, hash || DUMMY_HASH);
  return Boolean(hash) && matches;
}
