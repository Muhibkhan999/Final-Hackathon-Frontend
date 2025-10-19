// src/firebase.js - Firebase only (Google Sign-In)
import { initializeApp, getApps } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { getAnalytics, isSupported } from 'firebase/analytics';

// Firebase web app config (provided snippet)
const firebaseConfig = {
  apiKey: "AIzaSyCbcT2Dbv_gGvejEraqEmTRpjWfP_INZo0",
  authDomain: "first-project-ed208.firebaseapp.com",
  projectId: "first-project-ed208",
  storageBucket: "first-project-ed208.firebasestorage.app",
  messagingSenderId: "724413631751",
  appId: "1:724413631751:web:4bac7ed9cd9c80212a89a2",
  measurementId: "G-6HJ83XTGP7"
};

// Initialize Firebase app once
export const firebaseApp = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);
export const firebaseAuth = getAuth(firebaseApp);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });
let analyticsInstance = null;
try {
  if (typeof window !== 'undefined') {
    analyticsInstance = getAnalytics(firebaseApp);
  }
} catch (e) {}
export const analytics = analyticsInstance;