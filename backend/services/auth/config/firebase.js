import { cert, initializeApp, getApps } from "firebase-admin/app";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

let credential = null;

if (process.env.FIREBASE_SERVICE_ACCOUNT) {
  try {
    const parsed = typeof process.env.FIREBASE_SERVICE_ACCOUNT === "string"
      ? JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT)
      : process.env.FIREBASE_SERVICE_ACCOUNT;
    credential = cert(parsed);
  } catch (err) {
    console.error("[Firebase Admin] Failed to parse FIREBASE_SERVICE_ACCOUNT env var:", err.message);
  }
}

if (!credential) {
  const localKeyPath = path.resolve(__dirname, "../serviceAccountKey.json");
  if (fs.existsSync(localKeyPath)) {
    try {
      const raw = fs.readFileSync(localKeyPath, "utf-8");
      credential = cert(JSON.parse(raw));
    } catch (err) {
      console.error("[Firebase Admin] Failed to parse local serviceAccountKey.json:", err.message);
    }
  }
}

if (!credential) {
  console.warn("[Firebase Admin Warning] No Firebase Service Account credential found. Authentication may fail.");
}

export const app = getApps().length > 0
  ? getApps()[0]
  : initializeApp(credential ? { credential } : {});