const express = require("express");
const { assistantName } = require("../config/env");
const piperService = require("../services/voice/piper.service");
const ollamaClient = require("../services/ai/ollama.client");

const router = express.Router();

router.get("/health", (req, res) => {
  res.json({ status: "ok" });
});

router.get("/status", async (req, res) => {
  const piper = piperService.getStatus();
  const ollama = await ollamaClient.getStatus();

  res.json({
    online: true,
    assistant: assistantName,
    services: {
      database: "ok",
      tts: piper.available ? "piper" : "browser-fallback",
      ai: ollama.available ? "ollama" : "regex-fallback",
      stt: "browser",
      whatsapp: "pending",
      calendar: "pending",
      weather: "pending",
      news: "pending",
    },
    engines: {
      tts: piper,
      ai: ollama,
    },
  });
});

module.exports = router;
