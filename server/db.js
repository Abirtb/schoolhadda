import initSqlJs from 'sql.js';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';

const __dirname = dirname(fileURLToPath(import.meta.url));
const dbPath = process.env.SQLITE_PATH || join(__dirname, 'data', 'hadda.db');

export function ensureDbDir() {
  const dir = join(__dirname, 'data');
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
}

let db = null;

/** Call once at server startup. Uses sql.js (no native build). */
export async function initDb() {
  if (db) return db;
  ensureDbDir();
  const SQL = await initSqlJs();
  let buffer = null;
  try {
    buffer = fs.readFileSync(dbPath);
  } catch (_) {}
  db = buffer ? new SQL.Database(buffer) : new SQL.Database();
  initSchema(db);
  return db;
}

function saveDb() {
  if (!db) return;
  try {
    const data = db.export();
    fs.writeFileSync(dbPath, Buffer.from(data));
  } catch (_) {}
}

function initSchema(database) {
  database.run(`
    CREATE TABLE IF NOT EXISTS students (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      school TEXT,
      created_at INTEGER NOT NULL,
      last_active INTEGER NOT NULL
    );
  `);
  database.run(`
    CREATE TABLE IF NOT EXISTS teachers (
      email TEXT PRIMARY KEY,
      password TEXT NOT NULL,
      school TEXT NOT NULL
    );
  `);
  database.run(`CREATE INDEX IF NOT EXISTS idx_teachers_school ON teachers(school);`);
  database.run(`CREATE TABLE IF NOT EXISTS schools (name TEXT PRIMARY KEY);`);
  database.run(`
    CREATE TABLE IF NOT EXISTS analytics (
      student_id TEXT PRIMARY KEY,
      data TEXT NOT NULL
    );
  `);
  database.run(`
    CREATE TABLE IF NOT EXISTS lesson_positions (
      student_id TEXT NOT NULL,
      lesson_id TEXT NOT NULL,
      stage_index INTEGER NOT NULL,
      screen_index INTEGER NOT NULL,
      PRIMARY KEY (student_id, lesson_id)
    );
  `);
  database.run(`CREATE INDEX IF NOT EXISTS idx_students_school ON students(school);`);
}

function getDb() {
  if (!db) throw new Error('DB not initialized. Call initDb() first.');
  return db;
}

function rowFromExec(database, sql, params = []) {
  const stmt = database.prepare(sql);
  stmt.bind(params);
  if (stmt.step()) {
    const row = {};
    const cols = stmt.getColumnNames();
    const vals = stmt.get();
    cols.forEach((c, i) => { row[c] = vals[i]; });
    stmt.free();
    return row;
  }
  stmt.free();
  return null;
}

function rowsFromExec(database, sql, params = []) {
  const stmt = database.prepare(sql);
  stmt.bind(params);
  const cols = stmt.getColumnNames();
  const rows = [];
  while (stmt.step()) {
    const row = {};
    const vals = stmt.get();
    cols.forEach((c, i) => { row[c] = vals[i]; });
    rows.push(row);
  }
  stmt.free();
  return rows;
}

// --- Students ---
export function dbGetStudent(id) {
  const row = rowFromExec(getDb(), 'SELECT id, name, school, created_at, last_active FROM students WHERE id = ?', [id]);
  if (!row) return null;
  return {
    id: row.id,
    name: row.name,
    school: row.school || undefined,
    createdAt: row.created_at,
    lastActive: row.last_active,
  };
}

export function dbUpsertStudent(student) {
  getDb().run(
    `INSERT INTO students (id, name, school, created_at, last_active) VALUES (?, ?, ?, ?, ?)
     ON CONFLICT(id) DO UPDATE SET name = excluded.name, school = excluded.school, last_active = excluded.last_active`,
    [student.id, student.name, student.school || null, student.createdAt ?? Date.now(), student.lastActive ?? Date.now()]
  );
  saveDb();
}

export function dbGetAllStudents(schoolFilter = null) {
  const sql = schoolFilter
    ? 'SELECT id, name, school, created_at, last_active FROM students WHERE school = ? ORDER BY last_active DESC'
    : 'SELECT id, name, school, created_at, last_active FROM students ORDER BY last_active DESC';
  const params = schoolFilter ? [schoolFilter.trim()] : [];
  const rows = rowsFromExec(getDb(), sql, params);
  return rows.map((r) => ({
    id: r.id,
    name: r.name,
    school: r.school || undefined,
    createdAt: r.created_at,
    lastActive: r.last_active,
  }));
}

/** Find student by name and school (for resume progress). */
export function dbFindStudentByNameAndSchool(name, school) {
  const row = rowFromExec(getDb(), 'SELECT id, name, school, created_at, last_active FROM students WHERE name = ? AND school = ?', [name?.trim() || '', school?.trim() || '']);
  if (!row) return null;
  return {
    id: row.id,
    name: row.name,
    school: row.school || undefined,
    createdAt: row.created_at,
    lastActive: row.last_active,
  };
}

/** Find or create student by name + school; returns student. */
export function dbFindOrCreateStudent(name, school) {
  const nameTrimmed = (name || '').trim();
  const schoolTrimmed = (school || '').trim();
  if (!nameTrimmed || !schoolTrimmed) return null;
  let student = dbFindStudentByNameAndSchool(nameTrimmed, schoolTrimmed);
  if (student) {
    getDb().run('UPDATE students SET last_active = ? WHERE id = ?', [Date.now(), student.id]);
    saveDb();
    return { ...student, lastActive: Date.now() };
  }
  const id = `student_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
  const now = Date.now();
  getDb().run('INSERT INTO students (id, name, school, created_at, last_active) VALUES (?, ?, ?, ?, ?)', [id, nameTrimmed, schoolTrimmed, now, now]);
  saveDb();
  return { id, name: nameTrimmed, school: schoolTrimmed, createdAt: now, lastActive: now };
}

// --- Teachers (login by email + password; multiple teachers per school) ---
export function dbGetTeacherByEmail(email) {
  const row = rowFromExec(getDb(), 'SELECT email, password, school FROM teachers WHERE email = ?', [(email || '').trim().toLowerCase()]);
  if (!row) return null;
  return { email: row.email, password: row.password, school: row.school };
}

/** Escape single quote for safe SQL value. */
function escapeSql(str) {
  return String(str).replace(/'/g, "''");
}

/** Register teacher. Multiple teachers per school allowed. Returns { ok: true } or { ok: false, reason, message }. */
export function dbRegisterTeacher(email, password, school) {
  const emailTrimmed = (email || '').trim().toLowerCase();
  const pwd = (password || '').trim();
  const schoolTrimmed = (school || '').trim();
  if (!emailTrimmed || !pwd || !schoolTrimmed) return { ok: false, reason: 'missing_params', message: 'Email, password and school required' };
  const database = getDb();
  const sql = `INSERT INTO teachers (email, password, school) VALUES ('${escapeSql(emailTrimmed)}', '${escapeSql(pwd)}', '${escapeSql(schoolTrimmed)}')`;
  try {
    database.exec(sql);
    saveDb();
    dbAddSchool(schoolTrimmed);
    return { ok: true };
  } catch (e) {
    const msg = (e && (e.message || e.toString)) ? String(e.message || e.toString()) : String(e);
    if (/UNIQUE|PRIMARY KEY|constraint.*failed/i.test(msg) && (msg.includes('teachers') || msg.includes('email'))) return { ok: false, reason: 'email_exists', message: 'Email already registered' };
    return { ok: false, reason: 'error', message: msg };
  }
}

export function dbLoginTeacher(email, password) {
  const teacher = dbGetTeacherByEmail(email);
  if (!teacher || (password || '').trim() !== teacher.password) return null;
  return { ok: true, school: teacher.school };
}

// --- Schools ---
export function dbGetSchools() {
  const rows = rowsFromExec(getDb(), 'SELECT name FROM schools ORDER BY name');
  return rows.map((r) => r.name);
}

export function dbAddSchool(name) {
  const trimmed = (name || '').trim();
  if (!trimmed) return;
  try {
    getDb().run('INSERT OR IGNORE INTO schools (name) VALUES (?)', [trimmed]);
    saveDb();
  } catch (_) {}
}

// --- Analytics ---
export function dbGetAnalytics(studentId) {
  const row = rowFromExec(getDb(), 'SELECT data FROM analytics WHERE student_id = ?', [studentId]);
  if (!row) return null;
  try {
    return JSON.parse(row.data);
  } catch {
    return null;
  }
}

export function dbSaveAnalytics(studentId, data) {
  getDb().run(
    'INSERT INTO analytics (student_id, data) VALUES (?, ?) ON CONFLICT(student_id) DO UPDATE SET data = excluded.data',
    [studentId, JSON.stringify(data)]
  );
  saveDb();
}

// --- Lesson position ---
export function dbGetLessonPosition(studentId, lessonId) {
  const row = rowFromExec(getDb(), 'SELECT stage_index, screen_index FROM lesson_positions WHERE student_id = ? AND lesson_id = ?', [studentId, lessonId]);
  if (!row) return null;
  return { stageIndex: row.stage_index, screenIndex: row.screen_index };
}

export function dbSetLessonPosition(studentId, lessonId, stageIndex, screenIndex) {
  getDb().run(
    `INSERT INTO lesson_positions (student_id, lesson_id, stage_index, screen_index) VALUES (?, ?, ?, ?)
     ON CONFLICT(student_id, lesson_id) DO UPDATE SET stage_index = excluded.stage_index, screen_index = excluded.screen_index`,
    [studentId, lessonId, stageIndex, screenIndex]
  );
  saveDb();
}
