const http = require("http");
const { createApp } = require("./app");
const { port } = require("./config/env");
const { migrate } = require("./db/migrate");
const { attachWebSocket } = require("./websocket/events");

migrate();

const app = createApp();
const server = http.createServer(app);

attachWebSocket(server);

server.listen(port, () => {
  console.log(`Aurora backend rodando em http://localhost:${port}`);
  console.log(`WebSocket disponível em ws://localhost:${port}/ws`);
});
