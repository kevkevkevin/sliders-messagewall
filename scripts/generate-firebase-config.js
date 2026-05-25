const fs = require('fs');
const path = require('path');

const envPath = path.resolve(process.cwd(), '.env.local');
const env = { ...process.env };

if (fs.existsSync(envPath)) {
  const raw = fs.readFileSync(envPath, 'utf8');
  raw.split(/\r?\n/).forEach((line) => {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#') || !trimmed.includes('=')) return;
    const [key, ...rest] = trimmed.split('=');
    env[key.trim()] = rest.join('=').trim().replace(/^"|"$/g, '');
  });
}

const config = {
  apiKey: env.FIREBASE_API_KEY || '',
  authDomain: env.FIREBASE_AUTH_DOMAIN || '',
  projectId: env.FIREBASE_PROJECT_ID || '',
  storageBucket: env.FIREBASE_STORAGE_BUCKET || '',
  messagingSenderId: env.FIREBASE_MESSAGING_SENDER_ID || '',
  appId: env.FIREBASE_APP_ID || ''
};

const missing = Object.entries(config).filter(([key, value]) => !value).map(([key]) => key);
if (missing.length) {
  console.warn(`Warning: missing Firebase env vars: ${missing.join(', ')}`);
}

const contents = `export const firebaseConfig = ${JSON.stringify(config, null, 2)};\n`;
fs.writeFileSync(path.resolve(process.cwd(), 'firebase-config.js'), contents, 'utf8');
console.log('Generated firebase-config.js');
