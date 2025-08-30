'use client'

import { useState, useEffect } from 'react'
import { useChat } from '@/contexts/ChatContext'

const DebugPanel: React.FC = () => {
  const { chatSessions, currentChatId, messages } = useChat()
  const [isOpen, setIsOpen] = useState(false)
  const [localStorageData, setLocalStorageData] = useState<any>(null)

  useEffect(() => {
    const updateLocalStorageData = () => {
      try {
        const chatHistory = localStorage.getItem('chatHistory')
        const currentId = localStorage.getItem('currentChatId')
        setLocalStorageData({
          chatHistory: chatHistory ? JSON.parse(chatHistory) : null,
          currentChatId: currentId
        })
      } catch (error) {
        setLocalStorageData({ error: error instanceof Error ? error.message : 'Unknown error' })
      }
    }

    updateLocalStorageData()
    const interval = setInterval(updateLocalStorageData, 1000)

    return () => clearInterval(interval)
  }, [chatSessions, currentChatId, messages])

  if (process.env.NODE_ENV !== 'development') {
    return null
  }

  return (
    <div className="fixed bottom-4 right-4 z-50">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="bg-gray-600 hover:bg-gray-700 text-white px-3 py-2 rounded-lg text-sm font-mono"
      >
        Debug {isOpen ? '▼' : '▲'}
      </button>
      
      {isOpen && (
        <div className="absolute bottom-12 right-0 w-96 max-h-96 overflow-auto bg-gray-900 border border-gray-700 rounded-lg p-4 text-xs font-mono text-white">
          <h3 className="text-yellow-400 font-bold mb-2">Chat History Debug</h3>
          
          <div className="mb-3">
            <h4 className="text-green-400 font-semibold">Context State:</h4>
            <div className="text-gray-300">
              <div>Sessions: {chatSessions.length}</div>
              <div>Current ID: {currentChatId || 'none'}</div>
              <div>Messages: {messages.length}</div>
            </div>
          </div>
          
          <div className="mb-3">
            <h4 className="text-green-400 font-semibold">LocalStorage:</h4>
            <div className="text-gray-300">
              {localStorageData?.error ? (
                <div className="text-red-400">Error: {localStorageData.error}</div>
              ) : (
                <>
                  <div>Stored Sessions: {localStorageData?.chatHistory?.length || 0}</div>
                  <div>Stored Current ID: {localStorageData?.currentChatId || 'none'}</div>
                </>  
              )}
            </div>
          </div>
          
          <div className="mb-3">
            <h4 className="text-green-400 font-semibold">Recent Sessions:</h4>
            <div className="text-gray-300 max-h-32 overflow-auto">
              {chatSessions.slice(0, 3).map(session => (
                <div key={session.id} className="mb-1 p-1 bg-gray-800 rounded">
                  <div className="text-gray-300">{session.title}</div>
                  <div className="text-xs text-gray-400">
                    ID: {session.id.slice(-8)}, Messages: {session.messages.length}
                  </div>
                </div>
              ))}
            </div>
          </div>
          
          <div className="flex gap-2">
            <button
              onClick={() => {
                localStorage.clear()
                window.location.reload()
              }}
              className="bg-red-600 hover:bg-red-700 px-2 py-1 rounded text-xs"
            >
              Clear & Reload
            </button>
            <button
              onClick={() => {
                console.log('Chat Sessions:', chatSessions)
                console.log('LocalStorage:', localStorageData)
              }}
              className="bg-green-600 hover:bg-green-700 px-2 py-1 rounded text-xs"
            >
              Log to Console
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export default DebugPanel