const { generateSupportResponse } = require("../../../ai/responder");

const MAX_MESSAGE_CHARS = 1500;

async function chatSupport(req, res, next) {
  const { message, history, language } = req.body || {};
  const cleanMessage = typeof message === "string" ? message.trim() : "";

  if (!cleanMessage) {
    return res.status(400).json({
      error: { code: "BAD_REQUEST", message: "Please enter a question to continue." },
    });
  }

  if (cleanMessage.length > MAX_MESSAGE_CHARS) {
    return res.status(400).json({
      error: { code: "BAD_REQUEST", message: "Message must be 1500 characters or fewer." },
    });
  }

  try {
    const result = await generateSupportResponse({
      message: cleanMessage,
      history: Array.isArray(history) ? history : [],
      language: language === "am" ? "am" : "en",
    });
    return res.status(200).json(result);
  } catch (err) {
    return next(err);
  }
}

module.exports = { chatSupport };
