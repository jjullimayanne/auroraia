const VOICE_STATES = ["ready", "listening", "processing", "speaking"];

let clients = new Set();

function attachWebSocket(server) {
  const { WebSocketServer } = require("ws");
  const wss = new WebSocketServer({ server, path: "/ws" });

  wss.on("connection", (socket) => {
    clients.add(socket);

    socket.on("close", () => {
      clients.delete(socket);
    });

    socket.send(
      JSON.stringify({
        type: "system.connected",
        payload: { message: "Conectado à Aurora" },
      })
    );
  });

  return wss;
}

function broadcast(type, payload) {
  const message = JSON.stringify({ type, payload });

  for (const client of clients) {
    if (client.readyState === 1) {
      client.send(message);
    }
  }
}

function emitVoiceStatus(state) {
  if (!VOICE_STATES.includes(state)) return;

  broadcast("voice.status", { state });
}

function emitTasksUpdated(tasks) {
  broadcast("tasks.updated", { tasks });
}

module.exports = {
  attachWebSocket,
  broadcast,
  emitVoiceStatus,
  emitTasksUpdated,
};
