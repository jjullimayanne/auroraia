const path = require("path");

require("dotenv").config({
  path: path.join(__dirname, "../../.env"),
});

const modelsDir = path.join(__dirname, "../../models/piper");
const piperRuntimeDir = path.join(modelsDir, "piper");

module.exports = {
  port: Number(process.env.PORT) || 3000,
  assistantName: process.env.ASSISTANT_NAME || "Aurora",
  corsOrigin: process.env.CORS_ORIGIN || "http://localhost:8080",
  dbPath:
    process.env.DB_PATH ||
    path.join(__dirname, "../../data/aurora.db"),

  piperBin: process.env.PIPER_BIN || path.join(piperRuntimeDir, "piper"),
  piperRuntimeDir,
  piperModel:
    process.env.PIPER_MODEL ||
    path.join(modelsDir, "pt_BR-faber-medium.onnx"),
  piperConfig:
    process.env.PIPER_CONFIG ||
    path.join(modelsDir, "pt_BR-faber-medium.onnx.json"),
  piperPython:
    process.env.PIPER_PYTHON ||
    path.join(__dirname, "../../.venv-piper/bin/python"),
  piperScript:
    process.env.PIPER_SCRIPT ||
    path.join(__dirname, "../../scripts/piper-speak.py"),

  ollamaUrl: process.env.OLLAMA_URL || "http://localhost:11434",
  ollamaModel: process.env.OLLAMA_MODEL || "llama3.2:1b",
};
