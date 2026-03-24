/**
 * Backend TTS test – run with server already running on 3001.
 * From project root: node server/test-tts.js
 * From server folder: node test-tts.js
 */
const BASE = 'http://localhost:3001';

async function test() {
  console.log('Testing backend on', BASE, '...\n');

  // 1) Health
  try {
    const h = await fetch(`${BASE}/api/health`);
    const ok = h.ok;
    const body = await h.text();
    console.log('GET /api/health:', h.status, ok ? 'OK' : 'FAIL');
    if (body) console.log('  Body:', body);
    if (!ok) {
      console.log('\n❌ Backend does not have /api/health. Make sure you run the server from the project that contains the updated server.js (with /api/tts and /api/health), then restart: npm start');
      process.exit(1);
    }
  } catch (e) {
    console.log('GET /api/health: ERROR', e.message);
    console.log('\n❌ Server not reachable. Start it first: cd server && npm start');
    process.exit(1);
  }

  // 2) TTS – correct query: ?lang=ar&text=...
  const params = new URLSearchParams({ lang: 'ar', text: 'مرحبا' });
  const ttsUrl = `${BASE}/api/tts?${params.toString()}`;
  console.log('GET /api/tts?lang=ar&text=مرحبا');
  console.log('  URL:', ttsUrl);

  try {
    const r = await fetch(ttsUrl);
    console.log('  Status:', r.status, r.ok ? 'OK' : 'FAIL');
    if (!r.ok) {
      const text = await r.text();
      console.log('  Body:', text.slice(0, 200));
      console.log('\n❌ TTS route returned', r.status);
      process.exit(1);
    }
    const blob = await r.blob();
    console.log('  Content-Type:', r.headers.get('Content-Type'));
    console.log('  Size:', blob.size, 'bytes');

    // Optional: write to file so you can play it
    const fs = await import('fs');
    const path = await import('path');
    const outPath = path.join(process.cwd(), 'test-tts-out.mp3');
    const buf = Buffer.from(await blob.arrayBuffer());
    fs.writeFileSync(outPath, buf);
    console.log('  Saved to:', outPath);

    console.log('\n✅ Backend TTS is working. If frontend still gets 404, check that you open the app from http://localhost:5173 (Vite proxies /api to 3001).');
  } catch (e) {
    console.log('  ERROR:', e.message);
    console.log('\n❌ TTS request failed.');
    process.exit(1);
  }
}

test();
