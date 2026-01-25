
import 'dotenv/config'; // Explicitly load .env
import { GoogleGenerativeAI } from "@google/generative-ai";
import { TextToSpeechClient } from '@google-cloud/text-to-speech';
import { config } from './config.js';

import path from 'path';
import fs from 'fs';

// INLINE FIX
const localCreds = path.resolve(process.cwd(), 'google-credentials.json');
if (fs.existsSync(localCreds)) {
    console.log(`🔧 [INLINE] Fixing GOOGLE_APPLICATION_CREDENTIALS to: ${localCreds}`);
    process.env.GOOGLE_APPLICATION_CREDENTIALS = localCreds;
}

async function runTest() {
    console.log("=== STARTING DIAGNOSTIC TEST ===");

    // 1. Check Env Vars
    console.log("Checking Environment Variables:");
    console.log(`Key length: ${process.env.GEMINI_API_KEY?.length || 0}`);
    console.log(`- process.env.GEMINI_API_KEY: ${process.env.GEMINI_API_KEY ? 'Set' : 'MISSING'}`);
    console.log(`- config.GEMINI_API_KEY: ${config.GEMINI_API_KEY ? 'Set' : 'MISSING'}`);
    console.log(`- GOOGLE_APPLICATION_CREDENTIALS: ${process.env.GOOGLE_APPLICATION_CREDENTIALS}`);

    console.log("\n--- Testing Gemini ---");
    const modelName = "gemini-2.5-flash"; // Testing the model name in gemini.ts
    try {
        const apiKey = process.env.GEMINI_API_KEY || config.GEMINI_API_KEY;
        if (!apiKey) throw new Error("GEMINI_API_KEY is missing");

        const genAI = new GoogleGenerativeAI(apiKey);
        const model = genAI.getGenerativeModel({ model: modelName });

        console.log(`Sending 'Hello' to model '${modelName}'...`);
        const result = await model.generateContent("Hello friend");
        const response = result.response.text();
        console.log("✅ Gemini Success! Response:", response.substring(0, 50) + "...");
    } catch (error: any) {
        console.error("❌ Gemini Failed:", error.message);
    }

    // 3. Test TTS
    console.log("\n--- Testing TTS ---");
    try {
        if (!process.env.GOOGLE_APPLICATION_CREDENTIALS) {
            console.warn("⚠️ GOOGLE_APPLICATION_CREDENTIALS is missing. TTS will strictly rely on default auth (gcloud auth application-default login).");
        }

        const client = new TextToSpeechClient();
        console.log("TTS Client initialized. sending request...");

        const request = {
            input: { text: "สวัสดีครับ ทดสอบภาษาไทย" },
            voice: { languageCode: 'th-TH', ssmlGender: 'MALE' as const },
            audioConfig: { audioEncoding: 'MP3' as const }, // Use MP3 for simple test
        };

        const [response] = await client.synthesizeSpeech(request);
        if (response.audioContent) {
            console.log(`✅ TTS Success! Received ${response.audioContent.length} bytes.`);
        } else {
            console.error("❌ TTS Request succeeded but returned no audio content.");
        }

    } catch (error: any) {
        console.error("❌ TTS Failed:", error.message);
        if (error.message.includes("Could not load the default credentials")) {
            console.error("  -> HINT: You need to set GOOGLE_APPLICATION_CREDENTIALS to a json key path.");
        }
    }

    console.log("\n=== END DIAGNOSTIC TEST ===");
}

runTest();
