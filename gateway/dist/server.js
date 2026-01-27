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
        let tokenData;
        let sessionData;
        try {
            tokenData = await createSessionToken();
            const { session_id, session_token } = tokenData;
            console.log(`✅ Session created: ${session_id}`);
            // 2. Start Session (FULL mode)
            sessionData = await startSession(session_token);
            const { livekit_url, livekit_client_token } = sessionData;
            console.log(`✅ Session started (FULL mode). LiveKit URL: ${livekit_url}`);
            // 3. Return to frontend
            res.json({
                session_id,
                session_token, // Expose session token so frontend can pass it back for speak() commands
                livekit_url,
                token: livekit_client_token,
                mode: 'ONLINE'
            });
        }
        catch (apiError) {
            console.error('⚠️ LiveAvatar API failed (Offline Mode):', apiError.message);
            // Fallback Mode
            res.json({
                session_id: `fallback-${Date.now()}`,
                session_token: 'fallback-token',
                livekit_url: '',
                token: '',
                mode: 'FALLBACK'
            });
        }
    }
    catch (e) {
        console.error('❌ Error starting session:', e.message);
        res.status(500).json({ error: e.message || 'Unknown error' });
    }
});
/**
 * Chat Endpoint
 * User Text -> Gemini -> LiveAvatar.speak() -> Return text reply
 */
app.post('/api/chat', async (req, res) => {
    try {
        const { text, session_id, session_token } = req.body;
        if (!text)
            return res.status(400).json({ error: "Missing text" });
        if (!session_id || !session_token)
            return res.status(400).json({ error: "Missing session_id or session_token" });
        console.log(`📩 Received chat: "${text}"`);
        // 1. Ask Gemini
        const reply = await chat(text);
        console.log(`🤖 Gemini reply: "${reply}"`);
        // 2. Command Avatar to Speak (Native Voice ID)
        let audioData = null;
        let fallbackUsed = false;
        try {
            const { speak } = await import('./liveavatar.js');
            await speak(session_id, session_token, reply);
            console.log('✅ Sent speak command to LiveAvatar');
        }
        catch (speakError) {
            console.warn('⚠️ Primary Avatar Speak API not available (switching to Fallback TTS):', speakError.message);
            // Fallback: Generate Audio via Google TTS
            try {
                const { textToSpeech } = await import('./tts.js');
                audioData = await textToSpeech(reply);
                fallbackUsed = true;
                console.log('✅ Generated fallback audio via Google TTS');
            }
            catch (ttsError) {
                console.error('❌ Fallback TTS also failed:', ttsError.message);
            }
        }
        res.json({
            reply,
            audio: audioData,
            fallback: fallbackUsed
        });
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
