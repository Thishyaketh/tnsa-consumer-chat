'use client'

import Sidebar from '@/components/Sidebar'
import ChatInterface from '@/components/ChatInterface'
import ErrorBoundary from '@/components/ErrorBoundary'
import DebugPanel from '@/components/DebugPanel'
import AuthPage from '@/components/AuthPage'
import { ChatProvider } from '@/contexts/ChatContext'
import { useAuth } from '@/contexts/AuthContext'
import { GensProvider } from '@/contexts/GensContext'
import { SessionProvider } from '@/contexts/SessionContext'

function AppContent() {
  const { isAuthenticated, loading } = useAuth()

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-white">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-black/20 border-t-black rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    )
  }

  if (!isAuthenticated) {
    return <AuthPage />
  }

  return (
    <SessionProvider>
      <GensProvider>
        <ChatProvider>
                    <div className="flex flex-col md:flex-row h-screen bg-white text-[#1A1A1A] overflow-hidden relative">
      {/* Subtle background removed for pure monochrome */}
      <div className="absolute inset-0 opacity-0 pointer-events-none"></div>
            <ErrorBoundary fallback={
              <div className="w-64 bg-white border-r border-gray-200 flex items-center justify-center">
                <p className="text-gray-500 text-sm">Sidebar error</p>
              </div>
            }>
              <Sidebar />
            </ErrorBoundary>
            <ErrorBoundary fallback={
              <div className="flex-1 flex items-center justify-center bg-white">
                <p className="text-gray-500 text-sm">Chat interface error</p>
              </div>
            }>
              <ChatInterface />
            </ErrorBoundary>
          </div>
          <DebugPanel />
        </ChatProvider>
      </GensProvider>
    </SessionProvider>
  )
}

export default function Home() {
  return (
    <ErrorBoundary>
      <AppContent />
    </ErrorBoundary>
  )
}