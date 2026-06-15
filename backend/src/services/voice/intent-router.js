const timeHandler = require("./handlers/time.handler");
const searchHandler = require("./handlers/search.handler");
const tasksHandler = require("./handlers/tasks.handler");
const ollamaClient = require("../ai/ollama.client");

const routes = [
  { pattern: /horas?\b|que horas/, handler: timeHandler, intent: "time.now" },
  {
    pattern: /pesquisar\s+google/,
    handler: searchHandler.google,
    intent: "search.google",
  },
  {
    pattern: /pesquisar\s+youtube/,
    handler: searchHandler.youtube,
    intent: "search.youtube",
  },
  { pattern: /adicionar tarefa/, handler: tasksHandler.add, intent: "tasks.add" },
  { pattern: /listar tarefas/, handler: tasksHandler.list, intent: "tasks.list" },
  {
    pattern: /atividade\s+(\d+)\s+conclu[ií]da/,
    handler: tasksHandler.complete,
    intent: "tasks.complete",
  },
  {
    pattern: /remover atividade\s+(\d+)/,
    handler: tasksHandler.remove,
    intent: "tasks.remove",
  },
];

function normalize(text) {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();
}

function buildTextFromOllama(text, intent, params) {
  if (intent === "tasks.add" && params.text) {
    return `aurora adicionar tarefa ${params.text}`;
  }

  if (intent === "tasks.complete" && params.position) {
    return `aurora atividade ${params.position} concluida`;
  }

  if (intent === "tasks.remove" && params.position) {
    return `aurora remover atividade ${params.position}`;
  }

  if (intent === "search.google" && params.query) {
    return `aurora pesquisar google ${params.query}`;
  }

  if (intent === "search.youtube" && params.query) {
    return `aurora pesquisar youtube ${params.query}`;
  }

  return text;
}

async function executeIntent(intent, text, match = null) {
  const route = routes.find((item) => item.intent === intent);

  if (!route) {
    return null;
  }

  return route.handler(text, match);
}

async function routeIntent(transcript) {
  const text = normalize(transcript);

  if (!text.includes("aurora")) {
    return {
      intent: "ignored",
      speech: null,
      actions: [],
      source: "local",
    };
  }

  for (const route of routes) {
    const match = text.match(route.pattern);

    if (match) {
      const result = await route.handler(text, match);
      return { ...result, source: "regex" };
    }
  }

  const ollama = await ollamaClient.parseCommand(transcript);

  if (!ollama) {
    return {
      intent: "unknown",
      speech: "Comando não reconhecido. Verifique se o Ollama está rodando.",
      actions: [],
      source: "fallback",
    };
  }

  if (ollama.intent === "chat" || ollama.intent === "unknown") {
    return {
      intent: ollama.intent,
      speech: ollama.speech,
      actions: [],
      source: "ollama",
    };
  }

  const rebuiltText = buildTextFromOllama(text, ollama.intent, ollama.params);
  const match =
    ollama.intent === "tasks.complete" || ollama.intent === "tasks.remove"
      ? [null, String(ollama.params.position)]
      : null;

  const handlerResult = await executeIntent(ollama.intent, rebuiltText, match);

  if (handlerResult) {
    return { ...handlerResult, source: "ollama" };
  }

  return {
    intent: ollama.intent,
    speech: ollama.speech,
    actions: [],
    source: "ollama",
  };
}

module.exports = { routeIntent };
