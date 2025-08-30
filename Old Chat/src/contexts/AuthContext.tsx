'use client'

import { createContext, useContext, useState, useEffect, ReactNode } from 'react'
import { auth, googleProvider } from '@/lib/firebase'
import { onAuthStateChanged, signInWithPopup, signInWithRedirect, getRedirectResult, signOut, User, createUserWithEmailAndPassword, signInWithEmailAndPassword, sendPasswordResetEmail, updateProfile, signInWithCredential, GoogleAuthProvider } from 'firebase/auth'
import { Capacitor } from '@capacitor/core';
import { GoogleAuth } from '@codetrix-studio/capacitor-google-auth';

interface UserProfile {
  id: string
  displayName: string
  email: string
  subscription: {
    plan: 'free' | 'premium'
    status: 'active' | 'inactive'
  }
}

interface AuthContextType {
  userProfile: UserProfile | null
  isAuthenticated: boolean
  loading: boolean
  loginWithGoogle: () => Promise<void>
  loginWithEmail: (email: string, password: string) => Promise<void>
  signUpWithEmail: (email: string, password: string, displayName: string) => Promise<void>
  resetPassword: (email: string) => Promise<void>
  logout: () => void
  updateUserProfile: (profile: Partial<UserProfile>) => void
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null)
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (Capacitor.isNativePlatform()) {
      GoogleAuth.initialize();
    }
    // On web, finalize redirect-based sign-in if present
    if (typeof window !== 'undefined' && !Capacitor.isNativePlatform()) {
      getRedirectResult(auth).catch(() => {});
    }
    const unsub = onAuthStateChanged(auth, (fbUser: User | null) => {
      if (fbUser) {
        const profile: UserProfile = {
          id: fbUser.uid,
          displayName: fbUser.displayName || fbUser.email?.split('@')[0] || 'User',
          email: fbUser.email || 'unknown',
          subscription: { plan: 'free', status: 'active' },
        }
        setUserProfile(profile)
        setIsAuthenticated(true)
        try { localStorage.setItem('userProfile', JSON.stringify(profile)) } catch {}
      } else {
        setUserProfile(null)
        setIsAuthenticated(false)
        try { localStorage.removeItem('userProfile') } catch {}
      }
      setLoading(false)
    })
    return () => unsub()
  }, [])

  const loginWithGoogle = async () => {
    if (Capacitor.isNativePlatform()) {
      try {
        const user = await GoogleAuth.signIn();
        const credential = GoogleAuthProvider.credential(user.authentication.idToken);
        await signInWithCredential(auth, credential);
      } catch (error) {
        console.error('Google Sign-In Error', error);
      }
    } else {
      try {
        await signInWithPopup(auth, googleProvider);
      } catch (e) {
        // Fallback for popup blockers or embedded browsers
        await signInWithRedirect(auth, googleProvider);
      }
    }
  }

  const loginWithEmail = async (email: string, password: string) => {
    await signInWithEmailAndPassword(auth, email, password)
  }

  const signUpWithEmail = async (email: string, password: string, displayName: string) => {
    const result = await createUserWithEmailAndPassword(auth, email, password)
    if (result.user) {
      await updateProfile(result.user, { displayName })
    }
  }

  const resetPassword = async (email: string) => {
    await sendPasswordResetEmail(auth, email)
  }

  const logout = () => {
    signOut(auth).catch(() => {})
  }

  const updateUserProfile = (updates: Partial<UserProfile>) => {
    if (userProfile) {
      const updatedProfile = { ...userProfile, ...updates }
      setUserProfile(updatedProfile)
      localStorage.setItem('userProfile', JSON.stringify(updatedProfile))
    }
  }

  return (
    <AuthContext.Provider value={{
      userProfile,
      isAuthenticated,
      loading,
      loginWithGoogle,
      loginWithEmail,
      signUpWithEmail,
      resetPassword,
      logout,
      updateUserProfile
    }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}