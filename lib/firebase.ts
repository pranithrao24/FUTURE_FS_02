import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyCb4O7Bsdwm2OgQgnQp5ltxTkY1JMFS1FM",
  authDomain: "future-fs-02-ea7e6.firebaseapp.com",
  projectId: "future-fs-02-ea7e6",
  storageBucket: "future-fs-02-ea7e6.firebasestorage.app",
  messagingSenderId: "113312795201",
  appId: "1:113312795201:web:3c35c2c188a441c558d4c0",
  measurementId: "G-XGESQ999N8",
};

const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();

export const auth = getAuth(app);
export const db = getFirestore(app);

export default app;