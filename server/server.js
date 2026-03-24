import express from 'express';
import cors from 'cors';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import fs from 'fs';
import fsp from 'fs/promises';
import crypto from 'crypto';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware (API first, then static)
app.use(cors());
app.use(express.json());

// Health check – confirms this server.js (with TTS) is running
app.get('/api/health', (req, res) => {
  res.json({ ok: true, tts: true, message: 'Backend with /api/tts is running' });
});

// --- TTS: Google Translate + server cache ---
const CACHE_DIR = join(process.cwd(), '.tts-cache');
async function ensureCacheDir() {
  await fsp.mkdir(CACHE_DIR, { recursive: true });
}
function keyFor(text, lang) {
  return crypto.createHash('sha256').update(`${lang}::${text}`).digest('hex');
}

/** Remove emojis so TTS only speaks the actual text (no emoji pronunciation). */
function stripEmoji(str) {
  if (typeof str !== 'string') return '';
  try {
    return str
      .replace(/\p{Extended_Pictographic}/gu, '')
      .replace(/\s+/g, ' ')
      .trim();
  } catch (_) {
    // Fallback: remove common emoji ranges if \p{Extended_Pictographic} not supported
    return str
      .replace(/[\u{1F300}-\u{1F9FF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}]/gu, '')
      .replace(/\s+/g, ' ')
      .trim();
  }
}

// GET /api/tts?text=...&lang=ar
app.get('/api/tts', async (req, res) => {
  try {
    const rawText = (req.query.text ?? '').toString().trim();
    const lang = (req.query.lang ?? 'ar').toString().trim();
    const text = stripEmoji(rawText);
    if (!text) return res.status(400).json({ error: 'Missing text' });

    await ensureCacheDir();
    const key = keyFor(text, lang);
    const filePath = join(CACHE_DIR, `${key}.mp3`);

    // 1) Serve from cache if exists
    try {
      const buf = await fsp.readFile(filePath);
      res.setHeader('Content-Type', 'audio/mpeg');
      res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
      return res.send(buf);
    } catch (_) {
      // cache miss -> fetch below
    }

    // 2) Fetch from Google Translate TTS (unofficial) – text has no emojis
    const url =
      'https://translate.google.com/translate_tts' +
      `?ie=UTF-8&client=tw-ob&tl=${encodeURIComponent(lang)}` +
      `&q=${encodeURIComponent(text)}`;

    const r = await fetch(url, {
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        Referer: 'https://translate.google.com/',
      },
    });

    if (!r.ok) {
      const msg = await r.text().catch(() => '');
      return res.status(502).json({ error: 'TTS fetch failed', details: msg });
    }

    const arrayBuffer = await r.arrayBuffer();
    const buf = Buffer.from(arrayBuffer);
    await fsp.writeFile(filePath, buf);

    res.setHeader('Content-Type', 'audio/mpeg');
    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    return res.send(buf);
  } catch (e) {
    return res.status(500).json({ error: 'Server error', details: String(e) });
  }
});

// Serve lesson files
app.get('/api/lessons', (req, res) => {
  const lessonsDir = join(__dirname, '../src/data/lessons');
  const files = fs.readdirSync(lessonsDir).filter(f => f.endsWith('.json'));
  const lessons = files.map(file => {
    const content = JSON.parse(fs.readFileSync(join(lessonsDir, file), 'utf-8'));
    return {
      id: content.id,
      title: content.title,
      description: content.description
    };
  });
  res.json(lessons);
});

app.get('/api/lessons/:id', (req, res) => {
  const lessonId = req.params.id;
  const lessonPath = join(__dirname, '../src/data/lessons', `${lessonId}.json`);
  
  if (fs.existsSync(lessonPath)) {
    const lesson = JSON.parse(fs.readFileSync(lessonPath, 'utf-8'));
    res.json(lesson);
  } else {
    res.status(404).json({ error: 'Lesson not found' });
  }
});

// Progress tracking (legacy stub)
app.post('/api/progress', (req, res) => {
  res.json({ success: true, message: 'Progress saved' });
});

// --- SQLite database API (sql.js - no native build) ---
const dbModule = await import('./db.js');
await dbModule.initDb();

const {
  dbGetStudent,
  dbUpsertStudent,
  dbGetAllStudents,
  dbFindOrCreateStudent,
  dbGetTeacherByEmail,
  dbRegisterTeacher,
  dbLoginTeacher,
  dbGetSchools,
  dbAddSchool,
  dbGetAnalytics,
  dbSaveAnalytics,
  dbGetLessonPosition,
  dbSetLessonPosition,
} = dbModule;

// Seed default schools if empty
try {
  const schools = dbGetSchools();
  if (schools.length === 0) {
    ['ابن سيناء 1', 'علي بوغزالة قصر هلال'].forEach((name) => dbAddSchool(name));
  }
} catch (_) {}

// Students (optional ?school= filter for teacher view)
app.get('/api/db/students', (req, res) => {
  try {
    const school = (req.query.school ?? '').toString().trim() || null;
    res.json(dbGetAllStudents(school));
  } catch (e) {
    res.status(500).json({ error: String(e.message) });
  }
});

app.get('/api/db/students/:id', (req, res) => {
  try {
    const student = dbGetStudent(req.params.id);
    if (!student) return res.status(404).json({ error: 'Student not found' });
    res.json(student);
  } catch (e) {
    res.status(500).json({ error: String(e.message) });
  }
});

/** Find or create student by name + school (for student login; resumes progress). */
app.post('/api/db/students/find-or-create', (req, res) => {
  try {
    const { name, school } = req.body || {};
    const student = dbFindOrCreateStudent(name, school);
    if (!student) return res.status(400).json({ error: 'name and school required' });
    res.json(student);
  } catch (e) {
    res.status(500).json({ error: String(e.message) });
  }
});

app.post('/api/db/students', (req, res) => {
  try {
    const body = req.body || {};
    const student = {
      id: body.id,
      name: body.name,
      school: body.school,
      createdAt: body.createdAt ?? Date.now(),
      lastActive: body.lastActive ?? Date.now(),
    };
    if (!student.id || !student.name) return res.status(400).json({ error: 'id and name required' });
    dbUpsertStudent(student);
    res.json({ success: true, student });
  } catch (e) {
    res.status(500).json({ error: String(e.message) });
  }
});

// Schools — only these two are exposed in the app
const ALLOWED_SCHOOLS = ['ابن سيناء 1', 'علي بوغزالة قصر هلال'];

app.get('/api/db/schools', (req, res) => {
  try {
    const all = dbGetSchools();
    const filtered = all.filter((name) => ALLOWED_SCHOOLS.includes(name));
    res.json(filtered.length > 0 ? filtered : ALLOWED_SCHOOLS);
  } catch (e) {
    res.status(500).json({ error: String(e.message) });
  }
});

app.post('/api/db/schools', (req, res) => {
  try {
    const name = (req.body?.name ?? req.body ?? '').toString().trim();
    if (!name) return res.status(400).json({ error: 'name required' });
    if (!ALLOWED_SCHOOLS.includes(name)) return res.status(400).json({ error: 'School not in allowed list' });
    dbAddSchool(name);
    res.json({ success: true, schools: ALLOWED_SCHOOLS });
  } catch (e) {
    res.status(500).json({ error: String(e.message) });
  }
});

// Optional: check if email is registered (for debugging)
app.get('/api/db/teachers/check-email', (req, res) => {
  try {
    const email = (req.query.email ?? '').toString().trim().toLowerCase();
    if (!email) return res.status(400).json({ error: 'email query required' });
    const teacher = dbGetTeacherByEmail(email);
    res.json({ email, exists: !!teacher });
  } catch (e) {
    res.status(500).json({ error: String(e.message) });
  }
});

// Teacher register: email + password + school. School may already exist. 409 only when email is really in DB.
app.post('/api/db/teachers/register', (req, res) => {
  const { email, password, school } = req.body || {};
  const result = dbRegisterTeacher(email, password, school);
  if (result.ok) return res.json({ success: true });
  if (result.reason === 'missing_params') return res.status(400).json({ error: result.message || 'Email, password and school required' });
  if (result.reason === 'email_exists') return res.status(409).json({ error: result.message || 'Email already registered' });
  if (result.reason === 'error') return res.status(500).json({ error: result.message || 'Server error' });
  res.status(500).json({ error: result.message || 'Unknown error' });
});

app.post('/api/db/teachers/login', (req, res) => {
  try {
    const { email, password } = req.body || {};
    const result = dbLoginTeacher(email, password);
    if (!result) return res.status(401).json({ error: 'Invalid email or password' });
    res.json(result);
  } catch (e) {
    res.status(500).json({ error: String(e.message) });
  }
});

// Analytics
app.get('/api/db/analytics/:studentId', (req, res) => {
  try {
    const data = dbGetAnalytics(req.params.studentId);
    if (!data) return res.status(404).json({ error: 'Analytics not found' });
    res.json(data);
  } catch (e) {
    res.status(500).json({ error: String(e.message) });
  }
});

app.post('/api/db/analytics', (req, res) => {
  try {
    const { studentId, data } = req.body || {};
    if (!studentId || !data) return res.status(400).json({ error: 'studentId and data required' });
    dbSaveAnalytics(studentId, data);
    res.json({ success: true });
  } catch (e) {
    res.status(500).json({ error: String(e.message) });
  }
});

// Lesson position
app.get('/api/db/lesson-position/:studentId/:lessonId', (req, res) => {
  try {
    const pos = dbGetLessonPosition(req.params.studentId, req.params.lessonId);
    res.json(pos || { stageIndex: null, screenIndex: null });
  } catch (e) {
    res.status(500).json({ error: String(e.message) });
  }
});

app.post('/api/db/lesson-position', (req, res) => {
  try {
    const { studentId, lessonId, stageIndex, screenIndex } = req.body || {};
    if (studentId == null || lessonId == null || stageIndex == null || screenIndex == null) {
      return res.status(400).json({ error: 'studentId, lessonId, stageIndex, screenIndex required' });
    }
    dbSetLessonPosition(studentId, lessonId, Number(stageIndex), Number(screenIndex));
    res.json({ success: true });
  } catch (e) {
    res.status(500).json({ error: String(e.message) });
  }
});

// Static files last (so /api/* is never served as files)
app.use(express.static(join(__dirname, '../public')));

app.listen(PORT, () => {
  console.log(`🚀 Backend running on http://localhost:${PORT}`);
  console.log('   DB: SQLite (server/data/hadda.db)');
  console.log(`   API: /api/tts, /api/lessons, /api/db/*`);
});
