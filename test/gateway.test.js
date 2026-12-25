const test = require("node:test"),
  assert = require("node:assert/strict");
const { once } = require("node:events");
Object.assign(process.env, {
  JWT_SECRET: "integration-only-secret",
  API_KEYS: "alice:local-key,bob:other",
  REINVY_SERVICE_KEY: process.env.REINVY_SERVICE_KEY || "local-gateway",
});
const app = require("../src/app");
test("token bound to configured account, never request body", async (t) => {
  const server = app.listen(0, "127.0.0.1");
  await once(server, "listening");
  t.after(() => server.close());
  const base = "http://127.0.0.1:" + server.address().port;
  const call = (path, body, token) =>
    fetch(base + path, {
      method: body ? "POST" : "GET",
      headers: {
        "Content-Type": "application/json",
        Authorization: "Bearer " + token,
      },
      body: body && JSON.stringify(body),
    });
  assert.equal((await call("/v1/auth/token", { user_id: "x" })).status, 401);
  assert.equal(
    (await call("/v1/auth/token", { api_key: "local-key", source: "telegram" }))
      .status,
    401,
  );
  assert.equal((await call("/v1/usage")).status, 401);
  const { data } = await (
    await call("/api/v1/auth/token", { api_key: "local-key" })
  ).json();
  assert.equal(data.user_id, "alice");
  if (!process.env.RUN_INTEGRATION) return;
  const { token } = data;
  const session = "e2e" + Date.now();
  const result = await (
    await call(
      "/v1/chat",
      { user_id: "bob", source: "telegram", session, message: "hello" },
      token,
    )
  ).json();
  assert.equal(result.data?.reply, "hello", JSON.stringify(result));
  const stream = await (
    await call("/v1/chat/stream", { session, message: "again" }, token)
  ).text();
  assert.match(stream, /event: delta/);
  assert.match(stream, /hello \| again/);
  const usage = await (await call("/v1/usage", null, token)).json();
  assert.equal(usage.data.user_id, "alice");
  const hist = await (
    await call("/v1/memory?session=" + session, null, token)
  ).json();
  assert.equal(hist.data.total_messages, 4);
  assert.equal((await call("/dashboard/")).status, 200);
});
