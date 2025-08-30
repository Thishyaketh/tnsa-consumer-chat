'use client'

import React, { createContext, useContext, useState, useCallback, useEffect, useMemo } from 'react'
import { flushSync } from 'react-dom'
import { useSession } from './SessionContext'
import { useAuth } from './AuthContext'

export interface Message {
  id: string
  role: 'user' | 'assistant' | 'system'
  content: string
  timestamp: string
  thinkingTimeSec?: number
}

export interface ChatSession {
  id: string
  title: string
  messages: Message[]
  created_at: string
  message_count: number
  model: string
  genId?: string
  sysPrompt?: string
}

export interface Gen {
  id: string
  name: string
  description: string
  instructions: string
  model: string
  category: string
  created_by: string
  created_at?: string
}

interface ChatContextType {
  // Current chat state
  currentChatId: string | null
  currentModel: string
  currentGen: Gen | null
  messages: Message[]
  isStreaming: boolean
  // Preferences
  showThinking: boolean
  setShowThinking: (show: boolean) => void
  
  // Chat sessions
  chatSessions: ChatSession[]
  
  // Actions
  setCurrentChatId: (id: string | null) => void
  setCurrentModel: (model: string) => void
  setCurrentGen: (gen: Gen | null) => void
  addMessage: (message: Omit<Message, 'id' | 'timestamp'>) => void
  updateLastMessage: (content: string) => void
  setIsStreaming: (streaming: boolean) => void
  loadChatSession: (sessionId: string) => void
  createNewChat: (options?: { model?: string; genId?: string; sysPrompt?: string }) => void
  resetToNormalChat: () => void
  setLastMessageThinkingTime: (seconds: number) => void
}

const ChatContext = createContext<ChatContextType | undefined>(undefined)

export function ChatProvider({ children }: { children: React.ReactNode }) {
  const { sessionId } = useSession()
  const { userProfile, isAuthenticated } = useAuth()
  const [currentChatId, setCurrentChatId] = useState<string | null>(null)
  // Use friendly display name to align with ModelPicker filtering
  const [currentModel, setCurrentModel] = useState('NGen 3.9 Lite')
  const [currentGen, setCurrentGen] = useState<Gen | null>(null)
  const [messages, setMessages] = useState<Message[]>([])
  const [isStreaming, setIsStreaming] = useState(false)
  const [chatSessions, setChatHistories] = useState<ChatSession[]>([])
  const [isInitialized, setIsInitialized] = useState(false)
  const [showThinking, setShowThinkingState] = useState<boolean>(true)

  // Get session-specific storage keys
  const getStorageKey = useCallback((key: string) => {
    const userId = isAuthenticated && userProfile ? userProfile.id : 'anonymous'
    // Persist across refresh even if sessionId changes by NOT including sessionId
    return `${key}_${userId}`
  }, [isAuthenticated, userProfile])

  // Initialize preferences
  useEffect(() => {
    try {
      const saved = localStorage.getItem(getStorageKey('showThinking'))
      if (saved != null) {
        setShowThinkingState(saved === 'true')
      }
    } catch (err) {
      // ignore storage errors
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const setShowThinking = useCallback((show: boolean) => {
    setShowThinkingState(show)
    try {
      localStorage.setItem(getStorageKey('showThinking'), String(show))
    } catch (err) {
      // ignore storage errors
    }
  }, [getStorageKey])

  // Helper to create a new chat - stable reference
  const createNewChat = useCallback((options?: { model?: string; genId?: string; sysPrompt?: string }) => {
    const newId = Date.now().toString() + Math.random().toString(36).slice(2, 8)
    const defaultModel = 'NGen 3.9 Lite'
    const isGenProvided = options?.genId || (options?.model && options.model.startsWith('gen:'))
    const initialModel = options?.model
      ? options.model
      : isGenProvided
        ? `gen:${options?.genId}`
        : defaultModel

    const newSession: ChatSession = {
      id: newId,
      title: 'New Chat',
      messages: [],
      created_at: new Date().toISOString(),
      message_count: 0,
      // Start with provided model/gen if explicitly requested, otherwise default TNSA model
      model: initialModel,
      genId: options?.genId,
      sysPrompt: options?.sysPrompt,
    }

    // Batch state updates for better performance
    flushSync(() => {
      if (isGenProvided) {
        setCurrentGen({
          id: options?.genId || '',
          name: '',
          description: '',
          instructions: options?.sysPrompt || '',
          model: initialModel,
          category: '',
        } as any)
        setCurrentModel(initialModel)
      } else {
        setCurrentGen(null)
        setCurrentModel(defaultModel)
      }
      setChatHistories(prev => [newSession, ...prev])
      setCurrentChatId(newId)
      setMessages([])
    })

    // Async localStorage operation to avoid blocking UI
    requestIdleCallback(() => {
      try {
        localStorage.setItem(getStorageKey('currentChatId'), newId)
      } catch (error) {
        console.error('Failed to save current chat ID:', error)
      }
    })
  }, [])

  // Load chat history from localStorage on mount - only once
  useEffect(() => {
    if (isInitialized || !sessionId) return;
    
    try {
      const savedHistories = localStorage.getItem(getStorageKey("chatHistory"));
      if (savedHistories) {
        const parsedHistories: ChatSession[] = JSON.parse(savedHistories);
        if (Array.isArray(parsedHistories) && parsedHistories.length > 0) {
          setChatHistories(parsedHistories);
          const lastChatId = localStorage.getItem(getStorageKey("currentChatId")) || parsedHistories[0].id;
          setCurrentChatId(lastChatId);
          // Load messages for the selected chat
          const selectedChat = parsedHistories.find((c: ChatSession) => c.id === lastChatId);
          setMessages(selectedChat ? selectedChat.messages : []);
        } else {
          createNewChat();
        }
      } else {
        createNewChat();
      }
    } catch (error) {
      console.error("Failed to load chat history from localStorage", error);
      createNewChat();
    } finally {
      setIsInitialized(true);
    }
  }, [isInitialized, createNewChat, sessionId, getStorageKey]);

  // When currentChatId changes, load its messages
  useEffect(() => {
    if (!currentChatId || !chatSessions.length || !isInitialized) return;
    const selectedChat = chatSessions.find(c => c.id === currentChatId);
    if (selectedChat) setMessages(selectedChat.messages);
  }, [currentChatId, chatSessions, isInitialized]);

  // Save chat history to localStorage whenever it changes
  useEffect(() => {
    if (!sessionId) return;
    
    try {
      if (chatSessions.length > 0) {
        localStorage.setItem(getStorageKey("chatHistory"), JSON.stringify(chatSessions));
      }
    } catch (error) {
      console.error("Failed to save chat history to localStorage", error);
    }
  }, [chatSessions, sessionId, getStorageKey]);

  // Save current chat ID to localStorage
  useEffect(() => {
    if (!sessionId) return;
    
    try {
      if (currentChatId) {
        localStorage.setItem(getStorageKey("currentChatId"), currentChatId);
      }
    } catch (error) {
      console.error("Failed to save current chat ID to localStorage", error);
    }
  }, [currentChatId, sessionId, getStorageKey]);

  // When messages change, update chat history and title
  useEffect(() => {
    if (!currentChatId || !chatSessions.length || !isInitialized) return;

    const currentChat = chatSessions.find(c => c.id === currentChatId);
    if (!currentChat) return;

    const messagesChanged = JSON.stringify(currentChat.messages) !== JSON.stringify(messages);

    const firstUserMsg = messages.find(m => m.role === "user");
    let newTitle = currentChat.title;
    if (firstUserMsg && firstUserMsg.content.trim()) {
      newTitle = firstUserMsg.content.trim().slice(0, 50) + (firstUserMsg.content.length > 50 ? "..." : "");
    }
    const titleChanged = currentChat.title !== newTitle;

    if (messagesChanged || titleChanged) {
      setChatHistories(prev =>
        prev.map(c => {
          if (c.id === currentChatId) {
            return { 
              ...c, 
              messages: messages, 
              title: newTitle,
              message_count: messages.filter(m => m.role !== 'system').length
            };
          }
          return c;
        })
      );
    }
  }, [messages, currentChatId, chatSessions, isInitialized]);

  const addMessage = useCallback((message: Omit<Message, 'id' | 'timestamp'>) => {
    const newMessage: Message = {
      ...message,
      id: Date.now().toString() + Math.random().toString(36).slice(2, 4),
      timestamp: new Date().toISOString(),
    }
    
    setMessages(prev => [...prev, newMessage])
  }, [])

  const updateLastMessage = useCallback((content: string) => {
    setMessages(prev => {
      const updated = [...prev]
      if (updated.length > 0) {
        updated[updated.length - 1] = {
          ...updated[updated.length - 1],
          content,
        }
      }
      return updated
    })
  }, [])

  const setLastMessageThinkingTime = useCallback((seconds: number) => {
    setMessages(prev => {
      const updated = [...prev]
      if (updated.length > 0) {
        updated[updated.length - 1] = {
          ...updated[updated.length - 1],
          thinkingTimeSec: seconds,
        }
      }
      return updated
    })
  }, [])

  const loadChatSession = useCallback((sessionId: string) => {
    const session = chatSessions.find(s => s.id === sessionId)
    
    if (session) {
      setCurrentChatId(sessionId)
      setMessages(session.messages)
      setCurrentModel(session.model || 'NGen3.9-Lite')
      setCurrentGen(null) // Reset gen mode when loading regular chat
    }
  }, [chatSessions])

  const resetToNormalChat = useCallback(() => {
    setCurrentGen(null)
    createNewChat()
  }, [createNewChat])

  // Memoize the context value to prevent unnecessary re-renders
  const value = useMemo<ChatContextType>(() => ({
    currentChatId,
    currentModel,
    currentGen,
    messages,
    isStreaming,
    showThinking,
    setShowThinking,
    chatSessions,
    setCurrentChatId,
    setCurrentModel,
    setCurrentGen,
    addMessage,
    updateLastMessage,
    setIsStreaming,
    loadChatSession,
    createNewChat,
    resetToNormalChat,
    setLastMessageThinkingTime,
  }), [
    currentChatId,
    currentModel,
    currentGen,
    messages,
    isStreaming,
    chatSessions,
    showThinking,
    setShowThinking,
    addMessage,
    updateLastMessage,
    loadChatSession,
    createNewChat,
    resetToNormalChat,
    setLastMessageThinkingTime,
  ])

  return (
    <ChatContext.Provider value={value}>
      {children}
    </ChatContext.Provider>
  )
}

export function useChat() {
  const context = useContext(ChatContext)
  if (context === undefined) {
    throw new Error('useChat must be used within a ChatProvider')
  }
  return context
}