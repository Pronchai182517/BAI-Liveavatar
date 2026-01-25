export class ConversationMemory {
    recent = [];
    summary = "";
    add(role, content) {
        this.recent.push({ role, content });
        if (this.recent.length > 8) {
            this.recent.shift();
        }
    }
    buildPrompt(userText) {
        const history = this.recent
            .map(m => `${m.role === "user" ? "ผู้เรียน" : "พระอาจารย์"}: ${m.content}`)
            .join("\n");
        return `
บทสนทนาที่ผ่านมา (สรุป):
${this.summary || "ยังไม่มี"}

บทสนทนาล่าสุด:
${history}

คำถามใหม่:
ผู้เรียน: ${userText}

ตอบในบทบาท "พระอาจารย์" ใช้ภาษาสุภาพ เมตตา ลึกซึ้ง เข้าใจง่าย
`;
    }
    async updateSummary(llm) {
        const text = this.recent.map(m => `${m.role}: ${m.content}`).join("\n");
        this.summary = await llm(`
สรุปบทสนทนาธรรมะต่อไปนี้ให้สั้น กระชับ แต่คงสาระ:
${text}
`);
    }
}
