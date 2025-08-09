'use client'

import { useRef, useEffect, useCallback } from 'react'
import { useChat } from '@/contexts/ChatContext'
import MessageBubble from './MessageBubble'
import ThinkingIndicator from './ThinkingIndicator'
import ModelPicker from './ModelPicker'
import ChatInput, { ChatInputRef } from './ChatInput'
import Image from 'next/image'

// TNSA Logo Component - Perfectly centered and styled to match design
const TNSALogo = () => {
  return (
    <div className="flex flex-col items-center justify-center mb-12 font-['Space_Grotesk']">
      <div className="relative">
        <Image
          src="/Vector.svg"
          alt="TNSA"
          width={180}
          height={56}
          className="object-contain filter brightness-100 opacity-90"
          priority
        />
      </div>
    </div>
  )
}

export default function ChatInterface() {
  const {
    currentGen,
    messages,
    isStreaming,
    addMessage,
    updateLastMessage,
    setIsStreaming,
    currentModel,
    setCurrentModel,
    currentChatId,
  } = useChat()

  const chatInputRef = useRef<ChatInputRef>(null)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const messagesContainerRef = useRef<HTMLDivElement>(null)
  const abortControllerRef = useRef<AbortController | null>(null)

  const scrollToBottom = useCallback(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ 
        behavior: 'smooth',
        block: 'end'
      })
    }
  }, [])

  // Improved scroll handling for long content
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      scrollToBottom()
    }, 100) // Small delay to ensure content is rendered

    return () => clearTimeout(timeoutId)
  }, [messages, scrollToBottom])

  // Auto-scroll during streaming
  useEffect(() => {
    if (isStreaming) {
      const intervalId = setInterval(() => {
        scrollToBottom()
      }, 500) // Scroll every 500ms during streaming

      return () => clearInterval(intervalId)
    }
  }, [isStreaming, scrollToBottom])

  // Clean send message handler with improved error handling
  const handleSendMessage = useCallback(async (message: string) => {
    if (!message.trim() || isStreaming) return

    // Clear input
    chatInputRef.current?.clear()

    // Add user message
    addMessage({ role: 'user' as const, content: message })
    setIsStreaming(true)

    // Create abort controller for this request
    abortControllerRef.current = new AbortController()

    try {
      const requestBody = {
        model: currentGen?.model || currentModel,
        message: message,
        chat_id: currentChatId || `chat_${Date.now()}`,
        history: messages.map(msg => ({ role: msg.role, content: msg.content })),
        format: 'html'
      }

      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(requestBody),
        signal: abortControllerRef.current.signal,
      })

      if (!response.ok) {
        const errorText = await response.text()
        throw new Error(`API error: ${response.status} - ${errorText}`)
      }

      const contentType = response.headers.get('content-type')
      
      if (contentType?.includes('text/event-stream') || contentType?.includes('text/plain')) {
        // Handle streaming response
        const reader = response.body?.getReader()
        if (!reader) {
          throw new Error('No response body available')
        }

        const decoder = new TextDecoder()
        let assistantMessage = ''
        let hasAddedMessage = false

        try {
          while (true) {
            const { done, value } = await reader.read()
            if (done) break

            const chunk = decoder.decode(value, { stream: true })
            const lines = chunk.split('\n')

            for (const line of lines) {
              if (line.startsWith('data: ')) {
                try {
                  const data = JSON.parse(line.slice(6))
                  
                  if (data.token) {
                    if (!hasAddedMessage) {
                      addMessage({ role: 'assistant' as const, content: '' })
                      hasAddedMessage = true
                    }
                    assistantMessage += data.token
                    updateLastMessage(assistantMessage)
                  }
                  
                  if (data.full_response) {
                    if (!hasAddedMessage) {
                      addMessage({ role: 'assistant' as const, content: data.full_response })
                    } else {
                      updateLastMessage(data.full_response)
                    }
                  }
                  
                  if (data.error) {
                    addMessage({ role: 'assistant' as const, content: `Error: ${data.error}` })
                    break
                  }
                } catch (e) {
                  console.error('Parse error:', e)
                  // Continue processing other lines
                }
              }
            }
          }
        } catch (streamError) {
          if (streamError.name === 'AbortError') {
            console.log('Request was aborted')
            return
          }
          throw streamError
        }
      } else {
        // Handle JSON response
        const data = await response.json()
        if (data.error) {
          addMessage({ role: 'assistant' as const, content: `Error: ${data.error}` })
        } else if (data.response) {
          addMessage({ role: 'assistant' as const, content: data.response })
        } else {
          addMessage({ role: 'assistant' as const, content: 'No response received' })
        }
      }
    } catch (error) {
      console.error('Chat error:', error)
      
      if (error.name === 'AbortError') {
        addMessage({ role: 'assistant' as const, content: 'Request was cancelled' })
      } else {
        addMessage({ 
          role: 'assistant' as const, 
          content: `Connection error: ${error.message || 'Unknown error occurred'}` 
        })
      }
    } finally {
      setIsStreaming(false)
      abortControllerRef.current = null
    }
  }, [currentGen, currentModel, currentChatId, messages, isStreaming, addMessage, updateLastMessage, setIsStreaming])

  const hasMessages = messages.length > 0

  return (
    <div className="flex-1 flex flex-col bg-black relative h-screen overflow-hidden">
      {/* Clean Model Picker - Top Left */}
      <div className="absolute top-6 left-6 z-20">
        <ModelPicker selectedModel={currentModel} onModelChange={setCurrentModel} />
      </div>

      {!hasMessages ? (
        // Initial state - Clean centered layout matching the design
        <div className="flex-1 flex flex-col justify-center items-center px-6 py-12 relative">
          <div className="w-full max-w-4xl flex flex-col items-center space-y-8">
            {/* TNSA Logo */}
            <div className="mb-8">
              <TNSALogo />
            </div>

            {/* Clean Input Field - No Overlays */}
            <div className="w-full max-w-2xl">
              <ChatInput
                ref={chatInputRef}
                onSend={handleSendMessage}
                disabled={isStreaming}
                placeholder="Ask Anything..."
                className=""
              />
            </div>

            {/* Footer */}
            <div className="text-center">
              <p className="text-sm text-gray-500 font-medium">
                This Model can make Mistakes. Check Important Information.
              </p>
            </div>
          </div>
        </div>
      ) : (
        // Chat state - Clean scrollable interface
        <>
          {/* Messages Area */}
          <div 
            ref={messagesContainerRef}
            className="flex-1 overflow-y-auto pb-6 pt-20 scrollbar-hide"
            style={{ scrollBehavior: 'smooth' }}
          >
            <div className="max-w-4xl mx-auto px-6">
              <div className="space-y-6 py-8">
                {messages.map((message, index) => (
                  <div 
                    key={message.id}
                    className="animate-in slide-in-from-bottom-4 duration-500"
                    style={{ animationDelay: `${index * 50}ms` }}
                  >
                    <MessageBubble message={message} />
                  </div>
                ))}

                {isStreaming && (
                  <div className="animate-in fade-in duration-300">
                    <ThinkingIndicator />
                  </div>
                )}

                <div ref={messagesEndRef} />
              </div>
            </div>
          </div>

          {/* Clean Input Without Bar - No Overlays */}
          <div className="sticky bottom-0 bg-black">
            <div className="px-6 py-6">
              <div className="max-w-4xl mx-auto">
                <ChatInput
                  ref={chatInputRef}
                  onSend={handleSendMessage}
                  disabled={isStreaming}
                  placeholder="Ask Anything..."
                  className=""
                />

                {/* Footer */}
                <div className="text-center mt-4">
                  <p className="text-xs text-gray-500 font-medium">
                    This Model can make Mistakes. Check Important Information.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </>
      )}

      {/* Global Styles for Smooth Experience */}
      <style jsx global>{`
        .scrollbar-hide {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
        .scrollbar-hide::-webkit-scrollbar {
          display: none;
        }
        
        /* No backdrop blur - solid backgrounds only */
        
        /* Smooth animations - simplified */
        .animate-fade-in {
          animation: fadeIn 0.2s ease-out;
        }
        
        @keyframes fadeIn {
          from {
            opacity: 0;
          }
          to {
            opacity: 1;
          }
        }
        
        /* Smooth transitions for interactive elements only */
        .smooth-transition {
          transition: background-color 0.2s ease, border-color 0.2s ease;
        }

        /* Better scroll behavior for long content */
        .overflow-y-auto {
          scroll-behavior: smooth;
        }

        /* Prevent layout shifts */
        .prose {
          max-width: none;
        }

        /* Better code block rendering */
        pre {
          white-space: pre-wrap;
          word-wrap: break-word;
        }
      `}</style>
    </div>
  )
}