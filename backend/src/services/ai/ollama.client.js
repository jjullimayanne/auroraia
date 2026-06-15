const { ollamaUrl, ollamaModel } = require("../../config/env");

const INTENTS = [
  "time.now",
  "search.google",
  "search.youtube",
  "tasks.add",
  "tasks.list",
  "tasks.complete",
  "tasks.remove",
  "chat",
  "unknown",
];

const SYSTEM_PROMPT = `Você é Aurora, assistente pessoal em português do Brasil.
Analise o comando do usuário e responda APENAS com JSON válido, sem markdown:
{
  "intent": "time.now|search.google|search.youtube|tasks.add|tasks.list|tasks.complete|tasks.remove|chat|unknown",
  "params": {},
  "speech": "resposta curta e natural em português do Brasil"
}

Regras:
- intent "tasks.add": params.text = texto da tarefa
- intent "tasks.complete": params.position = número da atividade
- intent "tasks.remove": params.position = número da atividade
- intent "search.google" ou "search.youtube": params.query = termo de busca
- intent "chat": conversa geral quando não for comando de sistema
- intent "unknown": quando não entender
- speech deve ser curta (máximo 2 frases)`;

async function isAvailable() {
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 2000);

    const response = await fetch(`${ollamaUrl}/api/tags`, {
      signal: controller.signal,
    });

    clearTimeout(timeout);
    return response.ok;
  } catch {
    return false;
  }
}

async function getStatus() {
  const online = await isAvailable();

  if (!online) {
    return {
      available: false,
      engine: "ollama",
      model: ollamaModel,
      message: "Ollama offline. Comandos usam regex como fallback.",
    };
  }

  return {
    available: true,
    engine: "ollama",
    model: ollamaModel,
    url: ollamaUrl,
  };
}

function extractJson(text) {
  const trimmed = text.trim();
  const start = trimmed.indexOf("{");
  const end = trimmed.lastIndexOf("}");

  if (start === -1 || end === -1) {
    return null;
  }

  try {
    return JSON.parse(trimmed.slice(start, end + 1));
  } catch {
    return null;
  }
}

async function parseCommand(transcript) {
  const available = await isAvailable();

  if (!available) {
    return null;
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 30000);

  try {
    const response = await fetch(`${ollamaUrl}/api/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal: controller.signal,
      body: JSON.stringify({
        model: ollamaModel,
        stream: false,
        format: "json",
        options: {
          temperature: 0.1,
          num_predict: 220,
        },
        messages: [
          { role: "system", content: SYSTEM_PROMPT },
          { role: "user", content: transcript },
        ],
      }),
    });

    clearTimeout(timeout);

    if (!response.ok) {
      return null;
    }

    const data = await response.json();
    const content = data?.message?.content;

    if (!content) {
      return null;
    }

    const parsed = extractJson(content);

    if (!parsed || !INTENTS.includes(parsed.intent)) {
      return null;
    }

    return {
      intent: parsed.intent,
      params: parsed.params || {},
      speech: parsed.speech || "Certo.",
      source: "ollama",
    };
  } catch {
    clearTimeout(timeout);
    return null;
  }
}

module.exports = {
  parseCommand,
  getStatus,
  isAvailable,
};
