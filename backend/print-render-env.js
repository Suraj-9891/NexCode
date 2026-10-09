import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

console.log("===============================================================");
console.log("   NEXCODE RENDER DASHBOARD ENVIRONMENT VARIABLES");
console.log("===============================================================\n");

const keyPath = path.resolve(__dirname, "./services/auth/serviceAccountKey.json");
let base64Account = "";
let minifiedAccount = "";
let projectId = "codeeditor-120e9";

if (fs.existsSync(keyPath)) {
  try {
    const raw = fs.readFileSync(keyPath, "utf-8");
    const json = JSON.parse(raw);
    projectId = json.project_id || projectId;
    minifiedAccount = JSON.stringify(json);
    base64Account = Buffer.from(minifiedAccount).toString("base64");
  } catch (e) {
    console.error("Error reading serviceAccountKey.json:", e.message);
  }
}

console.log("Copy and paste these Key/Value pairs into your Render Web Service:");
console.log("Dashboard -> Environment -> Environment Variables\n");

console.log("1. NODE_ENV");
console.log("   Value: production\n");

console.log("2. FIREBASE_PROJECT_ID");
console.log(`   Value: ${projectId}\n`);

if (base64Account) {
  console.log("3. FIREBASE_SERVICE_ACCOUNT (Base64 - Recommended, avoids multiline parsing issues)");
  console.log(`   Value: ${base64Account}\n`);
}

console.log("4. MONGODB_URI");
console.log("   Value: mongodb+srv://surajkrstm4002_db_user:junBBQFZCzUvI2qc@cluster0.wutyigp.mongodb.net/auth\n");

console.log("5. FRONTEND_URL");
console.log("   Value: https://your-nexcode-frontend.vercel.app (Replace with your actual Vercel domain)\n");

console.log("6. REDIS_URL (Optional - free Redis from upstash.com)");
console.log("   Value: rediss://default:...@...upstash.io:6379");
console.log("   (If omitted, NexCode will automatically use an in-memory fallback)\n");

console.log("===============================================================");
