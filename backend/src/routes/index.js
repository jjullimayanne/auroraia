const express = require("express");
const healthRoutes = require("./health.routes");
const tasksRoutes = require("./tasks.routes");
const voiceRoutes = require("./voice.routes");

const router = express.Router();

router.use(healthRoutes);
router.use("/tasks", tasksRoutes);
router.use("/voice", voiceRoutes);

module.exports = router;
