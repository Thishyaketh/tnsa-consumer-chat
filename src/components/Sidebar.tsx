'use client'

import { useState } from 'react'
import { useChat } from '@/contexts/ChatContext'
import { useAuth } from '@/contexts/AuthContext'
import { useGens } from '@/contexts/GensContext'
import { GensStoreModal } from './GensStore'
import { SettingsModal } from './Settings'

export default function Sidebar() {
  const { 
    chatSessions, 
    currentChatId, 
    loadChatSession, 
    createNewChat,
    currentGen,
    setCurrentGen
  } = useChat()
  
  const { userProfile } = useAuth()
  const { selectedGen, selectGen } = useGens()
  
  const [isGensStoreOpen, setIsGensStoreOpen] = useState(false)
  const [isSettingsOpen, setIsSettingsOpen] = useState(false)

  const handleSelectGen = (gen: any) => {
    selectGen(gen)
    setCurrentGen(gen)
    createNewChat()
  }

  // Group chat sessions by time periods
  const today = new Date()
  const yesterday = new Date(today)
  yesterday.setDate(yesterday.getDate() - 1)
  const sevenDaysAgo = new Date(today)
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7)
  const thirtyDaysAgo = new Date(today)
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)

  const todayChats = chatSessions.filter(session => {
    const sessionDate = new Date(session.created_at)
    return sessionDate.toDateString() === today.toDateString()
  })

  const previous7DaysChats = chatSessions.filter(session => {
    const sessionDate = new Date(session.created_at)
    return sessionDate >= sevenDaysAgo && sessionDate < yesterday
  })

  const previous30DaysChats = chatSessions.filter(session => {
    const sessionDate = new Date(session.created_at)
    return sessionDate >= thirtyDaysAgo && sessionDate < sevenDaysAgo
  })

  const deleteChat = (chatId: string, e: React.MouseEvent) => {
    e.stopPropagation()
    if (confirm('Are you sure you want to delete this chat?')) {
      // If we're deleting the current chat, create a new one first
      if (currentChatId === chatId) {
        createNewChat()
      }
      
      // Update localStorage directly and let the context handle the rest
      const sessions = JSON.parse(localStorage.getItem('chatHistory') || '[]')
      const updatedSessions = sessions.filter((s: any) => s.id !== chatId)
      localStorage.setItem('chatHistory', JSON.stringify(updatedSessions))
      
      // Force a page refresh to reload the context
      window.location.reload()
    }
  }

  const ChatItem = ({ session }: { session: any }) => (
    <div className="group relative">
      <button
        onClick={() => loadChatSession(session.id)}
        className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors hover:bg-gray-800 ${
          currentChatId === session.id ? 'bg-gray-800' : ''
        }`}
      >
        <div className="text-gray-400 truncate pr-6">{session.title}</div>
      </button>
      
      {/* Delete button - only show on hover */}
      <button
        onClick={(e) => deleteChat(session.id, e)}
        className="absolute right-2 top-1/2 transform -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity p-1 hover:bg-red-600 rounded"
        title="Delete chat"
      >
        <svg className="w-3 h-3 text-gray-400 hover:text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
        </svg>
      </button>
    </div>
  )

  return (
    <>
      <div className="w-64 bg-black border-r border-gray-800 flex flex-col h-full">
        {/* Header */}
        <div className="p-4">
          {/* Clean New Chat Button */}
          <button 
            onClick={createNewChat}
            className="w-full flex items-center gap-2 px-3 py-2 bg-gray-800/50 hover:bg-gray-700/50 rounded-lg transition-all duration-300 text-sm font-medium mb-4 border border-gray-700/30"
            title="New Chat"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            New Chat
          </button>

          {/* Navigation Items */}
          <div className="space-y-1">
            {/* Clean GensChat */}
            <button
              onClick={() => {
                setCurrentGen(null)
                createNewChat()
              }}
              className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-all duration-300 hover:bg-gray-800/50 ${
                !currentGen ? 'bg-gray-800/50' : ''
              }`}
            >
              <div className="w-6 h-6 rounded-full bg-gray-700/50 flex items-center justify-center">
                <svg className="w-3 h-3 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                </svg>
              </div>
              <span className="text-gray-400">GensChat</span>
            </button>

            {/* Clean Custom Gens */}
            <button
              onClick={() => setIsGensStoreOpen(true)}
              className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-all duration-300 hover:bg-gray-800/50"
            >
              <div className="w-6 h-6 rounded-full bg-gray-700/50 flex items-center justify-center">
                <svg className="w-3 h-3 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14-7v2.5c0 1.38-1.12 2.5-2.5 2.5S14 7.88 14 6.5V4m5 7v10a2 2 0 01-2 2H7a2 2 0 01-2-2V11m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                </svg>
              </div>
              <span className="text-gray-400">Custom Gens</span>
            </button>

            {/* Clean Explore Gens Store */}
            <button
              onClick={() => setIsGensStoreOpen(true)}
              className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-all duration-300 hover:bg-gray-800/50"
            >
              <div className="w-6 h-6 rounded-full bg-gray-700/50 flex items-center justify-center">
                <svg className="w-3 h-3 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14-7v2.5c0 1.38-1.12 2.5-2.5 2.5S14 7.88 14 6.5V4m5 7v10a2 2 0 01-2 2H7a2 2 0 01-2-2V11m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                </svg>
              </div>
              <span className="text-gray-400">Explore Gens Store</span>
            </button>
          </div>
        </div>

        {/* Chat History */}
        <div className="flex-1 overflow-y-auto px-4">
          {/* Today */}
          {todayChats.length > 0 && (
            <div className="mb-4">
              <h3 className="text-xs font-medium text-gray-500 mb-2 uppercase tracking-wider">TODAY</h3>
              <div className="space-y-1">
                {todayChats.map((session) => (
                  <ChatItem key={session.id} session={session} />
                ))}
              </div>
            </div>
          )}

          {/* Previous 7 Days */}
          {previous7DaysChats.length > 0 && (
            <div className="mb-4">
              <h3 className="text-xs font-medium text-gray-500 mb-2 uppercase tracking-wider">Previous 7 Days</h3>
              <div className="space-y-1">
                {previous7DaysChats.map((session) => (
                  <ChatItem key={session.id} session={session} />
                ))}
              </div>
            </div>
          )}

          {/* Previous 30 Days */}
          {previous30DaysChats.length > 0 && (
            <div className="mb-4">
              <h3 className="text-xs font-medium text-gray-500 mb-2 uppercase tracking-wider">Previous 30 Days</h3>
              <div className="space-y-1">
                {previous30DaysChats.map((session) => (
                  <ChatItem key={session.id} session={session} />
                ))}
              </div>
            </div>
          )}

          {/* Sample Chat Items to match the design */}
          <div className="mb-4">
            <div className="space-y-1">
              <div className="px-3 py-2 text-sm text-gray-400 hover:bg-gray-800/50 rounded-lg cursor-pointer transition-all duration-300">
                New Chat
              </div>
              <div className="px-3 py-2 text-sm text-gray-400 hover:bg-gray-800/50 rounded-lg cursor-pointer transition-all duration-300">
                Is Modi Good or Ra...
              </div>
              <div className="px-3 py-2 text-sm text-gray-400 hover:bg-gray-800/50 rounded-lg cursor-pointer transition-all duration-300">
                Code a Transformer
              </div>
            </div>
          </div>
        </div>

        {/* Clean Footer */}
        <div className="p-4 border-t border-gray-800/50">
          <button 
            onClick={() => {
              // Placeholder for collaboration feature
              alert('Collaboration feature coming soon!')
            }}
            className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-all duration-300 hover:bg-gray-800/50"
          >
            <svg className="w-5 h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
            <span className="text-gray-500">Invite members</span>
          </button>
        </div>
      </div>

      {/* Modals */}
      <GensStoreModal 
        isOpen={isGensStoreOpen} 
        onClose={() => setIsGensStoreOpen(false)} 
      />
      <SettingsModal 
        isOpen={isSettingsOpen} 
        onClose={() => setIsSettingsOpen(false)} 
      />
    </>
  )
}