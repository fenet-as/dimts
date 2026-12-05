const { SYSTEM_PROMPT } = require("./systemPrompt");
const { CRISIS_KEYWORDS, TOPICS, FALLBACK } = require("./knowledgeBase");

function hasUrgentDanger(text) {
  const lower = text.toLowerCase();
  return CRISIS_KEYWORDS.some((kw) => lower.includes(kw));
}

function buildEmergencyPrefix(lang) {
  if (lang === "am") {
    return [
      "⚠️ **አሁን አደጋ ላይ ከሆኑ ወይም ፈጣን እርዳታ ከፈለጉ፡**",
      "ከቻሉ ወደ ደህንነቱ የተጠበቀ ቦታ ይሂዱ እና ወዲያውኑ ይደውሉ፡ **ፖሊስ 991** · **ብሔራዊ የእርዳታ መስመር 7711** · **EWLA +251 11 550 8394**።",
      "",
    ].join("\n");
  }
  return [
    "⚠️ **If you are in immediate danger right now:**",
    "Go to a safe place if you can and call right away: **Police 991** · **National Helpline 7711** · **EWLA Legal Aid +251 11 550 8394**.",
    "",
  ].join("\n");
}

function selectTopic(text) {
  const lower = text.toLowerCase();
  let best = null;
  let bestScore = 0;

  for (const topic of TOPICS) {
    let score = 0;
    for (const kw of topic.keywords) {
      if (lower.includes(kw)) score += 1;
    }
    if (score > bestScore) {
      bestScore = score;
      best = topic;
    }
  }
  return bestScore > 0 ? best : null;
}

async function callOptionalLlm({ message, history, lang }) {
  const geminiKey = process.env.GEMINI_API_KEY;
  const openAiKey = process.env.OPENAI_API_KEY;
  if (!geminiKey && !openAiKey) return null;

  const langHint = lang === "am" ? "Respond in Amharic (አማርኛ)." : "Respond in English.";
  const safeHistory = (Array.isArray(history) ? history : [])
    .slice(-6)
    .filter((m) => m && typeof m.content === "string" && (m.role === "user" || m.role === "assistant"));

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 12000);

  try {
    if (geminiKey) {
      const model = process.env.GEMINI_MODEL || "gemini-2.5-flash";
      const contents = [
        ...safeHistory.map((m) => ({
          role: m.role === "assistant" ? "model" : "user",
          parts: [{ text: m.content.slice(0, 1200) }],
        })),
        { role: "user", parts: [{ text: message }] },
      ];

      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(geminiKey)}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          signal: controller.signal,
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: `${SYSTEM_PROMPT}\n\n${langHint}` }] },
            contents,
            generationConfig: { temperature: 0.4, maxOutputTokens: 500 },
          }),
        }
      );

      if (res.ok) {
        const data = await res.json();
        const text = data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
        if (text) return { reply: text, mode: "ai-model" };
      }
    }

    if (openAiKey) {
      const model = process.env.OPENAI_MODEL || "gpt-4o-mini";
      const res = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${openAiKey}`,
        },
        signal: controller.signal,
        body: JSON.stringify({
          model,
          temperature: 0.4,
          max_tokens: 500,
          messages: [
            { role: "system", content: `${SYSTEM_PROMPT}\n\n${langHint}` },
            ...safeHistory.map((m) => ({ role: m.role, content: m.content.slice(0, 1200) })),
            { role: "user", content: message },
          ],
        }),
      });

      if (res.ok) {
        const data = await res.json();
        const text = data?.choices?.[0]?.message?.content?.trim();
        if (text) return { reply: text, mode: "ai-model" };
      }
    }
  } catch {
    // Gracefully fall back to guided knowledge base on timeout or provider error
  } finally {
    clearTimeout(timer);
  }

  return null;
}

async function generateSupportResponse({ message, history = [], language = "en" }) {
  const cleanMsg = String(message || "").trim();
  const lang = language === "am" ? "am" : "en";
  const urgentDanger = hasUrgentDanger(cleanMsg);
  const matchedTopic = selectTopic(cleanMsg);

  const llmResult = await callOptionalLlm({ message: cleanMsg, history, lang });
  if (llmResult) {
    const reply =
      urgentDanger && !llmResult.reply.includes("991")
        ? `${buildEmergencyPrefix(lang)}${llmResult.reply}`
        : llmResult.reply;

    return {
      reply,
      urgentDanger,
      suggestedActions: urgentDanger
        ? ["emergency", "intake"]
        : matchedTopic?.actions || ["intake", "case"],
      mode: llmResult.mode,
    };
  }

  const baseBody = matchedTopic ? matchedTopic[lang] : FALLBACK[lang];
  const reply = urgentDanger ? `${buildEmergencyPrefix(lang)}${baseBody}` : baseBody;

  return {
    reply,
    urgentDanger,
    suggestedActions: urgentDanger
      ? ["emergency", "intake"]
      : matchedTopic?.actions || FALLBACK.actions,
    mode: "guided-knowledge",
  };
}

module.exports = { generateSupportResponse };
