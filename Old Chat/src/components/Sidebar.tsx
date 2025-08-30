'use client'

import { useState } from 'react'
import { useMobile } from '@/contexts/MobileContext'
import Image from 'next/image'
import { useChat } from '@/contexts/ChatContext'
import { useAuth } from '@/contexts/AuthContext'
import { useGens } from '@/contexts/GensContext'
import { GensStoreModal } from './GensStore'
import { SettingsModal } from './Settings'
import GensCreator from './GensCreator'
import MyGens from './MyGens'

export default function Sidebar() {
  const { isSidebarOpen, toggleSidebar } = useMobile()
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
  const [isGensCreatorOpen, setIsGensCreatorOpen] = useState(false)
  const [isMyGensOpen, setIsMyGensOpen] = useState(false)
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
        onClick={() => {
          loadChatSession(session.id)
          if (isSidebarOpen && window.innerWidth < 768) {
            toggleSidebar()
          }
        }}
        className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors hover:bg-black/5 ${currentChatId === session.id ? 'bg-black/5' : ''
          }`}
      >
        <div className="text-black truncate pr-6">{session.title}</div>
      </button>

      {/* Delete button - only show on hover */}
      <button
        onClick={(e) => deleteChat(session.id, e)}
        className="absolute right-2 top-1/2 transform -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity p-1 hover:bg-black/5 rounded"
        title="Delete chat"
      >
        <svg className="w-3 h-3 text-black/60 group-hover:text-black" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
        </svg>
      </button>
    </div>
  )

  const [collapsed, setCollapsed] = useState(false)

  return (
    <>
            {isSidebarOpen && <div className="fixed inset-0 bg-black/60 z-10 md:hidden" onClick={toggleSidebar}></div>}
      <div
        className={`
        ${collapsed ? 'md:w-14' : 'md:w-64'}
        bg-[var(--surface)] border-r border-[var(--border)] flex flex-col h-full transition-all duration-200
        fixed top-0 left-0 z-20 transform h-full
        ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}
        md:relative md:translate-x-0`}
      >
        {/* Header */}
        <div className="pt-6 px-4">
          {/* Brand + collapse */}
          <div className="flex items-center justify-between mb-6">
            {/* Collapse button for desktop */}
            <button
              onClick={() => setCollapsed(v => !v)}
              className="hidden md:block p-1.5 rounded hover:bg-black/5 text-[var(--text-primary)]"
              title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            >
              {collapsed ? (
                <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />
                </svg>
              ) : (
                <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" />
                </svg>
              )}
            </button>


            {/* Center logo */}
            <div className="flex items-center">
              <Image src="/genchat.svg" alt="GenChat" width={collapsed ? 48 : 72} height={collapsed ? 48 : 72} />
            </div>

            {/* Empty space for balance */}
            <div className="w-8"></div>
          </div>

          {/* Navigation Items - Clean Design */}
          <div className={`space-y-2 mt-4 ${collapsed ? 'hidden' : 'block'}`}>
            {/* New Chat */}
            <button
              onClick={() => {
                setCurrentGen(null)
                createNewChat()
                if (isSidebarOpen && window.innerWidth < 768) {
                  toggleSidebar()
                }
              }}
              className={`w-full flex items-center gap-3 px-3 py-3 rounded-lg text-sm transition-all duration-200 hover:bg-black/5 border border-transparent ${!currentGen ? 'bg-black/5 border-black/10' : ''
                }`}
            >
              <div className="w-6 h-6 rounded-full bg-black/5 border border-black/20 flex items-center justify-center">
                <svg className="w-3 h-3 text-black" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                </svg>
              </div>
              {!collapsed && <span className="text-[var(--text-primary)] font-medium">New Chat</span>}
            </button>

            {/* Gens Store */}
            <button
              onClick={() => setIsGensStoreOpen(true)}
              className="w-full flex items-center gap-3 px-3 py-3 rounded-lg text-sm transition-all duration-200 hover:bg-black/5 border border-transparent"
            >
              <div className="w-6 h-6 rounded-full bg-black/5 border border-black/20 flex items-center justify-center">
                <svg className="w-3 h-3 text-black" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14-7v2.5c0 1.38-1.12 2.5-2.5 2.5S14 7.88 14 6.5V4m5 7v10a2 2 0 01-2 2H7a2 2 0 01-2-2V11m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                </svg>
              </div>
              {!collapsed && <span className="text-[var(--text-primary)] font-medium">Gens Store</span>}
            </button>

            {/* Create Gen */}
            <button
              onClick={() => setIsGensCreatorOpen(true)}
              className="w-full flex items-center gap-3 px-3 py-3 rounded-lg text-sm transition-all duration-200 hover:bg-black/5 border border-transparent"
            >
              <div className="w-6 h-6 rounded-full bg-black text-white flex items-center justify-center shadow-sm">
                <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                </svg>
              </div>
              {!collapsed && <span className="text-[var(--text-primary)] font-medium">Create Gen</span>}
            </button>

            {/* My Gens */}
            <button
              onClick={() => setIsMyGensOpen(true)}
              className="w-full flex items-center gap-3 px-3 py-3 rounded-lg text-sm transition-all duration-200 hover:bg-black/5"
            >
              <div className="w-6 h-6 rounded-full bg-black/5 border border-black/20 flex items-center justify-center">
                <svg className="w-3 h-3 text-black" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
              </div>
              {!collapsed && <span className="text-[var(--text-primary)] font-medium">My Gens</span>}
            </button>

            {/* Settings Entry */}
            <button
              onClick={() => setIsSettingsOpen(true)}
              className="w-full flex items-center gap-3 px-3 py-3 rounded-lg text-sm transition-all duration-200 hover:bg-black/5"
            >
              <div className="w-6 h-6 rounded-full bg-black/5 border border-black/20 flex items-center justify-center">
                <svg className="w-3 h-3 text-black" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11.049 2.927c.3-1.14 1.978-1.14 2.278 0a1.724 1.724 0 002.573 1.066c1.01-.588 2.203.605 1.615 1.615a1.724 1.724 0 001.066 2.573c1.14.3 1.14 1.978 0 2.278a1.724 1.724 0 00-1.066 2.573c.588 1.01-.605 2.203-1.615 1.615a1.724 1.724 0 00-2.573 1.066c-.3 1.14-1.978 1.14-2.278 0a1.724 1.724 0 00-2.573-1.066c-1.01.588-2.203-.605-1.615-1.615a1.724 1.724 0 00-1.066-2.573c-1.14-.3-1.14-1.978 0-2.278.813-.214 1.366-.966 1.366-1.806S7.8 6.52 6.988 6.306c-1.14-.3-1.14-1.978 0-2.278A1.724 1.724 0 008.054 2.45c1.01-.588 2.203.605 1.615 1.615.41.703 1.303.703 1.38.862z" />
                </svg>
              </div>
              {!collapsed && <span className="text-[var(--text-primary)] font-medium">Settings</span>}
            </button>

            {/* Explore Gens Store - removed separate entry to simplify */}
          </div>
        </div>

        {/* Chat History */}
        <div className={`flex-1 overflow-y-auto px-4 mt-4 ${collapsed ? 'hidden' : 'block'}`}>
          {/* Today Section */}
          <div className="mb-6">
            <h3 className="text-xs font-medium text-[var(--text-secondary)] mb-3 uppercase tracking-wider">Today</h3>
            <div className="space-y-1">
              {todayChats.length > 0 ? (
                todayChats.map((session) => (
                  <ChatItem key={session.id} session={session} />
                ))
              ) : (
                <div className="px-3 py-2 text-sm text-gray-500">No chats yet</div>
              )}
            </div>
          </div>

          {/* Collapsed rail icons */}
          {collapsed && (
            <div className="mt-4 flex flex-col items-center gap-3">
              <button
                onClick={() => {
                  setCurrentGen(null)
                  createNewChat()
                }}
                className="w-10 h-10 rounded-full border border-white/20 hover:bg-white/10 flex items-center justify-center"
                title="New Chat"
              >
                <svg className="w-5 h-5 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" /></svg>
              </button>
            </div>
          )}

          {/* Previous 7 Days */}
          <div className="mb-6">
            <h3 className="text-xs font-medium text-[var(--text-secondary)] mb-3 uppercase tracking-wider">Previous 7 Days</h3>
            <div className="space-y-1">
              {previous7DaysChats.length > 0 ? (
                previous7DaysChats.map((session) => (
                  <ChatItem key={session.id} session={session} />
                ))
              ) : null}
            </div>
          </div>

          {/* Previous 30 Days */}
          <div className="mb-6">
            <h3 className="text-xs font-medium text-[var(--text-secondary)] mb-3 uppercase tracking-wider">Previous 30 Days</h3>
            <div className="space-y-1">
              {previous30DaysChats.length > 0 ? (
                previous30DaysChats.map((session) => (
                  <ChatItem key={session.id} session={session} />
                ))
              ) : null}
            </div>
          </div>
        </div>

        {/* Clean Footer */}
        <div className={`p-4 border-t border-[var(--border)] ${collapsed ? 'hidden' : 'block'}`}>
          <button
            onClick={() => {
              // Placeholder for collaboration feature
              alert('Collaboration feature coming soon!')
            }}
            className="w-full flex items-center gap-3 px-3 py-3 rounded-lg text-sm transition-all duration-200 hover:bg-black/5"
          >
            <svg className="w-5 h-5 text-[var(--text-primary)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
            {!collapsed && <span className="text-[var(--text-primary)] font-medium">Invite members</span>}
          </button>
        </div>
      </div>

      {/* Modals */}
      <GensStoreModal
        isOpen={isGensStoreOpen}
        onClose={() => setIsGensStoreOpen(false)}
      />
      <GensCreator
        isOpen={isGensCreatorOpen}
        onClose={() => setIsGensCreatorOpen(false)}
      />
      <MyGens
        isOpen={isMyGensOpen}
        onClose={() => setIsMyGensOpen(false)}
        onOpenCreator={() => {
          setIsMyGensOpen(false)
          setIsGensCreatorOpen(true)
        }}
      />
      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
      />
    </>
  )
}