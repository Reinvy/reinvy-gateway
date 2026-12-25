const express = require("express");
const { randomUUID } = require("node:crypto");
const { ReinvyError } = require("@reinvy/sdk");
const { publicRateLimit } = require("./middlewares/rateLimit.middleware");
const client = require("./reinvyClient");
const app = express();
app.disable("x-powered-by");
app.use((req, res, next) => {
  res.set({
    "X-Request-Id": randomUUID(),
    "X-Content-Type-Options": "nosniff",
    "Content-Security-Policy":
      "default-src 'self'; frame-ancestors 'none'; base-uri 'none'",
  });
  next();
});
app.use(
  "/dashboard",
  express.static(require("path").join(__dirname, "dashboard")),
);
const api = express.Router();
api.use(publicRateLimit, express.json({ limit: "4mb" }));
api.get("/health", async (req, res) => {
  try {
    await client.health();
    res.json({ success: true, gateway: "ok", core: "ok" });
  } catch {
    res
      .status(503)
      .json({ success: false, gateway: "ok", core: "unavailable" });
  }
});
for (const name of ["auth", "chat", "config", "memory", "usage", "workspace"])
  api.use("/" + name, require("./routes/" + name + ".route"));
app.use(["/api/v1", "/v1"], api);
app.use((req, res) =>
  res
    .status(404)
    .json({
      success: false,
      error: { code: "NOT_FOUND", message: "Unknown endpoint" },
    }),
);
app.use((err, req, res, next) => {
  if (err instanceof ReinvyError)
    return res
      .status(err.status)
      .json({
        success: false,
        error: { code: err.code, message: err.message },
      });
  const status = [400, 413].includes(err.status) ? err.status : 500;
  res
    .status(status)
    .json({
      success: false,
      error: {
        code: status === 500 ? "INTERNAL_ERROR" : "INVALID_BODY",
        message: "Request failed",
      },
    });
});
module.exports = app;
