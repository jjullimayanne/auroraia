import { api } from "./api/client.js";
import { createSocket } from "./ws/socket.js";
import { createVoiceStateMachine } from "./voice/state-machine.js";
import { createSynthesis } from "./voice/synthesis.js";
import { createRecognition } from "./voice/recognition.js";
import { initLiveSlider } from "./tiles/live-slider.js";
import { initClock } from "./dashboard/clock.js";

const taskList = document.getElementById("taskList");
const auroraTile = document.getElementById("auroraTile");
const assistantStatus = document.getElementById("assistantStatus");
const connectionStatus = document.getElementById("connectionStatus");

const voiceState = createVoiceStateMachine({
  auroraTile,
  statusText: assistantStatus,
  statusLabel: document.getElementById("assistantStatusLabel"),
});

const synthesis = createSynthesis(voiceState, api.baseUrl);
const tickerText = document.getElementById("tickerText");

function renderTasks(tasks) {
  if (!taskList) return;

  taskList.innerHTML = "";

  if (!tasks.length) {
    const empty = document.createElement("li");
    empty.className = "task-empty";
    empty.textContent = "Nenhuma tarefa";
    taskList.appendChild(empty);
    return;
  }

  tasks.forEach((task) => {
    const item = document.createElement("li");
    item.className = `task-item ${task.status === "done" ? "done" : ""}`;

    const checkbox = document.createElement("span");
    checkbox.className = "task-checkbox";
    checkbox.textContent = task.status === "done" ? "☑" : "☐";

    const text = document.createElement("span");
    text.className = "task-text";
    text.textContent = `${task.position}. ${task.text}`;

    item.append(checkbox, text);
    taskList.appendChild(item);
  });
}

async function loadTasks() {
  const data = await api.getTasks();
  renderTasks(data.tasks);
}

function runActions(actions = []) {
  for (const action of actions) {
    if (action.type === "browser.open" && action.url) {
      window.open(action.url, "_blank");
    }

    if (action.type === "tasks.refresh" && action.data?.tasks) {
      renderTasks(action.data.tasks);
    }
  }
}

async function processCommand(transcript) {
  const normalized = transcript.toLowerCase();

  if (!normalized.includes("aurora")) {
    return;
  }

  voiceState.setProcessing();

  try {
    const result = await api.sendVoiceCommand(transcript);

    if (result.speech) {
      await synthesis.speak(result.speech);
    } else {
      voiceState.setListening();
    }

    if (tickerText && result.source) {
      const labels = {
        regex: "regex",
        ollama: "IA local",
        fallback: "fallback",
      };
      tickerText.textContent = `Último comando via ${labels[result.source] || result.source}`;
    }

    runActions(result.actions);
  } catch (error) {
    console.error("Erro ao processar comando:", error);
    await synthesis.speak("Não consegui processar o comando.");
    voiceState.setListening();
  }
}

function initVoice() {
  const recognition = createRecognition({
    voiceState,
    onTranscript: processCommand,
    onError: (error) => {
      if (error === "not-allowed") {
        assistantStatus.textContent = "Permita o microfone";
      }
    },
  });

  if (!recognition) {
    assistantStatus.textContent = "Voz não suportada";
    return null;
  }

  auroraTile?.addEventListener("click", async () => {
    await synthesis.speak("Aurora ativada");
    recognition.start();
  });

  return recognition;
}

function initWebSocket() {
  createSocket({
    onOpen() {
      if (connectionStatus) {
        connectionStatus.textContent = "Online";
        connectionStatus.dataset.state = "online";
      }
    },
    onClose() {
      if (connectionStatus) {
        connectionStatus.textContent = "Reconectando...";
        connectionStatus.dataset.state = "offline";
      }
    },
    onMessage({ type, payload }) {
      if (type === "voice.status" && payload?.state) {
        const map = {
          ready: voiceState.setReady,
          listening: voiceState.setListening,
          processing: voiceState.setProcessing,
          speaking: voiceState.setSpeaking,
        };

        map[payload.state]?.();
      }

      if (type === "tasks.updated" && payload?.tasks) {
        renderTasks(payload.tasks);
      }
    },
  });
}

async function bootstrap() {
  initClock();
  initLiveSlider();
  initWebSocket();
  initVoice();

  voiceState.setReady();

  try {
    const status = await api.getStatus();

    if (connectionStatus) {
      connectionStatus.textContent = status.online ? "Online" : "Offline";
      connectionStatus.dataset.state = status.online ? "online" : "offline";
    }

    await loadTasks();

    const engines = await api.getVoiceEngines().catch(() => null);

    if (engines && tickerText) {
      const tts = engines.tts?.available ? "Piper TTS" : "TTS do navegador";
      const ai = engines.ai?.available ? `Ollama (${engines.ai.model})` : "regex local";
      tickerText.textContent = `Voz: ${tts} · IA: ${ai}`;
    }
  } catch (error) {
    console.error("Falha ao conectar ao backend:", error);

    if (connectionStatus) {
      connectionStatus.textContent = "Backend offline";
      connectionStatus.dataset.state = "offline";
    }

    if (assistantStatus) {
      assistantStatus.textContent = "Backend offline";
    }
  }
}

bootstrap();
