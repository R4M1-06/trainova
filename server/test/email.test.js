import assert from "node:assert/strict";
import { createServer } from "node:http";
import { after, test } from "node:test";

let relayResponse = "success";
let receivedRequest;

const relay = createServer((req, res) => {
  let body = "";
  req.setEncoding("utf8");
  req.on("data", (chunk) => { body += chunk; });
  req.on("end", () => {
    receivedRequest = {
      method: req.method,
      contentType: req.headers["content-type"],
      body: JSON.parse(body),
    };
    const succeeded = relayResponse === "success";
    res.writeHead(succeeded ? 200 : 502, { "Content-Type": "application/json" });
    res.end(JSON.stringify(succeeded ? { ok: true } : { ok: false, error: "Relay rejected message." }));
  });
});

await new Promise((resolve, reject) => {
  relay.once("error", reject);
  relay.listen(0, "127.0.0.1", resolve);
});

process.env.MONGODB_URI = "mongodb://127.0.0.1/trainova-test";
process.env.SESSION_SECRET = "email-test-session-secret-123456";
process.env.EMAIL_RELAY_URL = `http://127.0.0.1:${relay.address().port}/send`;
process.env.EMAIL_RELAY_SECRET = "test-relay-secret";

const { emailIsConfigured, sendAccountEmail } = await import("../src/utils/email.js");

after(() => new Promise((resolve, reject) => {
  relay.close((error) => (error ? reject(error) : resolve()));
}));

test("verification email is posted to the configured relay", async () => {
  receivedRequest = undefined;
  relayResponse = "success";

  assert.equal(emailIsConfigured(), true);
  await sendAccountEmail("new-user@example.com", "Verify your Trainova email", "Verify your account.");

  assert.deepEqual(receivedRequest, {
    method: "POST",
    contentType: "application/json",
    body: {
      secret: "test-relay-secret",
      to: "new-user@example.com",
      subject: "Verify your Trainova email",
      text: "Verify your account.",
    },
  });
});

test("relay delivery failures reject instead of reporting success", async () => {
  relayResponse = "failure";

  await assert.rejects(
    sendAccountEmail("new-user@example.com", "Verify your Trainova email", "Verify your account."),
    (error) => error.status === 503 && error.code === "email_delivery_failed"
  );
});
