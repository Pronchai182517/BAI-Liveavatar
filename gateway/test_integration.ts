import fetch from 'node-fetch';

const API_URL = 'http://localhost:3001/api';

async function runTest() {
    try {
        console.log('🚀 Starting Integration Test...');

        // 1. Start Session
        console.log('\nPlease wait, requesting new session...');
        const startRes = await fetch(`${API_URL}/start`, { method: 'POST' });
        if (!startRes.ok) {
            const txt = await startRes.text();
            throw new Error(`Start failed: ${startRes.status} ${txt}`);
        }
        const startData = await startRes.json();
        console.log('✅ Session Started:');
        console.log(`   ID: ${startData.session_id}`);
        console.log(`   Token: ${startData.session_token?.substring(0, 10)}...`);

        // 2. Chat
        console.log('\n💬 Sending Chat Message...');
        const chatRes = await fetch(`${API_URL}/chat`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                text: 'ขอหลักธรรมสั้นๆหน่อยครับ',
                session_id: startData.session_id,
                session_token: startData.session_token
            })
        });

        if (!chatRes.ok) {
            const txt = await chatRes.text();
            throw new Error(`Chat failed: ${chatRes.status} ${txt}`);
        }

        const chatData = await chatRes.json();
        console.log('✅ Chat Response Received:');
        console.log(`   Reply: "${chatData.reply}"`);
        console.log(`   Fallback Used: ${chatData.fallback}`);
        if (chatData.audio) {
            console.log(`   Audio Data: ${chatData.audio.length} chars (Base64)`);
        } else {
            console.warn('   ⚠️ No Audio Data received');
        }
        console.log('\n🎉 Test Completed Successfully!');

    } catch (error: any) {
        console.error('\n❌ Test Failed:', error.message);
    }
}

runTest();
