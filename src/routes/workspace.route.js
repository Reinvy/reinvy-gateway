const router = require("express").Router();
const auth = require("../middlewares/auth.middleware");
const client = require("../reinvyClient");
router.post("/", auth, async (req, res, next) => {
  try {
    const data = await client.workspace({
      ...req.body,
      ...req.user,
      room: "dm",
      moderator: false,
    });
    res.json({ success: true, data });
  } catch (e) {
    next(e);
  }
});
module.exports = router;
