
const fs = require('fs');
const path = require('path');
const DB_FILE = path.join(process.cwd(), 'data', 'db.json');

function load() {
  try {
    const raw = fs.readFileSync(DB_FILE, 'utf8');
    return JSON.parse(raw || '{}');
  } catch (e) {
    return { rooms: {} };
  }
}

function save(data) {
  fs.mkdirSync(path.dirname(DB_FILE), { recursive: true });
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
}

function ensureRoom(roomId) {
  const db = load();
  if (!db.rooms) db.rooms = {};
  if (!db.rooms[roomId]) db.rooms[roomId] = { files: [] };
  save(db);
  return db.rooms[roomId];
}

function addFile(roomId, meta) {
  const db = load();
  if (!db.rooms) db.rooms = {};
  if (!db.rooms[roomId]) db.rooms[roomId] = { files: [] };
  db.rooms[roomId].files.push(meta);
  save(db);
}

function listFiles(roomId) {
  const db = load();
  return db.rooms && db.rooms[roomId] ? db.rooms[roomId].files : [];
}

function deleteFile(roomId, fileId) {
  const db = load();
  if (!db.rooms || !db.rooms[roomId]) return false;
  const files = db.rooms[roomId].files;
  const idx = files.findIndex(f => f.id === fileId);
  if (idx === -1) return false;
  const [removed] = files.splice(idx,1);
  save(db);
  return removed;
}

module.exports = { ensureRoom, addFile, listFiles, deleteFile };
