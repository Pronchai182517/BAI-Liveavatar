import 'dotenv/config';
const key = process.env.GEMINI_API_KEY;
console.log("Checking key:", key ? "Present" : "Missing");
async function main() {
    try {
        console.log("Listing models via REST...");
        // Note: v1beta is the standard version for Gemini
        const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${key}`);
        const json = await r.json();
        if (!r.ok) {
            console.error("API Error:", json);
        }
        else {
            console.log("Models:", JSON.stringify(json, null, 2));
        }
    }
    catch (e) {
        console.error("List failed:", e.message);
    }
}
main();
