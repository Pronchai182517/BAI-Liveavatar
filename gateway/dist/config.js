import 'dotenv/config';
import path from 'path';
import fs from 'fs';
// FIX: Check for Google Credentials in .env first, then fallback to local file
const envCreds = process.env.GOOGLE_APPLICATION_CREDENTIALS;
const localCreds = path.resolve(process.cwd(), 'google-credentials.json');
if (envCreds && fs.existsSync(path.resolve(envCreds))) {
    // Configured in .env and exists - do nothing, let SDK use it
    console.log(`✅ Using Google Credentials from .env: ${envCreds}`);
}
else if (fs.existsSync(localCreds)) {
    // Fallback to local file
    console.log(`🔧 Found local google-credentials.json, auto-setting GOOGLE_APPLICATION_CREDENTIALS to: ${localCreds}`);
    process.env.GOOGLE_APPLICATION_CREDENTIALS = localCreds;
}
else {
    console.warn("⚠️ Warning: google-credentials.json not found in .env or local directory. Google TTS may fail.");
}
function getEnv(key) {
    const value = process.env[key];
    if (!value) {
        throw new Error(`❌ Missing environment variable: ${key}`);
    }
    return value;
}
export const config = {
    LIVEAVATAR_API_KEY: getEnv('LIVEAVATAR_API_KEY'),
    AVATAR_ID: getEnv('LIVEAVATAR_AVATAR_ID'),
    VOICE_ID: getEnv('LIVEAVATAR_VOICE_ID'),
    // Restoring these keys as they are required by liveavatar.ts
    CONTEXT_ID: process.env.LIVEAVATAR_CONTEXT_ID || undefined,
    LANGUAGE: process.env.LIVEAVATAR_LANGUAGE || 'en',
    GEMINI_API_KEY: getEnv('GEMINI_API_KEY'),
    PORT: process.env.PORT || 3001,
};
