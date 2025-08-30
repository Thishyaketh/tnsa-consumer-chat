'use client'

import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react'
import { useAuth } from './AuthContext'

export interface SessionData {
  sessionId: string
  userId: string
  createdAt: string
  lastActivity: string
  isActive: boolean
}

interface SessionContextType {
  sessionId: string
  isSessionActive: boolean
  refreshSession: () => void
  endSession: () => void
}

const SessionContext = createContext<SessionContextType | undefined>(undefined)

// Generate a unique session ID
function generateSessionId(): string {
  return `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
}

// Generate a unique user ID for anonymous users
function generateAnonymousUserId(): string {
  return `anon_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
}

export function SessionProvider({ children }: { children: React.ReactNode }) {
  const { userProfile, isAuthenticated } = useAuth()
  const [sessionId, setSessionId] = useState<string>('')
  const [isSessionActive, setIsSessionActive] = useState(false)

  // Initialize session
  const initializeSession = useCallback(async () => {
    const newSessionId = generateSessionId()
    const userId = isAuthenticated && userProfile ? userProfile.id : generateAnonymousUserId()
    
    const sessionData: SessionData = {
      sessionId: newSessionId,
      userId,
      createdAt: new Date().toISOString(),
      lastActivity: new Date().toISOString(),
      isActive: true
    }

    // Store session data locally
    const sessionKey = `session_${userId}`
    try {
      localStorage.setItem(sessionKey, JSON.stringify(sessionData))
      localStorage.setItem('currentSessionId', newSessionId)
    } catch (error) {
      console.warn('Failed to store session data locally:', error)
    }

    // Register session with API
    try {
      await fetch('/api/sessions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'create',
          sessionId: newSessionId,
          userId
        })
      })
    } catch (error) {
      console.warn('Failed to register session with API:', error)
    }

    setSessionId(newSessionId)
    setIsSessionActive(true)

    console.log('🚀 New session initialized:', newSessionId, 'for user:', userId)
  }, [isAuthenticated, userProfile])

  // Refresh session activity
  const refreshSession = useCallback(async () => {
    if (!sessionId) return

    const userId = isAuthenticated && userProfile ? userProfile.id : 'anonymous'
    const sessionKey = `session_${userId}`
    
    // Update local storage
    try {
      const existingData = localStorage.getItem(sessionKey)
      if (existingData) {
        const sessionData: SessionData = JSON.parse(existingData)
        sessionData.lastActivity = new Date().toISOString()
        localStorage.setItem(sessionKey, JSON.stringify(sessionData))
      }
    } catch (error) {
      console.warn('Failed to refresh session locally:', error)
    }

    // Update API
    try {
      await fetch('/api/sessions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'update',
          sessionId,
          userId
        })
      })
    } catch (error) {
      console.warn('Failed to refresh session with API:', error)
    }
  }, [sessionId, isAuthenticated, userProfile])

  // End session
  const endSession = useCallback(async () => {
    if (!sessionId) return

    const userId = isAuthenticated && userProfile ? userProfile.id : 'anonymous'
    const sessionKey = `session_${userId}`
    
    // Update local storage
    try {
      const existingData = localStorage.getItem(sessionKey)
      if (existingData) {
        const sessionData: SessionData = JSON.parse(existingData)
        sessionData.isActive = false
        localStorage.setItem(sessionKey, JSON.stringify(sessionData))
      }
      localStorage.removeItem('currentSessionId')
    } catch (error) {
      console.warn('Failed to end session locally:', error)
    }

    // Update API
    try {
      await fetch('/api/sessions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'end',
          sessionId,
          userId
        })
      })
    } catch (error) {
      console.warn('Failed to end session with API:', error)
    }

    setIsSessionActive(false)
    console.log('🔚 Session ended:', sessionId)
  }, [sessionId, isAuthenticated, userProfile])

  // Initialize session on mount or auth change
  useEffect(() => {
    initializeSession()
  }, [initializeSession])

  // Auto-refresh session every 30 seconds
  useEffect(() => {
    if (!isSessionActive) return

    const interval = setInterval(() => {
      refreshSession()
    }, 30000) // 30 seconds

    return () => clearInterval(interval)
  }, [isSessionActive, refreshSession])

  // End session on page unload
  useEffect(() => {
    const handleBeforeUnload = () => {
      endSession()
    }

    window.addEventListener('beforeunload', handleBeforeUnload)
    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload)
      endSession()
    }
  }, [endSession])

  // Activity tracking - refresh session on user interaction
  useEffect(() => {
    const handleActivity = () => {
      if (isSessionActive) {
        refreshSession()
      }
    }

    const events = ['mousedown', 'mousemove', 'keypress', 'scroll', 'touchstart', 'click']
    events.forEach(event => {
      document.addEventListener(event, handleActivity, { passive: true })
    })

    return () => {
      events.forEach(event => {
        document.removeEventListener(event, handleActivity)
      })
    }
  }, [isSessionActive, refreshSession])

  const value = useMemo<SessionContextType>(() => ({
    sessionId,
    isSessionActive,
    refreshSession,
    endSession
  }), [sessionId, isSessionActive, refreshSession, endSession])

  return (
    <SessionContext.Provider value={value}>
      {children}
    </SessionContext.Provider>
  )
}

export function useSession() {
  const context = useContext(SessionContext)
  if (context === undefined) {
    throw new Error('useSession must be used within a SessionProvider')
  }
  return context
}