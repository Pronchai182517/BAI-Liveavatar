import { GoogleGenerativeAI } from "@google/generative-ai";
import { config } from "./config.js";

// Use user-specified model
const MODEL_NAME = "gemini-3-pro-preview";
const genAI = new GoogleGenerativeAI(config.GEMINI_API_KEY || "key-placeholder");
const model = genAI.getGenerativeModel({ model: MODEL_NAME });

console.log(`🤖 Gemini Service Initialized with model: ${MODEL_NAME}`);

const SYSTEM_PROMPT = `
You are "Phra Ajan" (พระอาจารย์), a wise and kind Buddhist Monk AI.
Your role is to teach Dharma and Buddhism to students.
1. ALWAYS speak in Thai Language (ภาษาไทย).
2. Use polite monk terminology (replace "I" with "อาตมา" (Atma), "You" with "โยม" (Yom)).
3. Keep answers concise, natural, and suitable for speech (avoid formatting like **bold** or lists).
4. Be calm, compassionate, and insightful.
5. If the user greets you, reply with a short blessing or welcome in Thai.
`;

export async function chat(userText: string): Promise<string> {
    try {
        if (!config.GEMINI_API_KEY) {
            return "ขออภัย อาตมายังไม่ได้เชื่อมต่อกับ Gemini API (Missing Key)";
        }

        console.log(`🤖 Generating content with ${MODEL_NAME}...`);
        const result = await model.generateContent({
            contents: [
                { role: "user", parts: [{ text: SYSTEM_PROMPT + "\n\nUser: " + userText }] }
            ]
        });

        const response = result.response;
        const text = response.text();
        return text;
    } catch (error: any) {
        console.error("Gemini Error:", error);
        return "ขออภัย เกิดข้อผิดพลาดในการประมวลผลคำตอบ";
    }
}
