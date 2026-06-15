const express = require("express");
const cors = require("cors");
const path = require("path");
const { corsOrigin } = require("./config/env");
const apiRoutes = require("./routes");

function createApp() {
  const app = express();

  app.use(
    cors({
      origin: corsOrigin,
    })
  );

  app.use(express.json());

  app.use("/api/v1", apiRoutes);

  app.get("/", (req, res) => {
    res.json({
      name: "Aurora Backend",
      version: "1.0.0",
      api: "/api/v1",
      websocket: "/ws",
    });
  });

  return app;
}

module.exports = { createApp };
