const { getDb } = require("../connection");

function listTasks() {
  return getDb()
    .prepare(
      `SELECT id, position, text, status, created_at, completed_at
       FROM tasks
       ORDER BY position ASC, id ASC`
    )
    .all();
}

function getNextPosition() {
  const row = getDb()
    .prepare("SELECT COALESCE(MAX(position), 0) + 1 AS next FROM tasks")
    .get();

  return row.next;
}

function createTask(text) {
  const position = getNextPosition();

  const result = getDb()
    .prepare(
      `INSERT INTO tasks (position, text, status)
       VALUES (?, ?, 'pending')`
    )
    .run(position, text.trim());

  return getTaskById(result.lastInsertRowid);
}

function getTaskById(id) {
  return getDb()
    .prepare(
      `SELECT id, position, text, status, created_at, completed_at
       FROM tasks WHERE id = ?`
    )
    .get(id);
}

function getTaskByPosition(position) {
  return getDb()
    .prepare(
      `SELECT id, position, text, status, created_at, completed_at
       FROM tasks WHERE position = ?`
    )
    .get(position);
}

function completeTask(id) {
  getDb()
    .prepare(
      `UPDATE tasks
       SET status = 'done', completed_at = datetime('now')
       WHERE id = ?`
    )
    .run(id);

  return getTaskById(id);
}

function completeTaskByPosition(position) {
  const task = getTaskByPosition(position);

  if (!task) return null;

  return completeTask(task.id);
}

function deleteTask(id) {
  const task = getTaskById(id);

  if (!task) return null;

  getDb().prepare("DELETE FROM tasks WHERE id = ?").run(id);

  return task;
}

function deleteTaskByPosition(position) {
  const task = getTaskByPosition(position);

  if (!task) return null;

  return deleteTask(task.id);
}

module.exports = {
  listTasks,
  createTask,
  getTaskById,
  getTaskByPosition,
  completeTask,
  completeTaskByPosition,
  deleteTask,
  deleteTaskByPosition,
};
