/**
 * LiveAvatar API Client (FULL MODE)
 * Debug-friendly + Production safe
 */

import { config } from "./config.js";

const BASE_URL = "https://api.liveavatar.com";

/* ------------------------------------------------------------------ */
/* TYPES */
/* ------------------------------------------------------------------ */
type ApiResponse<T> = {
  code: number;
  data: T | null;
  message: string;
};

/* ------------------------------------------------------------------ */
/* UTILS */
/* ------------------------------------------------------------------ */
async function parseJson(res: Response) {
  const text = await res.text();
  try {
    return JSON.parse(text);
  } catch {
    throw new Error(`Invalid JSON: ${text}`);
  }
}

/* ------------------------------------------------------------------ */
/* CREATE SESSION TOKEN */
/* ------------------------------------------------------------------ */
export async function createSessionToken() {
  const res = await fetch(`${BASE_URL}/v1/sessions/token`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-API-KEY": config.LIVEAVATAR_API_KEY,
    },
    body: JSON.stringify({
      mode: "FULL", // Changed to FULL mode for simpler text-based speech
      avatar_id: config.AVATAR_ID,
      avatar_persona: {
        language: config.LANGUAGE,
        voice_id: config.VOICE_ID,
      },
      // Only include context_id if it exists
      ...(config.CONTEXT_ID ? { context_id: config.CONTEXT_ID } : {}),
    }),
  });

  const json = (await parseJson(res)) as ApiResponse<{
    session_id: string;
    session_token: string;
  }>;

  console.log("🔎 createSessionToken response:", json);

  if (!res.ok || json.code !== 1000 || !json.data) {
    throw new Error(
      `createSessionToken failed: ${JSON.stringify(json)}`
    );
  }

  return json.data;
}

/* ------------------------------------------------------------------ */
/* START SESSION */
/* ------------------------------------------------------------------ */
export async function startSession(sessionToken: string) {
  const res = await fetch(`${BASE_URL}/v1/sessions/start`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${sessionToken}`,
    },
  });

  const json = (await parseJson(res)) as ApiResponse<{
    livekit_url: string;
    livekit_client_token: string;
    ws_url?: string;
  }>;

  console.log("🔎 startSession response:", json);

  if (!res.ok || json.code !== 1000 || !json.data) {
    throw new Error(
      `startSession failed: ${JSON.stringify(json)}`
    );
  }

  return json.data;
}

/* ------------------------------------------------------------------ */
/* SPEAK */
/* ------------------------------------------------------------------ */
export async function speak(sessionId: string, sessionToken: string, text: string) {
  console.log(`🔊 Speaking: "${text}" on session ${sessionId}`);

  // Using specific session task endpoint with Bearer Token
  // Note: Endpoint typically is /task for sending commands like REPEAT
  const res = await fetch(`${BASE_URL}/v1/sessions/${sessionId}/task`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${sessionToken}`,
    },
    body: JSON.stringify({
      text: text,
      task_type: "REPEAT",
    }),
  });

  const json = (await parseJson(res)) as ApiResponse<any>;

  if (!res.ok || json.code !== 1000) {
    console.error(`❌ Speak failed:`, json);
    throw new Error(`Speak failed: ${JSON.stringify(json)}`);
  }

  return json.data;
}
