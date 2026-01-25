import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { config } from './config.js';
import { createSessionToken, startSession } from './liveavatar.js';
import { chat } from './gemini.js';
const app = express();
app.use(cors());
app.use(express.json());
/**
 * Start Session Endpoint
 * 1. Create Token
 * 2. Start Session (FULL mode)
 * 3. Return attributes for Frontend (LiveKit URL + Token)
 */
app.post('/api/start', async (_req, res) => {
    try {
        console.log('🔄 Starting LiveAvatar session...');
        // 1. Get Token
        const tokenData = await createSessionToken();
        const { session_id, session_token } = tokenData;
        console.log(`✅ Session created: ${session_id}`);
        // 2. Start Session (FULL mode)
        const sessionData = await startSession(session_token);
        const { livekit_url, livekit_client_token } = sessionData;
        console.log(`✅ Session started (FULL mode). LiveKit URL: ${livekit_url}`);
        // 3. Return to frontend
        res.json({
            session_id,
            livekit_url,
            token: livekit_client_token,
        });
    }
    catch (e) {
        console.error('❌ Error starting session:', e.message);
        res.status(500).json({ error: e.message || 'Unknown error' });
    }
});
/**
 * Chat Endpoint
 * User Text -> Gemini -> TTS -> Return text reply + audio
 */
app.post('/api/chat', async (req, res) => {
    try {
        const { text, speed } = req.body;
        if (!text) {
            return res.status(400).json({ error: "Missing text" });
        }
        console.log(`📩 Received chat: "${text}" (speed: ${speed ?? 1.0})`);
        // Ask Gemini
        const reply = await chat(text);
        console.log(`🤖 Gemini reply: "${reply}"`);
        // Generate TTS audio (optional)
        let audio = null;
        try {
            const { textToSpeech } = await import('./tts.js');
            audio = await textToSpeech(reply, speed ?? 1.0);
        }
        catch (ttsErr) {
            console.warn('⚠️ TTS skipped:', ttsErr.message);
        }
        res.json({ reply, audio });
    }
    catch (e) {
        console.error('❌ Chat error:', e.message);
        res.status(500).json({ error: e.message || 'Unknown error' });
    }
});
const PORT = config.PORT;
app.listen(PORT, () => {
    console.log(`🚀 Gateway running on http://localhost:${PORT}`);
});
