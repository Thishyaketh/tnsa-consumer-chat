'use client'

import Sidebar from '@/components/Sidebar'
import ChatInterface from '@/components/ChatInterface'
import ErrorBoundary from '@/components/ErrorBoundary'
import DebugPanel from '@/components/DebugPanel'
import { ChatProvider } from '@/contexts/ChatContext'
import { AuthProvider } from '@/contexts/AuthContext'
import { GensProvider } from '@/contexts/GensContext'

export default function Home() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <GensProvider>
          <ChatProvider>
            <div className="flex h-screen bg-black text-white overflow-hidden">
              <ErrorBoundary fallback={
                <div className="w-64 bg-[#1a1a1a] border-r border-[#333333] flex items-center justify-center">
                  <p className="text-gray-400 text-sm">Sidebar error</p>
                </div>
              }>
                <Sidebar />
              </ErrorBoundary>
              <ErrorBoundary fallback={
                <div className="flex-1 flex items-center justify-center bg-black">
                  <p className="text-gray-400 text-sm">Chat interface error</p>
                </div>
              }>
                <ChatInterface />
              </ErrorBoundary>
            </div>
            <DebugPanel />
          </ChatProvider>
        </GensProvider>
      </AuthProvider>
    </ErrorBoundary>
  )
}