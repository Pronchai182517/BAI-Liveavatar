import { SpeechClient } from "@google-cloud/speech";
import { PassThrough } from "stream";
const client = new SpeechClient();
export function createThaiSTTStream(onTranscript) {
    const audioStream = new PassThrough();
    const request = {
        config: {
            encoding: "LINEAR16",
            sampleRateHertz: 16000,
            languageCode: "th-TH",
            enableAutomaticPunctuation: true,
            model: "latest_long",
        },
        interimResults: true,
    };
    const recognizeStream = client
        .streamingRecognize(request)
        .on("error", console.error)
        .on("data", (data) => {
        const result = data.results?.[0];
        if (!result)
            return;
        const text = result.alternatives?.[0]?.transcript;
        if (text) {
            onTranscript(text, result.isFinal ?? false);
        }
    });
    audioStream.pipe(recognizeStream);
    return audioStream;
}
