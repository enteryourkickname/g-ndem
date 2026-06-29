const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const { createClient } = require('@libsql/client');
const cors = require('cors');
const path = require('path');

const app = express();
app.use(cors());
app.use(express.static(path.join(__dirname, 'dist'))); // Serve Vite build

const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: '*' }
});

// LibSQL / Turso Database Setup
// Fallbacks to local file 'database.sqlite' if no env vars are provided
const db = createClient({
  url: process.env.TURSO_DATABASE_URL || 'file:./database.sqlite',
  authToken: process.env.TURSO_AUTH_TOKEN
});

async function initDb() {
  await db.execute(`CREATE TABLE IF NOT EXISTS tasks (
    id TEXT PRIMARY KEY,
    title TEXT,
    date TEXT,
    startTime TEXT,
    endTime TEXT,
    completed INTEGER,
    projectId TEXT,
    isRollover INTEGER,
    originalDate TEXT
  )`);

  await db.execute(`CREATE TABLE IF NOT EXISTS projects (
    id TEXT PRIMARY KEY,
    title TEXT,
    color TEXT,
    notes TEXT
  )`);

  await db.execute(`CREATE TABLE IF NOT EXISTS routines (
    id TEXT PRIMARY KEY,
    title TEXT,
    dayOfWeek INTEGER,
    startHour INTEGER,
    endHour INTEGER
  )`);
}

initDb().catch(err => {
  console.error("Failed to initialize database:", err);
});

// Socket.io Logic
io.on('connection', async (socket) => {
  console.log('A user connected:', socket.id);

  // Send initial data to the connected client
  try {
    const tasksRes = await db.execute('SELECT * FROM tasks');
    // Map boolean fields back from INTEGER
    socket.emit('init_tasks', tasksRes.rows.map(r => ({...r, completed: !!r.completed, isRollover: !!r.isRollover})));

    const projectsRes = await db.execute('SELECT * FROM projects');
    socket.emit('init_projects', projectsRes.rows);

    const routinesRes = await db.execute('SELECT * FROM routines');
    socket.emit('init_routines', routinesRes.rows);
  } catch (err) {
    console.error('Error fetching initial data:', err);
  }

  // --- TASKS ---
  socket.on('add_task', async (task) => {
    const { id, title, date, startTime, endTime, completed, projectId, isRollover, originalDate } = task;
    try {
      await db.execute({
        sql: `INSERT INTO tasks (id, title, date, startTime, endTime, completed, projectId, isRollover, originalDate) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        args: [id, title, date, startTime || '', endTime || '', completed ? 1 : 0, projectId || null, isRollover ? 1 : 0, originalDate || date]
      });
      io.emit('task_added', task); // Broadcast to all
    } catch(err) { console.error(err); }
  });

  socket.on('update_task', async ({ id, updates }) => {
    const fields = Object.keys(updates).map(k => `${k} = ?`).join(', ');
    const values = Object.values(updates).map(v => typeof v === 'boolean' ? (v ? 1 : 0) : v);
    try {
      await db.execute({ sql: `UPDATE tasks SET ${fields} WHERE id = ?`, args: [...values, id] });
      io.emit('task_updated', { id, updates });
    } catch(err) { console.error(err); }
  });

  socket.on('delete_task', async (id) => {
    try {
      await db.execute({ sql: `DELETE FROM tasks WHERE id = ?`, args: [id] });
      io.emit('task_deleted', id);
    } catch(err) { console.error(err); }
  });

  // --- PROJECTS ---
  socket.on('add_project', async (project) => {
    const { id, title, color, notes } = project;
    try {
      await db.execute({
        sql: `INSERT INTO projects (id, title, color, notes) VALUES (?, ?, ?, ?)`,
        args: [id, title, color, notes || '']
      });
      io.emit('project_added', project);
    } catch(err) { console.error(err); }
  });

  socket.on('update_project', async ({ id, updates }) => {
    const fields = Object.keys(updates).map(k => `${k} = ?`).join(', ');
    const values = Object.values(updates);
    try {
      await db.execute({ sql: `UPDATE projects SET ${fields} WHERE id = ?`, args: [...values, id] });
      io.emit('project_updated', { id, updates });
    } catch(err) { console.error(err); }
  });

  socket.on('delete_project', async (id) => {
    try {
      await db.execute({ sql: `DELETE FROM projects WHERE id = ?`, args: [id] });
      io.emit('project_deleted', id);
    } catch(err) { console.error(err); }
  });

  // --- ROUTINES ---
  socket.on('add_routine', async (routine) => {
    const { id, title, dayOfWeek, startHour, endHour } = routine;
    try {
      await db.execute({
        sql: `INSERT INTO routines (id, title, dayOfWeek, startHour, endHour) VALUES (?, ?, ?, ?, ?)`,
        args: [id, title, dayOfWeek, startHour, endHour]
      });
      io.emit('routine_added', routine);
    } catch(err) { console.error(err); }
  });

  socket.on('delete_routine', async (id) => {
    try {
      await db.execute({ sql: `DELETE FROM routines WHERE id = ?`, args: [id] });
      io.emit('routine_deleted', id);
    } catch(err) { console.error(err); }
  });

  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
  });
});

// Fallback to index.html for React Router
app.use((req, res) => {
  res.sendFile(path.join(__dirname, 'dist', 'index.html'));
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
