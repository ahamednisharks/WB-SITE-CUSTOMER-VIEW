/**
 * Firebase's Google sign-in. Large, so only lib/auth.ts loads it, and only
 * once someone opens the account panel or has signed in before.
 */

import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider, signInWithPopup } from "firebase/auth";

const app = initializeApp({
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
});

export const auth = getAuth(app);

const google = new GoogleAuthProvider();
// Always offer the choice of account, so a shared phone doesn't reuse the last one.
google.setCustomParameters({ prompt: "select_account" });

export const openGoogleSignIn = () => signInWithPopup(auth, google);
