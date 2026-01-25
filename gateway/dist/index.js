// src/index.ts
import express from "express";
import cors from "cors";
import { createSessionToken, startSession } from "./liveavatar.js";
const app = express();
app.use(cors());
app.use(express.json());
app.get("/health", (_, res) => {
    res.json({ ok: true });
});
app.get("/api/liveavatar/session", async (_, res) => {
    try {
        const { sessionId } = await createSessionToken();
        const livekit = await startSession(sessionId);
        res.json({
            livekit_url: livekit.livekitUrl,
            livekit_token: livekit.livekitToken,
        });
    }
    catch (err) {
        console.error("Gateway error:", err.message);
        res.status(500).json({
            error: "LiveAvatar session failed",
            detail: err.message,
        });
    }
});
const PORT = 3001;
app.listen(PORT, () => {
    console.log(`🚀 Gateway running on http://localhost:${PORT}`);
});
