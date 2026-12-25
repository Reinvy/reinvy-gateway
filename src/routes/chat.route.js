const router = require("express").Router();
const auth = require("../middlewares/auth.middleware");
const client = require("../reinvyClient");
router.post(["/", "/stream"], auth, async (req, res, next) => {
  const controller = new AbortController();
  res.on("close", () => controller.abort());
  const input = {
    ...req.body,
    ...req.user,
    room: "dm",
    signal: controller.signal,
    idempotencyKey: req.get("Idempotency-Key"),
  };
  try {
    if (req.path !== "/stream")
      return res.json({ success: true, data: await client.chat(input) });
    for await (const { type, data } of client.stream(input)) {
      if (!res.headersSent)
        res.set({
          "Content-Type": "text/event-stream",
          "Cache-Control": "no-store",
          "X-Accel-Buffering": "no",
        });
      res.write("event: " + type + "\ndata: " + JSON.stringify(data) + "\n\n");
    }
    res.end();
  } catch (e) {
    if (res.headersSent)
      res.end('event: error\ndata: {"code":"STREAM_FAILED"}\n\n');
    else next(e);
  }
});
module.exports = router;
