'use client'

import { initializeApp, getApps, getApp } from 'firebase/app'
import { getAnalytics, isSupported } from 'firebase/analytics'
import { getAuth, GoogleAuthProvider } from 'firebase/auth'

// Prefer env vars if present; otherwise fallback to provided production config
const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY || 'AIzaSyAAe3QTbMgWLYFV-Q5krs_8-WQoJPJUOeQ',
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN || 'tnsaai-genschat.firebaseapp.com',
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || 'tnsaai-genschat',
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET || 'tnsaai-genschat.firebasestorage.app',
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || '354168800277',
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID || '1:354168800277:web:cf1711d9bb2ab5cdb27a1c',
  measurementId: process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID || 'G-KBM4ERQ1KT'
}

const app = !getApps().length ? initializeApp(firebaseConfig) : getApp()

// Initialize analytics in browser only
if (typeof window !== 'undefined') {
  isSupported().then((supported) => {
    if (supported) {
      try {
        getAnalytics(app)
      } catch {}
    }
  })
}

const auth = getAuth(app)
const googleProvider = new GoogleAuthProvider()
// Ensure account chooser appears and avoids silent account selection issues
googleProvider.setCustomParameters({ prompt: 'select_account' })

export { app as firebaseApp, auth, googleProvider }


