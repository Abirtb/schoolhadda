# Hadda Backend Server

Backend API server for the Hadda educational platform.

## Setup

1. Install dependencies:
```bash
cd server
npm install
```

2. Start the server:
```bash
npm start
```

For development with auto-reload:
```bash
npm run dev
```

## API Endpoints

### GET /api/lessons
Returns a list of all available lessons.

### GET /api/lessons/:id
Returns a specific lesson by ID.

### POST /api/progress
Saves user progress (currently just acknowledges the request).

## Port

The server runs on port 3001 by default. You can change this by setting the `PORT` environment variable.
