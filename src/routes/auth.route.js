const router = require("express").Router();
const jwt = require("jsonwebtoken");
const { randomUUID } = require("node:crypto");
const { z } = require("zod");
const config = require("../config");
const { authRateLimit } = require("../middlewares/rateLimit.middleware");
const schema = z.object({ api_key: z.string().min(1).max(256) }).strict();
router.post("/token", authRateLimit, (req, res) => {
  const parsed = schema.safeParse(req.body);
  const account = parsed.success && config.accounts.get(parsed.data.api_key);
  if (!account)
    return res
      .status(401)
      .json({
        success: false,
        error: { code: "UNAUTHORIZED", message: "Invalid credentials" },
      });
  const token = jwt.sign(
    { sub: account.id, kid: account.keyId, jti: randomUUID() },
    config.JWT_SECRET,
    {
      algorithm: "HS256",
      expiresIn: config.JWT_EXPIRES_IN,
      issuer: "reinvy-gateway",
      audience: "reinvy-api",
    },
  );
  res
    .set("Cache-Control", "no-store")
    .json({
      success: true,
      data: {
        token,
        expires_in: config.JWT_EXPIRES_IN,
        user_id: account.id,
        source: "api",
      },
    });
});
module.exports = router;
