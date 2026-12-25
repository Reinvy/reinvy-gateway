const jwt = require("jsonwebtoken");
const config = require("../config");
module.exports = function (req, res, next) {
  try {
    const token = req.get("Authorization")?.match(/^Bearer (\S+)$/)?.[1];
    const { sub, kid } = jwt.verify(token, config.JWT_SECRET, {
      algorithms: ["HS256"],
      issuer: "reinvy-gateway",
      audience: "reinvy-api",
    });
    if (!config.activeKeys.has(kid) || config.activeKeys.get(kid) !== sub)
      throw Error();
    req.user = { user_id: sub, source: "api" };
  } catch {
    return res
      .status(401)
      .json({
        success: false,
        error: { code: "UNAUTHORIZED", message: "Token expired or invalid" },
      });
  }
  res.set("Cache-Control", "no-store");
  next();
};
