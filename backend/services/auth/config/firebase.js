import { cert, initializeApp, getApps } from "firebase-admin/app";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const projectId = process.env.FIREBASE_PROJECT_ID || "codeeditor-120e9";
let credential = null;

// 1. Try FIREBASE_SERVICE_ACCOUNT env var (supports Base64 or raw JSON)
if (process.env.FIREBASE_SERVICE_ACCOUNT) {
  try {
    let raw = process.env.FIREBASE_SERVICE_ACCOUNT.trim();
    if (!raw.startsWith("{")) {
      try {
        raw = Buffer.from(raw, "base64").toString("utf-8");
      } catch {}
    }
    const parsed = typeof raw === "string" ? JSON.parse(raw) : raw;
    if (parsed.private_key && typeof parsed.private_key === "string") {
      parsed.private_key = parsed.private_key.replace(/\\n/g, "\n");
    }
    credential = cert(parsed);
    console.log("[Firebase Admin] Initialized with FIREBASE_SERVICE_ACCOUNT env var");
  } catch (err) {
    console.error("[Firebase Admin] Failed to parse FIREBASE_SERVICE_ACCOUNT env var:", err.message);
  }
}

// 2. Try individual env vars
if (!credential && process.env.FIREBASE_CLIENT_EMAIL && process.env.FIREBASE_PRIVATE_KEY) {
  try {
    credential = cert({
      projectId,
      clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
      privateKey: process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, "\n")
    });
    console.log("[Firebase Admin] Initialized with individual client email and private key");
  } catch (err) {
    console.error("[Firebase Admin] Failed to parse individual firebase credentials:", err.message);
  }
}

// 3. Try local file (for local development)
if (!credential) {
  const localKeyPath = path.resolve(__dirname, "../serviceAccountKey.json");
  if (fs.existsSync(localKeyPath)) {
    try {
      const raw = fs.readFileSync(localKeyPath, "utf-8");
      const parsed = JSON.parse(raw);
      if (parsed.private_key && typeof parsed.private_key === "string") {
        parsed.private_key = parsed.private_key.replace(/\\n/g, "\n");
      }
      credential = cert(parsed);
      console.log("[Firebase Admin] Initialized with local serviceAccountKey.json");
    } catch (err) {
      console.error("[Firebase Admin] Failed to parse local serviceAccountKey.json:", err.message);
    }
  }
}

if (!credential) {
  console.warn(`[Firebase Admin Warning] Running without Service Account cert. Using fallback projectId '${projectId}' for token verification.`);
}

export const app = getApps().length > 0
  ? getApps()[0]
  : initializeApp(credential ? { credential, projectId } : { projectId });