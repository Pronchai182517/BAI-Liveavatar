import fs from "fs";
import textToSpeech from "@google-cloud/text-to-speech";

const client = new textToSpeech.TextToSpeechClient();

async function test() {
    const [res] = await client.synthesizeSpeech({
        input: { text: "สวัสดีครับ ระบบ Text to Speech ทำงานเรียบร้อยแล้ว" },
        voice: {
            languageCode: "th-TH",
            ssmlGender: "FEMALE",
        },
        audioConfig: {
            audioEncoding: "MP3",
        },
    });

    fs.writeFileSync("test.mp3", res.audioContent);
    console.log("✅ TTS SUCCESS: test.mp3");
}

test();
