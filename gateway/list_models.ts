import { GoogleGenerativeAI } from "@google/generative-ai";
import { config } from "./src/config.js";

async function listModels() {
    const genAI = new GoogleGenerativeAI(config.GEMINI_API_KEY || "");
    try {
        // Note: listModels is not directly available on genAI instance in some versions, 
        // but usually accessible via direct API call or specific sdks. 
        // The google-generative-ai SDK usually has a way, let's try the standard method if available 
        // or just rely on a simple fetch if I can't find it easily in the type defs in my head.
        // Wait, genAI.getGenerativeModel is the main entry. 
        // Actually, for newer SDKs:
        // const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
        // There isn't a simple "listModels" helper exposed on the top level class in all versions.
        // Let's try to fetch via REST API to be sure, using the key.

        // Using fetch for absolute certainty
        const apiKey = config.GEMINI_API_KEY;
        if (!apiKey) {
            console.error("No API Key found in config");
            return;
        }
        const url = `https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`;
        const response = await fetch(url);
        const data = await response.json();

        if (data.models) {
            console.log("Available Models:");
            data.models.forEach((m: any) => {
                console.log(`- ${m.name.replace('models/', '')} (${m.displayName})`);
                if (m.supportedGenerationMethods) {
                    console.log(`  Methods: ${m.supportedGenerationMethods.join(', ')}`);
                }
            });
        } else {
            console.log("Error or no models found:", JSON.stringify(data, null, 2));
        }

    } catch (error) {
        console.error("Error listing models:", error);
    }
}

listModels();
