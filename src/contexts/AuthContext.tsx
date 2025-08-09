'use client'

import { createContext, useContext, useState, useEffect, ReactNode } from 'react'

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
  login: (email: string, password: string) => Promise<void>
  logout: () => void
  updateProfile: (profile: Partial<UserProfile>) => void
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null)
  const [isAuthenticated, setIsAuthenticated] = useState(false)

  useEffect(() => {
    // Load user profile from localStorage or set default
    const savedProfile = localStorage.getItem('userProfile')
    if (savedProfile) {
      try {
        const profile = JSON.parse(savedProfile)
        setUserProfile(profile)
        setIsAuthenticated(true)
      } catch (error) {
        console.error('Failed to load user profile:', error)
      }
    } else {
      // Set default user profile
      const defaultProfile: UserProfile = {
        id: 'user-1',
        displayName: 'User',
        email: 'user@example.com',
        subscription: {
          plan: 'free',
          status: 'active'
        }
      }
      setUserProfile(defaultProfile)
      setIsAuthenticated(true)
      localStorage.setItem('userProfile', JSON.stringify(defaultProfile))
    }
  }, [])

  const login = async (email: string, password: string) => {
    // Mock login - in real app this would call an API
    const profile: UserProfile = {
      id: 'user-1',
      displayName: email.split('@')[0],
      email,
      subscription: {
        plan: 'free',
        status: 'active'
      }
    }
    setUserProfile(profile)
    setIsAuthenticated(true)
    localStorage.setItem('userProfile', JSON.stringify(profile))
  }

  const logout = () => {
    setUserProfile(null)
    setIsAuthenticated(false)
    localStorage.removeItem('userProfile')
  }

  const updateProfile = (updates: Partial<UserProfile>) => {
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
      login,
      logout,
      updateProfile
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