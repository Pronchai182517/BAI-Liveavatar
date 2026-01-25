import speech from "@google-cloud/speech";
const client = new speech.SpeechClient();
export async function transcribeGoogle(audioBuffer) {
    const [response] = await client.recognize({
        config: {
            encoding: "WEBM_OPUS",
            sampleRateHertz: 48000,
            languageCode: "th-TH",
            model: "latest_long",
        },
        audio: {
            content: audioBuffer.toString("base64"),
        },
    });
    return response.results
        ?.map(r => r.alternatives?.[0].transcript)
        .join(" ");
}
