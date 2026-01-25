// import { sendEvent } from "./livekit.js";
// export function speakHello() {
//   sendEvent({
//     type: "agent.speak",
//     audio: null,
//     text: "สวัสดีโยม อาตมาคือปัญญาประดิษฐ์เพื่อการเรียนรู้พระพุทธศาสนา",
//   });
// }
// src/speak.ts
import { sendEvent } from "./livekit.js";
export function speakHello() {
    sendEvent({
        event_type: "avatar.speak_text",
        text: "สวัสดีโยม อาตมาคือปัญญาประดิษฐ์เพื่อการเรียนรู้พระพุทธศาสนา"
    });
}
