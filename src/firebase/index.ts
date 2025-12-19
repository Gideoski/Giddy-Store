'use client';

import { firebaseConfig } from '@/firebase/config';
import { initializeApp, getApps, getApp, type FirebaseApp } from 'firebase/app';
import { getAuth, type Auth } from 'firebase/auth';
import { getFirestore, type Firestore } from 'firebase/firestore';

// This will be a singleton instance of the initialized Firebase services.
let firebaseServices: { firebaseApp: FirebaseApp; auth: Auth; firestore: Firestore; } | null = null;

// A simpler, more robust initialization function.
export function initializeFirebase() {
  if (firebaseServices) {
    return firebaseServices;
  }

  let app: FirebaseApp;
  if (!getApps().length) {
    try {
      // In a deployed Firebase App Hosting environment, this will succeed.
      app = initializeApp();
    } catch (e) {
      // In a local environment or if auto-init fails, fall back to the config object.
      app = initializeApp(firebaseConfig);
    }
  } else {
    // If an app is already initialized, get it.
    app = getApp();
  }

  const auth = getAuth(app);
  const firestore = getFirestore(app);

  firebaseServices = { firebaseApp: app, auth, firestore };
  return firebaseServices;
}


export * from './provider';
export * from './client-provider';
export * from './firestore/use-collection';
export * from './firestore/use-doc';
export * from './non-blocking-updates';
export * from './non-blocking-login';
export * from './errors';
export * from './error-emitter';