const tasksRepo = require("../../../db/repositories/tasks.repo");
const { emitTasksUpdated } = require("../../../websocket/events");

function broadcastTasks() {
  const tasks = tasksRepo.listTasks();
  emitTasksUpdated(tasks);
  return tasks;
}

function add(text) {
  const taskText = text.replace(/aurora\s+adicionar tarefa\s*/i, "").trim();

  if (!taskText) {
    return {
      intent: "tasks.add",
      speech: "Qual tarefa deseja adicionar?",
      actions: [],
    };
  }

  const task = tasksRepo.createTask(taskText);
  const tasks = broadcastTasks();

  return {
    intent: "tasks.add",
    speech: "Tarefa adicionada.",
    actions: [{ type: "tasks.refresh", data: { tasks } }],
  };
}

function list() {
  const tasks = tasksRepo.listTasks();
  const pending = tasks.filter((task) => task.status === "pending");

  if (pending.length === 0) {
    return {
      intent: "tasks.list",
      speech: "Você não possui tarefas pendentes.",
      actions: [{ type: "tasks.refresh", data: { tasks } }],
    };
  }

  const summary = pending
    .map((task) => `${task.position}. ${task.text}`)
    .join(". ");

  return {
    intent: "tasks.list",
    speech: `Você possui ${pending.length} tarefas pendentes. ${summary}.`,
    actions: [{ type: "tasks.refresh", data: { tasks } }],
  };
}

function complete(text, match) {
  const position = Number(match[1]);
  const task = tasksRepo.completeTaskByPosition(position);

  if (!task) {
    return {
      intent: "tasks.complete",
      speech: `Não encontrei a atividade número ${position}.`,
      actions: [],
    };
  }

  const tasks = broadcastTasks();

  return {
    intent: "tasks.complete",
    speech: `Atividade ${position} concluída.`,
    actions: [{ type: "tasks.refresh", data: { tasks } }],
  };
}

function remove(text, match) {
  const position = Number(match[1]);
  const task = tasksRepo.deleteTaskByPosition(position);

  if (!task) {
    return {
      intent: "tasks.remove",
      speech: `Não encontrei a atividade número ${position}.`,
      actions: [],
    };
  }

  const tasks = broadcastTasks();

  return {
    intent: "tasks.remove",
    speech: `Atividade ${position} removida.`,
    actions: [{ type: "tasks.refresh", data: { tasks } }],
  };
}

module.exports = { add, list, complete, remove };
