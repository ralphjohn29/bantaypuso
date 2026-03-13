import { initializeApp, getApps, getApp, type FirebaseApp } from "firebase/app";
import { getFirestore, type Firestore } from "firebase/firestore";
import { getAuth, type Auth } from "firebase/auth";

// Firebase configuration from environment variables
const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

// Singleton pattern for Firebase app
let app: FirebaseApp | null = null;
let db: Firestore | null = null;
let auth: Auth | null = null;

/**
 * Get or initialize Firebase app
 */
export function getFirebaseApp(): FirebaseApp {
  if (app) return app;

  const apps = getApps();
  if (apps.length > 0) {
    app = apps[0]!;
    return app;
  }

  app = initializeApp(firebaseConfig);
  return app;
}

/**
 * Get Firestore instance
 */
export function getDb(): Firestore {
  if (db) return db;
  db = getFirestore(getFirebaseApp());
  return db;
}

/**
 * Get Firebase Auth instance
 */
export function getFirebaseAuth(): Auth {
  if (auth) return auth;
  auth = getAuth(getFirebaseApp());
  return auth;
}

// Collection references
export const COLLECTIONS = {
  USERS: "users",
  BP_READINGS: "bp_readings",
  MEDICATIONS: "medications",
  MEALS: "meals",
  BREATHING_SESSIONS: "breathing_sessions",
  CAREGIVERS: "caregivers",
  HEALTH_GUIDELINES: "health_guidelines",
} as const;

// Export for convenience
export { app, db, auth };
