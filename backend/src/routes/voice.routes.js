const express = require("express");
const { routeIntent } = require("../services/voice/intent-router");
const { emitVoiceStatus } = require("../websocket/events");
const piperService = require("../services/voice/piper.service");
const ollamaClient = require("../services/ai/ollama.client");

const router = express.Router();

router.post("/command", async (req, res) => {
  const { transcript, sessionId } = req.body;

  if (!transcript || !transcript.trim()) {
    return res.status(400).json({ error: "Transcrição é obrigatória." });
  }

  emitVoiceStatus("processing");

  try {
    const result = await routeIntent(transcript);

    res.json({
      sessionId: sessionId || null,
      ...result,
    });
  } catch (error) {
    console.error("Erro no comando de voz:", error);
    res.status(500).json({ error: "Falha ao processar comando." });
  }
});

router.post("/speak", async (req, res) => {
  const { text } = req.body;

  if (!text || !text.trim()) {
    return res.status(400).json({ error: "Texto é obrigatório." });
  }

  try {
    if (!piperService.isAvailable()) {
      return res.status(503).json({
        error: "Piper indisponível.",
        fallback: "browser",
      });
    }

    const audio = await piperService.synthesize(text);

    res.set({
      "Content-Type": "audio/wav",
      "Cache-Control": "no-store",
    });

    res.send(audio);
  } catch (error) {
    console.error("Erro no Piper TTS:", error.message);
    res.status(503).json({
      error: "Falha na síntese de voz.",
      fallback: "browser",
    });
  }
});

router.get("/engines", async (req, res) => {
  const [piper, ollama] = await Promise.all([
    Promise.resolve(piperService.getStatus()),
    ollamaClient.getStatus(),
  ]);

  res.json({
    tts: piper,
    ai: ollama,
    stt: {
      available: false,
      engine: "browser",
      message: "Web Speech API (Vosk na próxima fase)",
    },
  });
});

router.get("/status", (req, res) => {
  res.json({ state: "ready" });
});

module.exports = router;
