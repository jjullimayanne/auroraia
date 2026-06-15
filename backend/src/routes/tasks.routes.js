const express = require("express");
const tasksRepo = require("../db/repositories/tasks.repo");
const { emitTasksUpdated } = require("../websocket/events");

const router = express.Router();

router.get("/", (req, res) => {
  res.json({ tasks: tasksRepo.listTasks() });
});

router.post("/", (req, res) => {
  const { text } = req.body;

  if (!text || !text.trim()) {
    return res.status(400).json({ error: "Texto da tarefa é obrigatório." });
  }

  const task = tasksRepo.createTask(text);
  const tasks = tasksRepo.listTasks();

  emitTasksUpdated(tasks);

  res.status(201).json({ task, tasks });
});

router.patch("/:id", (req, res) => {
  const id = Number(req.params.id);
  const { status } = req.body;

  if (!id) {
    return res.status(400).json({ error: "ID inválido." });
  }

  if (status === "done") {
    const task = tasksRepo.completeTask(id);

    if (!task) {
      return res.status(404).json({ error: "Tarefa não encontrada." });
    }

    const tasks = tasksRepo.listTasks();
    emitTasksUpdated(tasks);

    return res.json({ task, tasks });
  }

  return res.status(400).json({ error: "Status não suportado." });
});

router.delete("/:id", (req, res) => {
  const id = Number(req.params.id);
  const task = tasksRepo.deleteTask(id);

  if (!task) {
    return res.status(404).json({ error: "Tarefa não encontrada." });
  }

  const tasks = tasksRepo.listTasks();
  emitTasksUpdated(tasks);

  res.json({ task, tasks });
});

module.exports = router;
