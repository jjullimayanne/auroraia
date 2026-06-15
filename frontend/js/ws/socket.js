const WS_URL = window.AURORA_CONFIG?.wsUrl || "ws://localhost:3000/ws";

export function createSocket(handlers = {}) {
  let socket = null;
  let reconnectDelay = 1000;
  let shouldReconnect = true;

  function connect() {
    socket = new WebSocket(WS_URL);

    socket.addEventListener("open", () => {
      reconnectDelay = 1000;
      handlers.onOpen?.();
    });

    socket.addEventListener("message", (event) => {
      try {
        const data = JSON.parse(event.data);
        handlers.onMessage?.(data);
      } catch (error) {
        console.error("WebSocket: mensagem inválida", error);
      }
    });

    socket.addEventListener("close", () => {
      handlers.onClose?.();

      if (!shouldReconnect) return;

      setTimeout(() => {
        reconnectDelay = Math.min(reconnectDelay * 2, 30000);
        connect();
      }, reconnectDelay);
    });

    socket.addEventListener("error", () => {
      handlers.onError?.();
    });
  }

  connect();

  return {
    close() {
      shouldReconnect = false;
      socket?.close();
    },
  };
}
