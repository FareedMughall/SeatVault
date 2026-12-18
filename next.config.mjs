import fs from 'node:fs';
import path from 'node:path';

const appUrlHost = (() => {
  try {
    return process.env.APP_URL ? new URL(process.env.APP_URL).hostname : null;
  } catch {
    return null;
  }
})();

const loadLocalFirebaseConfig = () => {
  try {
    const configPath = path.resolve(process.cwd(), 'firebase-applet-config.json');
    if (fs.existsSync(configPath)) {
      return JSON.parse(fs.readFileSync(configPath, 'utf8'));
    }
  } catch {
    // Fall back to NEXT_PUBLIC_FIREBASE_* environment variables
  }
  return {};
};

const localFb = loadLocalFirebaseConfig();

/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'export',
  images: {
    unoptimized: true,
  },
  env: {
    NEXT_PUBLIC_FIREBASE_API_KEY:
      process.env.NEXT_PUBLIC_FIREBASE_API_KEY || localFb.apiKey || '',
    NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN:
      process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN || localFb.authDomain || '',
    NEXT_PUBLIC_FIREBASE_PROJECT_ID:
      process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || localFb.projectId || '',
    NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET:
      process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET || localFb.storageBucket || '',
    NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID:
      process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || localFb.messagingSenderId || '',
    NEXT_PUBLIC_FIREBASE_APP_ID:
      process.env.NEXT_PUBLIC_FIREBASE_APP_ID || localFb.appId || '',
    NEXT_PUBLIC_FIREBASE_DATABASE_ID:
      process.env.NEXT_PUBLIC_FIREBASE_DATABASE_ID || localFb.firestoreDatabaseId || '(default)',
  },
  allowedDevOrigins: [
    '**.run.app',
    '**.googleusercontent.com',
    '**.google.com',
    'localhost',
    '127.0.0.1',
    ...(appUrlHost ? [appUrlHost] : []),
  ],
};

export default nextConfig;
