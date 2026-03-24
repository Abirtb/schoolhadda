# Hadda / Madrasati – Full Project Handoff

Complete handoff document: architecture, file structure, technologies, features, and how everything fits together.

---

## 1. What This Project Is

**Madrasati (مدرستي)** is an Arabic learning app for children, similar in spirit to Duolingo:

- **Students** log in with name + school, then follow lessons (reading, exercises, listening, numbers, etc.). Progress is saved so they can resume.
- **Teachers** sign up with school + email + password, log in with email + password, and see a dashboard of their school’s students and progress.
- **Lessons** are JSON-defined: stages and screens (reading, multiple-choice, matching, ordering, pronunciation, number exercises, etc.). Audio comes from pre-recorded MP3s and/or TTS (backend or browser).
- **Backend** is optional: without it, the app uses localStorage; with `VITE_API_URL` set, it uses Express + SQLite (sql.js) for teachers, students, schools, analytics, and lesson position.

---

## 2. Technologies

| Layer | Technology |
|-------|------------|
| **Frontend** | React 18, TypeScript, Vite 5 |
| **Routing** | React Router v6 |
| **Styling** | Tailwind CSS 3, custom theme (madrasati colors, Arabic fonts, shadows, animations) |
| **Animation** | Framer Motion |
| **Backend** | Node.js, Express 4, CORS |
| **Database** | SQLite via **sql.js** (no native build; runs in Node) |
| **TTS** | Backend: Google Translate TTS (unofficial), cached in `.tts-cache` and in browser Cache API; fallback: browser SpeechSynthesis with Arabic tashkeel map |
| **Audio** | Pre-recorded MP3s in `public/audio/`; playback via HTML5 Audio; `audio.ts` + `lib/tts.ts` |
| **Build** | Vite (ESM, path alias `@/` → `src/`) |
| **Dev** | Vite dev server (port 5173); optional proxy `/api` → `http://localhost:3001` |

---

## 3. Architecture Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                        BROWSER (React SPA)                        │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────────┐  │
│  │   Pages     │  │  Components │  │  utils (api, storage,    │  │
│  │ Landing,    │  │ ScreenRouter│  │  audio, lessons, auth)  │  │
│  │ Login,      │  │ AudioButton │  │  types (lesson, student) │  │
│  │ Dashboard,  │  │ ScreenContainer│ │  data/lessons/*.json   │  │
│  │ LessonPlayer│  │ *Screen.tsx  │  │  lib/tts.ts             │  │
│  │ Teacher*    │  │ Progress etc │  │  styles/index.css       │  │
│  └──────┬──────┘  └──────┬──────┘  └────────────┬────────────┘  │
│         │                 │                       │               │
│         └─────────────────┴───────────────────────┘               │
│                                    │                              │
│                    useDb() ? fetch(API_BASE + /api/...)            │
│                                    │                              │
└────────────────────────────────────┼──────────────────────────────┘
                                     │
                     VITE_API_URL (e.g. http://localhost:3001)
                                     │
┌────────────────────────────────────┼──────────────────────────────┐
│                        NODE SERVER (Express)                       │
│  ┌────────────────────────────────▼────────────────────────────┐  │
│  │  server.js                                                   │  │
│  │  /api/health, /api/tts, /api/lessons, /api/lessons/:id       │  │
│  │  /api/db/students, /api/db/students/find-or-create, ...     │  │
│  │  /api/db/teachers/register, /api/db/teachers/login, ...      │  │
│  │  /api/db/schools, /api/db/analytics, /api/db/lesson-position │  │
│  │  static: public/                                             │  │
│  └────────────────────────────┬─────────────────────────────────┘  │
│                               │                                    │
│  ┌────────────────────────────▼─────────────────────────────────┐  │
│  │  db.js (sql.js)                                               │  │
│  │  In-memory SQLite DB; saveDb() → server/data/hadda.db        │  │
│  │  Tables: students, teachers, schools, analytics, lesson_positions │
│  └──────────────────────────────────────────────────────────────┘  │
└────────────────────────────────────────────────────────────────────┘
```

- **Without backend:** All data lives in localStorage; no network calls for auth or progress.
- **With backend:** `VITE_API_URL` set → `useDb()` true → teachers/students/schools/analytics/lesson-position go through the API and SQLite.

---

## 4. Repository Structure

```
hadda/
├── index.html              # SPA entry, lang="ar" dir="rtl"
├── package.json            # Root: React, Vite, concurrently; scripts: dev, server, start
├── vite.config.ts          # React plugin, @ alias, /api proxy to 3001
├── tailwind.config.js      # Arabic fonts, madrasati colors, shadows, animations
├── postcss.config.js
├── tsconfig.json
├── .env                    # VITE_API_URL, etc. (do not commit)
├── .env.example            # Template for .env
├── public/
│   ├── audio/              # Pre-recorded MP3s for lessons
│   ├── images/             # PNGs for characters, objects, lessons
│   └── videos/             # Optional MP4 intros (e.g. zay lesson)
├── server/
│   ├── server.js            # Express app: TTS, lessons API, /api/db/* routes
│   ├── db.js                # sql.js init, schema, all DB helpers
│   ├── data/
│   │   └── hadda.db         # SQLite file (created at runtime)
│   ├── package.json         # express, cors, sql.js
│   └── .tts-cache/         # TTS MP3 cache (created at runtime)
└── src/
    ├── main.tsx             # React root, initArabicVoice, preloadTTS
    ├── App.tsx              # BrowserRouter, Routes (see Routing)
    ├── vite-env.d.ts
    ├── styles/
    │   └── index.css       # Tailwind imports, base styles
    ├── types/
    │   ├── lesson.ts        # Lesson, Stage, ScreenType, all screen interfaces
    │   └── student.ts       # Student, StudentAnalytics, LessonProgress, etc.
    ├── data/
    │   └── lessons/        # One JSON per lesson (id, title, description, stages)
    │       ├── zay.json
    │       ├── human-growth.json
    │       ├── comparison.json
    │       ├── animal-nutrition.json
    │       ├── numbers-11-19.json
    │       ├── addition-under-10.json
    │       ├── addition-1.json
    │       └── number-discovery.json  # In repo but not in lesson list UI
    ├── lib/
    │   └── tts.ts           # speakTTS via /api/tts, cache, preloadTTSWhenReady
    ├── utils/
    │   ├── api.ts           # getApiBase, useDb, api.* (all /api/db/* calls)
    │   ├── audio.ts         # getAudioUrl, playAudioFile, stopAudio, ttsPlaceholder, TASHKEEL_MAP
    │   ├── lessons.ts       # getAllLessons, getLessonById, getLessonIds (imports JSONs)
    │   ├── schools.ts       # getSchools, getSchoolsFromApi, addSchool
    │   ├── studentStorage.ts# Current student, analytics, lesson position, recordScreenAttempt, etc.
    │   ├── teacherAuth.ts   # isTeacherAuthenticated, getTeacherSchool, loginTeacher, loginTeacherApi
    │   ├── teacherStorage.ts# registerTeacher, registerTeacherApi, getTeachers, etc.
    │   ├── storage.ts       # (if used) generic storage helpers
    │   └── ...
    ├── pages/
    │   ├── Landing.tsx      # Home, lesson previews, links to login/teacher
    │   ├── Login.tsx        # Student: name + school → find-or-create, hydrate analytics
    │   ├── Dashboard.tsx    # Student dashboard after login
    │   ├── LessonsList.tsx  # List of lessons with progress
    │   ├── LessonPlayer.tsx  # Plays one lesson: stages/screens, progress indicator, save position
    │   ├── TeacherLogin.tsx # Teacher: email + password (or school + password if no API)
    │   ├── TeacherSignup.tsx# Teacher: school + email + password
    │   └── Teacher.tsx      # Teacher dashboard: students (by school when DB), progress
    └── components/
        ├── ScreenRouter.tsx       # Maps screen.type → *Screen component
        ├── ScreenContainer.tsx    # Wraps screen: title, instruction, AudioButton, nav
        ├── ProgressIndicator.tsx # X / Y شاشة, Z%, progress bar
        ├── AudioButton.tsx        # Play audio (file or TTS); 🎧 for all sizes
        ├── Feedback.tsx           # Success/error toast
        ├── AstronomyBackground.tsx
        ├── KawaiiMascot.tsx
        ├── VideoPlayer.tsx
        └── screens/              # One component per screen type
            ├── ReadingScreen.tsx
            ├── MultipleChoiceScreen.tsx
            ├── CharacterSelectionScreen.tsx
            ├── ListenAndColorScreen.tsx
            ├── ListeningMatchingScreen.tsx
            ├── NumberExerciseScreen.tsx
            ├── AdditionExerciseScreen.tsx
            ├── VisualCountingScreen.tsx
            ├── ... (see ScreenRouter for full list)
            └── ...
```

---

## 5. Routing (App.tsx)

| Path | Component | Purpose |
|------|-----------|---------|
| `/` | Landing | Home, lesson cards, CTA to login / teacher |
| `/login` | Login | Student: name + school → dashboard |
| `/dashboard` | Dashboard | Student dashboard (progress, start lessons) |
| `/lessons` | LessonsList | List of lessons with progress per lesson |
| `/lesson/:lessonId` | LessonPlayer | Play one lesson (stages → screens) |
| `/teacher/login` | TeacherLogin | Teacher login |
| `/teacher/signup` | TeacherSignup | Teacher signup |
| `/teacher` | ProtectedTeacher → Teacher | Teacher dashboard (protected) |
| `*` | Navigate to `/` | Fallback |

---

## 6. Data Models

### Lesson (types/lesson.ts)

- **Lesson:** `id`, `title`, `description`, `stages[]`
- **Stage:** `id`, `title`, `screens[]`
- **BaseScreen:** `id`, `type`, `title`, `instruction`, optional `video`
- **ScreenType:** e.g. `reading`, `multiple-choice`, `character-selection`, `ordering`, `listen-and-color`, `listening-matching`, `number-exercise`, `addition-exercise`, `visual-counting`, etc. (see `lesson.ts` for full union).
- Each screen type has its own interface (e.g. `ReadingScreen`, `MultipleChoiceScreen`) with type-specific fields (choices, audio, images, etc.).

### Student (types/student.ts)

- **Student:** `id`, `name`, `school?`, `createdAt`, `lastActive`
- **StudentAnalytics:** `studentId`, `lessons{}`, `totalLessonsCompleted`, `totalScreensCompleted`, `totalTimeSpent`, `averageScore`, etc.
- **LessonProgress:** `lessonId`, `stages{}`, `startedAt`, `lastAccessed`, `completed`, `overallScore`, etc.
- **StageProgress**, **ScreenAttempt**, **PerformanceMetric**, **WeeklyProgress** for granular tracking.

### Backend (server/db.js)

- **students:** `id`, `name`, `school`, `created_at`, `last_active`
- **teachers:** `email`, `password`, `school`
- **schools:** `name`
- **analytics:** `student_id`, `data` (JSON string of StudentAnalytics)
- **lesson_positions:** `student_id`, `lesson_id`, `stage_index`, `screen_index`

---

## 7. Lesson Format (JSON)

Each lesson under `src/data/lessons/*.json` has:

```json
{
  "id": "zay",
  "title": "حرف الزاي (ز)",
  "description": "تعلم حرف الزاي من خلال القصص والألعاب",
  "stages": [
    {
      "id": "reading",
      "title": "مرحلة الشمول",
      "screens": [
        {
          "id": "reading-text",
          "type": "reading",
          "title": "قراءة",
          "instruction": "زر استمع للنص",
          "text": "...",
          "audio": "reading-text-full",
          "video": "/videos/zay/intro.mp4",
          "image": "olive-harvest.png"
        },
        {
          "id": "question-1",
          "type": "multiple-choice",
          "choices": [ { "id": "a", "text": "...", "correct": true }, ... ]
        }
      ]
    }
  ]
}
```

- **type** drives `ScreenRouter` → which screen component renders.
- **audio** maps to `public/audio/<audio>.mp3` or TTS via `audio.ts` / `lib/tts.ts`.
- **images** reference `public/images/`.
- Lessons are imported in `utils/lessons.ts` and exposed as `getAllLessons()`, `getLessonById(id)`.

---

## 8. Screen Types and Components

| type | Component | Brief purpose |
|------|-----------|----------------|
| reading | ReadingScreen | Text + optional video/image + play audio |
| character-selection | CharacterSelectionScreen | Match names to character images |
| multiple-choice | MultipleChoiceScreen | One or more correct choices |
| fill-in-choice | FillInChoiceScreen | Fill blank from shared options |
| image-choice-list | ImageChoiceListScreen | Per image, pick one option |
| multiple-select | MultipleSelectScreen | Multiple correct options |
| ordering | OrderingScreen | Order sentences or items |
| letter-recognition | LetterRecognitionScreen | Letter/word recognition |
| listen-and-color | ListenAndColorScreen | Listen, tap items with “ز”, color them |
| word-selection | WordSelectionScreen | Select word in sentence |
| matching | MatchingScreen | Match pairs (e.g. word–image) |
| position-sorting | PositionSortingScreen | Sort by position/category |
| pronunciation | PronunciationScreen | Syllables, listen, repeat |
| syllable-completion | SyllableCompletionScreen | Complete syllable |
| syllable-building | SyllableBuildingScreen | Build word from syllables |
| sentence-reordering | SentenceReorderingScreen | Reorder words in sentence |
| sentence-sequencing | SentenceSequencingScreen | Order sentences |
| listening-matching | ListeningMatchingScreen | Match sentence (with listen) to image |
| number-exercise | NumberExerciseScreen | Number practice |
| number-comparison | NumberComparisonScreen | Compare numbers |
| addition-exercise | AdditionExerciseScreen | Addition with visuals |
| number-discovery | NumberDiscoveryScreen | Discover numbers |
| visual-counting | VisualCountingScreen | Count objects, choose number |

All screens receive `screen`, `onComplete`, `onPrevious` and are wrapped in `ScreenContainer` (title, instruction, main content, next/previous).

---

## 9. Audio and TTS

- **Pre-recorded:** `public/audio/*.mp3`; `audio.ts` exposes `getAudioUrl(id)`, `playAudioFile(url)`, `stopAudio()`.
- **TTS:** Backend `GET /api/tts?text=...&lang=ar` (Google Translate TTS), cached in `.tts-cache` and browser Cache API; frontend `lib/tts.ts` uses it; `audio.ts` has `ttsPlaceholder(text, lang)` using browser SpeechSynthesis and a tashkeel map for Arabic.
- **AudioButton:** Uses `audio.ts` / TTS; shows 🎧 (and “استمع” for md/lg); used across screens for instructions and choices.

---

## 10. Styling (Tailwind)

- **Theme:** `tailwind.config.js` – `madrasati.*` colors (mint, peach, lavender, sky, coral, leaf, berry, etc.), `arabic`/`display` fonts, `arabic-lg`/`arabic-xl`/`arabic-2xl`, `rounded-4xl`/`5xl`, `shadow-soft`/`soft-lg`/`kid`, animations `float`, `wiggle`, `bounce-soft`.
- **RTL:** `index.html` has `dir="rtl"` and `lang="ar"`.
- **Global:** `src/styles/index.css` imports Tailwind; base styles and any overrides live there.

---

## 11. Backend API Summary

| Group | Method | Path | Purpose |
|-------|--------|------|---------|
| Health | GET | /api/health | Health check |
| TTS | GET | /api/tts?text=&lang= | TTS audio (cached) |
| Lessons | GET | /api/lessons | List lesson metadata |
| Lessons | GET | /api/lessons/:id | One lesson JSON |
| DB Students | GET | /api/db/students?school= | List students (optional school filter) |
| DB Students | GET | /api/db/students/:id | One student |
| DB Students | POST | /api/db/students/find-or-create | Body: { name, school } |
| DB Students | POST | /api/db/students | Upsert student |
| DB Schools | GET/POST | /api/db/schools | List / add school |
| DB Teachers | POST | /api/db/teachers/register | Body: { email, password, school } |
| DB Teachers | POST | /api/db/teachers/login | Body: { email, password } |
| DB Teachers | GET | /api/db/teachers/check-email?email= | Debug: email exists? |
| DB Analytics | GET | /api/db/analytics/:studentId | Get analytics JSON |
| DB Analytics | POST | /api/db/analytics | Body: { studentId, data } |
| DB Position | GET | /api/db/lesson-position/:studentId/:lessonId | Get saved position |
| DB Position | POST | /api/db/lesson-position | Body: studentId, lessonId, stageIndex, screenIndex |

Static files are served from `public/` (and backend can serve them when used as main app server).

---

## 12. Environment and Run

- **Frontend:** `.env` in project root. Important: `VITE_API_URL=http://localhost:3001` to use backend + DB. Restart Vite after changing `.env`.
- **Backend:** `PORT` (default 3001), `SQLITE_PATH` (default `server/data/hadda.db`).
- **Commands (root):**
  - `npm run dev` – Frontend only.
  - `npm run server` – Backend only.
  - `npm run start` or `npm run dev:all` – Both.
- **Build:** `npm run build` (output in `dist/`). For production, set `VITE_API_URL` to the deployed API URL before building.

---

## 13. What’s Included (Features)

- **Landing** – Hero, lesson previews, links to student login and teacher login/signup.
- **Student flow** – Login (name + school) → dashboard → lessons list → lesson player; progress and position saved (localStorage or DB).
- **Teacher flow** – Signup (school + email + password) → login (email + password) → dashboard with students of their school and per-student progress (when using DB).
- **Lessons** – Multiple lessons (zay, human-growth, comparison, animal-nutrition, numbers-11-19, addition-under-10, addition-1); number-discovery in repo but not in UI list.
- **Screens** – 20+ screen types (reading, multiple-choice, matching, ordering, listening, numbers, addition, etc.).
- **Audio** – MP3s + TTS (backend + browser fallback), headphone button (🎧) on listen controls.
- **Progress** – Per-student analytics (screens completed, scores, time), per-lesson position (stage/screen); persisted in DB when `VITE_API_URL` is set.
- **UI** – RTL Arabic, Tailwind theme, astronomy background, mascot, progress indicator (X/Y شاشة, %), feedback toasts.

---

## 14. Handoff Checklist for New Developers

1. **Clone, install:** `npm install`, `cd server && npm install`.
2. **Run:** `npm run start` (or separate terminals: `npm run server`, `npm run dev`).
3. **Use DB:** Add `VITE_API_URL=http://localhost:3001` to `.env`, restart Vite.
4. **Add a lesson:** Add a new JSON under `src/data/lessons/`, then register it in `src/utils/lessons.ts` (import + add to `lessonsMap`). Ensure `ScreenRouter` has a case for every screen type used.
5. **Add a screen type:** Define the type and interface in `src/types/lesson.ts`, add a component under `src/components/screens/`, add a case in `ScreenRouter.tsx`.
6. **Backend only:** All DB logic is in `server/db.js`; routes in `server/server.js`. Teacher registration uses `exec()` + `escapeSql()`; 409 only for duplicate email.
7. **Reset DB:** Delete `server/data/hadda.db` and restart the server to get a fresh DB.

This document describes the project as a whole: architecture, files, structure, technologies, and what the app includes. Use it as the single reference for onboarding and future changes.
