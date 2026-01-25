/**
 * WebSocket Manager for LiveAvatar CUSTOM Mode
 * Handles connection lifecycle and event communication
 */

import WebSocket from 'ws';

interface SessionConnection {
    ws: WebSocket;
    sessionId: string;
    isReady: boolean;
}

class WebSocketManager {
    private connections: Map<string, SessionConnection> = new Map();

    /**
     * Connect to LiveAvatar WebSocket for a session
     */
    async connect(sessionId: string, wsUrl: string): Promise<void> {
        return new Promise((resolve, reject) => {
            console.log(`🔌 Connecting to WebSocket for session ${sessionId}...`);

            const ws = new WebSocket(wsUrl);
            let resolved = false;

            ws.on('open', () => {
                console.log(`✅ WebSocket connected for session ${sessionId}`);
                this.connections.set(sessionId, {
                    ws,
                    sessionId,
                    isReady: true, // Mark as ready immediately on connection
                });

                // Resolve immediately on open - don't wait for state_updated
                if (!resolved) {
                    resolved = true;
                    resolve();
                }
            });

            ws.on('message', (data: WebSocket.Data) => {
                try {
                    const event = JSON.parse(data.toString());
                    this.handleServerEvent(sessionId, event);

                    // Update ready state if we receive "connected" event
                    if (event.type === 'session.state_updated' && event.state === 'connected') {
                        const conn = this.connections.get(sessionId);
                        if (conn) {
                            conn.isReady = true;
                        }
                    }
                } catch (e) {
                    console.error('Failed to parse WebSocket message:', e);
                }
            });

            ws.on('error', (error) => {
                console.error(`❌ WebSocket error for session ${sessionId}:`, error);
                if (!resolved) {
                    resolved = true;
                    reject(error);
                }
            });

            ws.on('close', () => {
                console.log(`🔌 WebSocket closed for session ${sessionId}`);
                this.connections.delete(sessionId);
            });

            // Timeout after 30 seconds
            setTimeout(() => {
                if (!resolved) {
                    resolved = true;
                    reject(new Error('WebSocket connection timeout'));
                }
            }, 30000);
        });
    }

    /**
     * Send agent.speak event with base64 audio
     */
    async speak(sessionId: string, audioBase64: string): Promise<void> {
        const conn = this.connections.get(sessionId);

        if (!conn) {
            throw new Error(`No WebSocket connection for session ${sessionId}`);
        }

        if (!conn.isReady) {
            throw new Error(`WebSocket not ready for session ${sessionId}`);
        }

        const event = {
            type: 'agent.speak',
            audio: audioBase64,
        };

        console.log(`🔊 Sending agent.speak event (${audioBase64.length} bytes)`);
        conn.ws.send(JSON.stringify(event));
    }

    /**
     * Signal end of speaking
     */
    async speakEnd(sessionId: string, eventId?: string): Promise<void> {
        const conn = this.connections.get(sessionId);

        if (!conn) {
            throw new Error(`No WebSocket connection for session ${sessionId}`);
        }

        const event = {
            type: 'agent.speak_end',
            event_id: eventId || Date.now().toString(),
        };

        conn.ws.send(JSON.stringify(event));
    }

    /**
     * Interrupt any ongoing speech
     */
    async interrupt(sessionId: string): Promise<void> {
        const conn = this.connections.get(sessionId);

        if (!conn) {
            throw new Error(`No WebSocket connection for session ${sessionId}`);
        }

        const event = {
            type: 'agent.interrupt',
        };

        conn.ws.send(JSON.stringify(event));
    }

    /**
     * Handle server events from LiveAvatar
     */
    private handleServerEvent(sessionId: string, event: any): void {
        console.log(`📨 Server event [${sessionId}]:`, event.type);

        switch (event.type) {
            case 'session.state_updated':
                console.log(`   State: ${event.state}`);
                break;
            case 'agent.speak_started':
                console.log(`   Avatar started speaking (event_id: ${event.event_id})`);
                break;
            case 'agent.speak_ended':
                console.log(`   Avatar finished speaking (event_id: ${event.event_id})`);
                break;
            default:
                console.log(`   Data:`, event);
        }
    }

    /**
     * Disconnect and cleanup
     */
    disconnect(sessionId: string): void {
        const conn = this.connections.get(sessionId);

        if (conn) {
            conn.ws.close();
            this.connections.delete(sessionId);
            console.log(`🔌 Disconnected session ${sessionId}`);
        }
    }

    /**
     * Check if session is connected and ready
     */
    isReady(sessionId: string): boolean {
        return this.connections.get(sessionId)?.isReady || false;
    }
}

// Singleton instance
export const wsManager = new WebSocketManager();
