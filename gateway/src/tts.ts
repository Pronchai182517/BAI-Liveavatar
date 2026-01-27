/**
 * Text-to-Speech Service using Google Cloud TTS
 * Generates PCM 16-bit 24kHz audio for LiveAvatar
 */
import { TextToSpeechClient } from '@google-cloud/text-to-speech';
const client = new TextToSpeechClient();

/**
 * Convert text to PCM audio (base64 encoded)
 * @param text - Text to convert to speech
 * @param speed - Speaking rate (0.25 to 4.0, default 1.0)
 * @returns Base64-encoded Audio (MP3)
 */
export async function textToSpeech(text: string, speed: number = 1.0): Promise<string> {
    try {
        // Clamp speed to valid range
        const speakingRate = Math.max(0.25, Math.min(4.0, speed));
        console.log(`🎙️ Converting text to speech (speed: ${speakingRate}x): "${text.substring(0, 50)}..."`);

        const request = {
            input: { text },
            voice: {
                languageCode: 'th-TH',
                name: 'th-TH-Chirp3-HD-Puck', // Male voice
                ssmlGender: 'MALE' as const,
            },
            audioConfig: {
                audioEncoding: 'MP3' as const,
                speakingRate,
            },
        };

        const [response] = await client.synthesizeSpeech(request);

        if (!response.audioContent) {
            throw new Error('No audio content received from TTS');
        }

        // Convert to base64
        const audioBuffer = Buffer.from(response.audioContent);
        const base64Audio = audioBuffer.toString('base64');

        console.log(`✅ TTS generated ${audioBuffer.length} bytes (${base64Audio.length} base64 chars)`);
        return base64Audio;
    } catch (error: any) {
        console.error('❌ TTS Error:', error.message);
        // Do not rethrow to avoid crashing, just return null handling in caller? 
        // Caller expects string, so we throw.
        throw error;
    }
}

/**
 * Check if Google Cloud credentials are configured
 */
export function isTTSConfigured(): boolean {
    return !!process.env.GOOGLE_APPLICATION_CREDENTIALS;
}
