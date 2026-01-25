import WebSocket from "ws";
let socket = null;
/**
 * Connect to LiveAvatar Custom Mode WebSocket
 */
export function connectLiveAvatar(wsUrl) {
    return new Promise((resolve, reject) => {
        socket = new WebSocket(wsUrl);
        socket.on("open", () => {
            console.log("✅ Connected to LiveAvatar WebSocket");
            resolve();
        });
        socket.on("message", (data) => {
            const msg = typeof data === "string"
                ? data
                : data.toString("utf-8");
            console.log("📩 EVENT:", msg);
        });
        socket.on("error", (err) => {
            console.error("❌ WebSocket error:", err);
            reject(err);
        });
        socket.on("close", (code, reason) => {
            console.log(`❌ WebSocket closed (code=${code}) reason=${reason.toString()}`);
            socket = null;
        });
    });
}
/**
 * Send Custom Mode command event to LiveAvatar
 */
export function sendEvent(event) {
    if (!socket || socket.readyState !== WebSocket.OPEN) {
        throw new Error("WebSocket is not connected");
    }
    socket.send(JSON.stringify(event));
}
