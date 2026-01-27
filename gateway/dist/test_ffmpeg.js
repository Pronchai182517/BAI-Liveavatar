import ffmpeg from 'fluent-ffmpeg';
import ffmpegPath from 'ffmpeg-static';
import { Readable } from 'stream';
import fs from 'fs';
console.log('FFmpeg Path:', ffmpegPath);
if (ffmpegPath) {
    ffmpeg.setFfmpegPath(ffmpegPath);
}
// Create a dummy MP3 buffer (or try to process an empty one to see error)
// A tiny invalid buffer might trigger code 69 or similar
const dummyBuffer = Buffer.from('ASDUMMYDATA');
const inputStream = new Readable();
inputStream.push(dummyBuffer);
inputStream.push(null);
console.log('Starting conversion test...');
ffmpeg(inputStream)
    .inputFormat('mp3')
    .toFormat('s16le')
    .audioChannels(1)
    .audioFrequency(24000)
    .on('error', (err) => {
    console.error('FFmpeg Error:', err);
})
    .on('end', () => {
    console.log('Conversion finished');
})
    .pipe(fs.createWriteStream('test_output.pcm'));
