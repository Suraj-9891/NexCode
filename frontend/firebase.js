import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: "codeeditor-120e9.firebaseapp.com",
  projectId: "codeeditor-120e9",
  storageBucket: "codeeditor-120e9.firebasestorage.app",
  messagingSenderId: "2573341730",
  appId: "1:2573341730:web:b0ebe86753b0ea4f55a67b",
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();