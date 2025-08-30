'use client'

import { useState, useEffect } from 'react'
import { useSession } from '@/contexts/SessionContext'

interface ActiveSession {
  sessionId: string
  userId: string
  createdAt: string
  lastActivity: string
  isActive: boolean
}

export default function SessionMonitor() {
  const { sessionId, isSessionActive } = useSession()
  const [activeSessions, setActiveSessions] = useState<ActiveSession[]>([])
  const [totalSessions, setTotalSessions] = useState(0)
  const [isVisible, setIsVisible] = useState(false)

  useEffect(() => {
    const fetchSessions = async () => {
      try {
        const response = await fetch('/api/sessions')
        const data = await response.json()
        
        if (data.success) {
          setActiveSessions(data.sessions)
          setTotalSessions(data.totalActiveSessions)
        }
      } catch (error) {
        console.warn('Failed to fetch sessions:', error)
      }
    }

    // Fetch sessions every 10 seconds
    const interval = setInterval(fetchSessions, 10000)
    fetchSessions() // Initial fetch

    return () => clearInterval(interval)
  }, [])

  if (!isVisible) {
    return (
      <button
        onClick={() => setIsVisible(true)}
        className="fixed bottom-4 right-4 bg-gray-800 text-white px-3 py-2 rounded-lg text-xs hover:bg-gray-700 transition-colors z-50"
      >
        Sessions: {totalSessions}
      </button>
    )
  }

  return (
    <div className="fixed bottom-4 right-4 bg-white border border-gray-200 rounded-lg shadow-lg p-4 max-w-md z-50">
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-semibold text-gray-900">Active Sessions</h3>
        <button
          onClick={() => setIsVisible(false)}
          className="text-gray-400 hover:text-gray-600"
        >
          ×
        </button>
      </div>
      
      <div className="mb-3">
        <p className="text-xs text-gray-500">
          Your Session: {sessionId.slice(-8)} ({isSessionActive ? 'Active' : 'Inactive'})
        </p>
      </div>

      <div className="max-h-40 overflow-y-auto space-y-2">
        {activeSessions.map((session) => (
          <div
            key={session.sessionId}
            className={`p-2 rounded text-xs ${
              session.sessionId === sessionId 
                ? 'bg-blue-50 border border-blue-200' 
                : 'bg-gray-50'
            }`}
          >
            <div className="font-mono text-xs">
              {session.sessionId.slice(-12)}
            </div>
            <div className="text-gray-600">
              User: {session.userId.slice(0, 8)}...
            </div>
            <div className="text-gray-500">
              Active: {new Date(session.lastActivity).toLocaleTimeString()}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}