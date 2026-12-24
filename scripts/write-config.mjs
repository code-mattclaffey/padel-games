// Writes config.js from environment variables: Netlify sets them for builds, .env holds them locally.
import { writeFileSync } from 'node:fs';

const fields = {
  apiKey: 'FIREBASE_API_KEY', authDomain: 'FIREBASE_AUTH_DOMAIN', databaseURL: 'FIREBASE_DATABASE_URL',
  projectId: 'FIREBASE_PROJECT_ID', appId: 'FIREBASE_APP_ID'
};
const missing = Object.values(fields).filter(name => !process.env[name]);
if (missing.length) {
  console.error('Missing environment variables: ' + missing.join(', '));
  process.exit(1);
}
const config = Object.fromEntries(Object.entries(fields).map(([key, name]) => [key, process.env[name]]));
writeFileSync(new URL('../config.js', import.meta.url), `window.FIREBASE_CONFIG = ${JSON.stringify(config, null, 2)};\n`);
console.log('Wrote config.js for ' + config.projectId);
