
import 'dotenv/config';
import path from 'path';

console.log("CWD:", process.cwd());
console.log("Env path:", path.resolve(process.cwd(), '.env'));
console.log("GEMINI_API_KEY from process.env:", process.env.GEMINI_API_KEY);
