const API_BASE = window.AURORA_CONFIG?.apiBase || "http://localhost:3000/api/v1";

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
    ...options,
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.error || `Erro HTTP ${response.status}`);
  }

  if (options.responseType === "blob") {
    return response.blob();
  }

  return response.json();
}

export const api = {
  baseUrl: API_BASE,

  getStatus() {
    return request("/status");
  },

  getVoiceEngines() {
    return request("/voice/engines");
  },

  getTasks() {
    return request("/tasks");
  },

  createTask(text) {
    return request("/tasks", {
      method: "POST",
      body: JSON.stringify({ text }),
    });
  },

  completeTask(id) {
    return request(`/tasks/${id}`, {
      method: "PATCH",
      body: JSON.stringify({ status: "done" }),
    });
  },

  deleteTask(id) {
    return request(`/tasks/${id}`, {
      method: "DELETE",
    });
  },

  sendVoiceCommand(transcript, sessionId = "kiosk-001") {
    return request("/voice/command", {
      method: "POST",
      body: JSON.stringify({ transcript, sessionId }),
    });
  },
};
