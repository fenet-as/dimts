const express = require("express");
const rateLimit = require("express-rate-limit");
const { chatSupport } = require("../controllers/aiController");

const router = express.Router();

const aiLimiter = rateLimit({
  windowMs: 5 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: { code: "RATE_LIMITED", message: "Too many messages. Please pause briefly." } },
});

router.post("/chat", aiLimiter, chatSupport);

module.exports = router;
