import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.tsx'
import { initArabicVoice } from './utils/audio'
import { preloadTTSWhenReady } from '@/lib/tts'

initArabicVoice()
// Preload TTS when backend is available (avoids 404 spam in console when server is off)
preloadTTSWhenReady(['رمزي', 'زينب', 'العم حمزة'], 'ar')

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
