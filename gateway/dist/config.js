import 'dotenv/config';
import path from 'path';
import fs from 'fs';
// FIX: Force set GOOGLE_APPLICATION_CREDENTIALS to absolute path if local file exists
// This fixes issues where the env var is set to a wrong path (e.g. /root/...) by the shell
const localCreds = path.resolve(process.cwd(), 'google-credentials.json');
if (fs.existsSync(localCreds)) {
    console.log(`🔧 Fixing GOOGLE_APPLICATION_CREDENTIALS to: ${localCreds}`);
    process.env.GOOGLE_APPLICATION_CREDENTIALS = localCreds;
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
    CONTEXT_ID: process.env.LIVEAVATAR_CONTEXT_ID,
    LANGUAGE: process.env.LIVEAVATAR_LANGUAGE || 'en',
    GEMINI_API_KEY: getEnv('GEMINI_API_KEY'),
    PORT: process.env.PORT || 3001,
};
