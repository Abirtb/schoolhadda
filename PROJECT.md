# Hadda / Madrasati – Project Explanation, Architecture & Setup

This document describes the project, its architecture, how to set it up, and what you need to install.

---

## 1. Project Overview

**Hadda** (also referred to as Madrasati in the codebase) is an educational web app for children (roughly 5–8 years), focused on **Arabic language** and **science/math**. It is designed to be:

- **Interactive**: Many screen types (quizzes, ordering, matching, addition with visuals, etc.).
- **Accessible**: Large buttons, clear text, optional audio, no timers or penalties.
- **Bilingual-friendly**: Arabic-first UI with RTL support where needed.
- **Offline-capable**: Works with or without the optional backend; progress can be stored in the browser.

Content is organized into **lessons**. Each lesson has **stages**, and each stage has **screens**. The app loads lesson JSON from `src/data/lessons/` and renders the appropriate screen component per screen type.

---

## 2. Architecture

### 2.1 High-Level Stack

| Layer        | Technology                          |
|-------------|--------------------------------------|
| Frontend    | React 18, TypeScript, Vite           |
| Styling     | Tailwind CSS, Framer Motion         |
| Routing     | React Router v6                     |
| Data        | JSON lesson files (bundled)         |
| Progress    | Browser localStorage (or backend)    |
| Backend     | Optional Node/Express + SQLite      |

### 2.2 Frontend Structure

```
src/
├── App.tsx                 # Routes and layout
├── main.tsx                # Entry point
├── pages/                  # Full-page views
│   ├── Landing.tsx         # Home
│   ├── Login.tsx           # Student login
│   ├── Dashboard.tsx      # Student dashboard
│   ├── LessonsList.tsx    # List of lessons
│   ├── LessonPlayer.tsx   # Plays a lesson (stages → screens)
│   ├── Teacher.tsx        # Teacher dashboard (protected)
│   ├── TeacherLogin.tsx   # Teacher login
│   ├── TeacherSignup.tsx
│   └── WelcomeHadda.tsx / WelcomeRania.tsx
├── components/
│   ├── ScreenRouter.tsx   # Maps screen.type → screen component
│   ├── ScreenContainer.tsx # Wraps screens (title, instruction, nav)
│   ├── screens/           # One component per screen type (see below)
│   ├── AudioButton.tsx    # Play TTS or audio file
│   ├── Feedback.tsx       # Success/error toast
│   ├── VideoPlayer.tsx
│   └── ...
├── data/lessons/          # Lesson JSON files
├── types/
│   ├── lesson.ts          # Lesson, Stage, Screen, all ScreenTypes
│   └── student.ts         # Student/profile types
├── utils/
│   ├── lessons.ts         # getAllLessons(), lessonSection, imports all JSON
│   ├── studentStorage.ts  # Progress, analytics (localStorage or API)
│   ├── audio.ts           # TTS / audio helpers
│   ├── api.ts             # Backend API client
│   └── teacherAuth.ts / teacherStorage.ts
└── styles/index.css       # Global + Tailwind
```

### 2.3 Data Flow

1. **Lessons** are imported in `src/utils/lessons.ts` from `src/data/lessons/*.json` and exposed via `getAllLessons()`.
2. **LessonPlayer** loads a lesson by ID, keeps current stage/screen index, and passes the current screen to **ScreenRouter**.
3. **ScreenRouter** switches on `screen.type` and renders the matching component from `components/screens/`.
4. **Progress** is saved (per screen/stage) via `studentStorage`; if `VITE_API_URL` is set, it can use the backend instead of localStorage.

### 2.4 Screen Types (Components)

Each screen type has a corresponding component in `src/components/screens/`:

| Type                    | Component                     | Purpose |
|-------------------------|-------------------------------|--------|
| `reading`               | ReadingScreen                 | Text + optional video/audio |
| `multiple-choice`       | MultipleChoiceScreen          | Choose one answer |
| `fill-in-choice`        | FillInChoiceScreen            | Fill blank with one of N options |
| `addition-exercise`     | AdditionExerciseScreen       | Visual baskets + choose total (e.g. 2+5, 1+3) |
| `addition-equation-fill`| AdditionEquationFillScreen    | Picture + 3 boxes: total = left + right |
| `ordering`              | OrderingScreen                | Drag/sort into order |
| `letter-recognition`    | LetterRecognitionScreen       | Letter/word recognition |
| `listen-and-color`      | ListenAndColorScreen          | Listen, tap, “color” items |
| `word-selection`        | WordSelectionScreen           | Select words in sentence |
| `matching`              | MatchingScreen                | Match word ↔ image |
| `position-sorting`      | PositionSortingScreen         | Sort by letter position |
| `pronunciation`         | PronunciationScreen           | Syllables + audio |
| `syllable-completion`   | SyllableCompletionScreen      | Complete syllable |
| `syllable-building`     | SyllableBuildingScreen        | Build word from syllables |
| `sentence-reordering`   | SentenceReorderingScreen      | Reorder words |
| `sentence-sequencing`   | SentenceSequencingScreen     | Order sentences |
| `listening-matching`    | ListeningMatchingScreen       | Listen and match |
| `number-exercise`       | NumberExerciseScreen          | Number practice |
| `number-comparison`     | NumberComparisonScreen       | Compare two numbers |
| `number-discovery`      | NumberDiscoveryScreen        | Discovery-style number tasks |
| `visual-counting`       | VisualCountingScreen         | Count items, choose number |
| `image-choice-list`     | ImageChoiceListScreen        | List of images + choices |
| `multiple-select`       | MultipleSelectScreen         | Select all that apply |
| `youtube-videos`        | YoutubeVideosScreen          | Embed YouTube |
| `character-selection`   | CharacterSelectionScreen     | Match/order characters |

Lesson JSON files define `type` for each screen; **ScreenRouter** and **lesson.ts** must support that type.

### 2.5 Backend (Optional)

- **Location**: `server/`
- **Role**: Serve lessons API, save progress to SQLite, teacher auth (if used).
- **Endpoints**: e.g. `GET /api/lessons`, `GET /api/lessons/:id`, `POST /api/progress`.
- **When**: Frontend uses it only if `VITE_API_URL` is set (e.g. `http://localhost:3001`). Otherwise everything runs client-side with localStorage.

---

## 3. What You Need to Install

### 3.1 Prerequisites

- **Node.js** 18+ (LTS recommended)
- **npm** (comes with Node)

Check:

```bash
node -v   # e.g. v18.x or v20.x
npm -v
```

### 3.2 Frontend (Root)

From the project root:

```bash
npm install
```

This installs (see `package.json`):

- **dependencies**: `react`, `react-dom`, `react-router-dom`, `framer-motion`
- **devDependencies**: `vite`, `typescript`, `@vitejs/plugin-react`, `tailwindcss`, `postcss`, `autoprefixer`, `eslint`, etc.

### 3.3 Backend (Optional)

If you want the API and SQLite progress:

```bash
cd server
npm install
```

Installs: `express`, `cors`, `multer`, `sql.js`.

### 3.4 Environment (Optional)

Copy the example env and adjust if needed:

```bash
cp .env.example .env
```

- **VITE_TEACHER_PASSWORD** – Teacher login password (optional; default in code if not set).
- **VITE_API_URL** – Backend URL (e.g. `http://localhost:3001`). If not set, app uses localStorage only.

---

## 4. How to Set It Up and Run

### 4.1 Frontend Only (No Backend)

```bash
# From project root
npm install
npm run dev
```

Then open **http://localhost:5173**. Progress is stored in the browser (localStorage).

### 4.2 Frontend + Backend

**Terminal 1 – backend:**

```bash
cd server
npm install
npm start
# Or: npm run dev   (with auto-reload)
```

**Terminal 2 – frontend:**

```bash
# From project root
npm install
npm run dev
```

Set in `.env`:

```env
VITE_API_URL=http://localhost:3001
```

Restart the frontend after changing `.env`. The app will use the API for lessons and progress when `VITE_API_URL` is set.

### 4.3 Single Command (Both)

From project root:

```bash
npm run start
```

This uses `concurrently` to run both backend and frontend (see `package.json` scripts).

### 4.4 Build for Production

```bash
npm run build
```

Output is in `dist/`. Serve that folder with any static host. Preview locally:

```bash
npm run preview
```

---

## 5. Project Layout (Key Files)

| Path | Purpose |
|------|--------|
| `index.html` | Single HTML entry |
| `vite.config.ts` | Vite config, `@` alias, `/api` proxy to backend |
| `tailwind.config.js` | Tailwind theme (e.g. `madrasati-*` colors) |
| `tsconfig.json` | TypeScript for `src/` |
| `src/data/lessons/*.json` | Lesson definitions (stages, screens) |
| `src/utils/lessons.ts` | Imports lessons and registers them; add new lessons here |
| `public/` | Static assets: `images/`, `audio/`, `videos/` (if used) |
| `server/server.js` | Express server and API |
| `server/db.js` | SQLite (sql.js) setup for progress |

---

## 6. Adding a New Lesson

1. **Create JSON** in `src/data/lessons/`, e.g. `my-lesson.json`, following the structure of existing lessons:
   - `id`, `title`, `description`
   - `stages[]` with `id`, `title`, `screens[]`
   - Each screen: `id`, `type`, `title`, `instruction`, plus fields for that `type` (see `src/types/lesson.ts` and existing JSON).
2. **Register it** in `src/utils/lessons.ts`:
   - Import the JSON.
   - Add it to `lessonsMap` and, if needed, to `lessonSection`.
3. The app will show the new lesson in the list and play it in **LessonPlayer**.

---

## 7. Adding a New Screen Type

1. **Define the type** in `src/types/lesson.ts`: add to `ScreenType` union and add an interface (e.g. `MyScreen extends BaseScreen`); add to `Screen` union.
2. **Implement** `src/components/screens/MyScreen.tsx` (props: `screen`, `onComplete`, optional `onPrevious`).
3. **Register** in `src/components/ScreenRouter.tsx`: add a `case 'my-type': return <MyScreen ... />`.

---

## 8. Assets (Images, Audio, Video)

- **Images**: `public/images/`. Refer in JSON as e.g. `"image": "my-image.png"` (path `/images/my-image.png` in app).
- **Audio**: `public/audio/`. Use filename without extension in JSON `audio` when the app resolves paths (e.g. TTS or `/audio/xxx.mp3`).
- **Videos**: `public/videos/`. Optional `video` field on screens (e.g. reading). See `VIDEO_REQUIREMENTS.md` if present.
- **Addition equation images**: e.g. `addition-equation-cars-3-2.png`, `addition-equation-apples-4-3.png` in `public/images/`; referenced by `image` in `addition-equation-fill` screens.

---

## 9. Summary Checklist

- **Node 18+** and **npm** installed.
- **Root**: `npm install` then `npm run dev` (frontend only).
- **Optional backend**: `cd server && npm install && npm start`; set `VITE_API_URL` in `.env` to use it.
- **New lesson**: add JSON under `src/data/lessons/` and register in `src/utils/lessons.ts`.
- **New screen type**: add type in `lesson.ts`, create component in `screens/`, add case in `ScreenRouter.tsx`.

For a short, step-by-step guide, see **QUICK_START.md**. For setup details, see **SETUP.md** and **README.md**.
