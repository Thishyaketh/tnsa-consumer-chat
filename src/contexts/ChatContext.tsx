'use client'

import React, { createContext, useContext, useState, useCallback, useEffect, useMemo } from 'react'
import { flushSync } from 'react-dom'

export interface Message {
  id: string
  role: 'user' | 'assistant' | 'system'
  content: string
  timestamp: string
}

export interface ChatSession {
  id: string
  title: string
  messages: Message[]
  created_at: string
  message_count: number
  model: string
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
  createNewChat: () => void
  resetToNormalChat: () => void
}

const ChatContext = createContext<ChatContextType | undefined>(undefined)

export function ChatProvider({ children }: { children: React.ReactNode }) {
  const [currentChatId, setCurrentChatId] = useState<string | null>(null)
  const [currentModel, setCurrentModel] = useState('NGen3.9-Lite')
  const [currentGen, setCurrentGen] = useState<Gen | null>(null)
  const [messages, setMessages] = useState<Message[]>([])
  const [isStreaming, setIsStreaming] = useState(false)
  const [chatSessions, setChatHistories] = useState<ChatSession[]>([])

  // Helper to create a new chat - defined first to avoid dependency issues
  const createNewChat = useCallback(() => {
    const newId = Date.now().toString() + Math.random().toString(36).slice(2, 8);
    
    const newSession: ChatSession = {
      id: newId, 
      title: "New Chat", 
      messages: [],
      created_at: new Date().toISOString(),
      message_count: 0,
      model: currentGen?.model || currentModel
    };
    
    // Batch state updates for better performance
    flushSync(() => {
      setChatHistories(prev => [newSession, ...prev]);
      setCurrentChatId(newId);
      setMessages([]);
    });
    
    // Async localStorage operation to avoid blocking UI
    requestIdleCallback(() => {
      try {
        localStorage.setItem("currentChatId", newId);
      } catch (error) {
        console.error("Failed to save current chat ID:", error);
      }
    });
  }, [currentModel, currentGen]);

  // Load chat history from localStorage on mount
  useEffect(() => {
    try {
      const savedHistories = localStorage.getItem("chatHistory");
      if (savedHistories) {
        const parsedHistories: ChatSession[] = JSON.parse(savedHistories);
        if (Array.isArray(parsedHistories) && parsedHistories.length > 0) {
          setChatHistories(parsedHistories);
          const lastChatId = localStorage.getItem("currentChatId") || parsedHistories[0].id;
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
    }
  }, [createNewChat]);

  // When currentChatId changes, load its messages
  useEffect(() => {
    if (!currentChatId || !chatSessions.length) return;
    const selectedChat = chatSessions.find(c => c.id === currentChatId);
    if (selectedChat) setMessages(selectedChat.messages);
  }, [currentChatId, chatSessions]);

  // Save chat history to localStorage whenever it changes
  useEffect(() => {
    try {
      if (chatSessions.length > 0) {
        localStorage.setItem("chatHistory", JSON.stringify(chatSessions));
      }
    } catch (error) {
      console.error("Failed to save chat history to localStorage", error);
    }
  }, [chatSessions]);

  // Save current chat ID to localStorage
  useEffect(() => {
    try {
      if (currentChatId) {
        localStorage.setItem("currentChatId", currentChatId);
      }
    } catch (error) {
      console.error("Failed to save current chat ID to localStorage", error);
    }
  }, [currentChatId]);

  // When messages change, update chat history and title
  useEffect(() => {
    if (!currentChatId || !chatSessions.length) return;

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
  }, [messages, currentChatId, chatSessions]);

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
  }), [
    currentChatId,
    currentModel,
    currentGen,
    messages,
    isStreaming,
    chatSessions,
    addMessage,
    updateLastMessage,
    loadChatSession,
    createNewChat,
    resetToNormalChat,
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