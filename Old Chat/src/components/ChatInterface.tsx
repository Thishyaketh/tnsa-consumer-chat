'use client'

import { useRef, useEffect, useCallback, useState, useMemo } from 'react'
import { useChat } from '@/contexts/ChatContext'
import { useSession } from '@/contexts/SessionContext'
import { useAuth } from '@/contexts/AuthContext'
import { useGens } from '@/contexts/GensContext'
import { useMobile } from '@/contexts/MobileContext'
import MessageBubble from './MessageBubble'
import ModelPicker from './ModelPicker'
import ChatInput, { ChatInputRef } from './ChatInput'
import Image from 'next/image'
import { useSearchParams, useRouter } from 'next/navigation'

// TNSA Logo Component - uses provided SVG asset
const TNSALogo = () => {
  return (
    <div className="flex flex-col items-center justify-center mb-12 select-none">
      <Image src="/Vector.svg" alt="TNSA" width={220} height={64} priority />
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
    setLastMessageThinkingTime,
  } = useChat()
  
  const { sessionId } = useSession()
  const { userProfile, isAuthenticated } = useAuth()
  const { availableGens } = useGens()
  const { isSidebarOpen, toggleSidebar } = useMobile()

  const chatInputRef = useRef<ChatInputRef>(null)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const messagesContainerRef = useRef<HTMLDivElement>(null)
  const abortControllerRef = useRef<AbortController | null>(null)
  const flushTimerRef = useRef<number | null>(null)
  const streamBufferRef = useRef<string>('')
  const searchParams = useSearchParams()
  const router = useRouter()

  // Gen usage dialog state
  const [isGenDialogOpen, setIsGenDialogOpen] = useState(false)
  const [seenGenIds, setSeenGenIds] = useState<string[]>([])
  const [hasAutoSent, setHasAutoSent] = useState(false)

  const activeGen = useMemo(() => {
    if (!currentModel.startsWith('gen:')) return null
    const genId = currentModel.replace('gen:', '')
    return availableGens.find(g => g.id === genId) || null
  }, [currentModel, availableGens])

  // Show a one-time dialog when switching to a Gen
  useEffect(() => {
    if (activeGen) {
      if (!seenGenIds.includes(activeGen.id)) {
        setIsGenDialogOpen(true)
        setSeenGenIds(prev => [...prev, activeGen.id])
      }
    } else {
      setIsGenDialogOpen(false)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeGen?.id])

  const scrollToBottom = useCallback(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({
        behavior: 'smooth',
        block: 'end'
      })
    }
  }, [])

  // (Greeting removed per request – keep header only)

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
    // Add assistant placeholder immediately so UI switches to chat view
    addMessage({ role: 'assistant' as const, content: 'Thinking…' })
    setIsStreaming(true)

    // Create abort controller for this request
    abortControllerRef.current = new AbortController()

    try {
      const genStart = Date.now()
      
      // Handle Gen models vs regular models
      let genData = null
      
      // Check if current model is a Gen
      if (currentModel.startsWith('gen:')) {
        const genId = currentModel.replace('gen:', '')
        const selectedGen = availableGens.find(gen => gen.id === genId)
        if (selectedGen) {
          genData = {
            id: selectedGen.id,
            name: selectedGen.name,
            model: selectedGen.model || 'NGen3.9-Pro',
            instructions: selectedGen.instructions || ''
          }
        }
      } else if (currentGen) {
        // Legacy Gen handling
        genData = {
          id: currentGen.id,
          name: currentGen.name,
          model: currentGen.model || currentModel,
          instructions: currentGen.instructions || ''
        }
      }

      const requestBody = {
        model: currentModel, // Send the full model identifier (including gen: prefix)
        message: message,
        chat_id: currentChatId || `chat_${Date.now()}`,
        session_id: sessionId,
        user_id: isAuthenticated && userProfile ? userProfile.id : 'anonymous',
        history: messages.map(msg => ({ role: msg.role, content: msg.content })),
        gen_data: genData, // Pass Gen data to API
        format: 'html'
      }

      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'text/event-stream, application/json' },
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
        // We already added a placeholder assistant bubble; start updating it
        let assistantMessage = ''
        let hasAddedMessage = true
        // Debounced flusher to minimize re-render flicker
        const startFlusher = () => {
          if (flushTimerRef.current != null) return
          flushTimerRef.current = window.setInterval(() => {
            if (streamBufferRef.current.length > 0) {
              assistantMessage += streamBufferRef.current
              streamBufferRef.current = ''
              updateLastMessage(assistantMessage)
            }
          }, 80)
        }
        const stopFlusher = () => {
          if (flushTimerRef.current != null) {
            window.clearInterval(flushTimerRef.current)
            flushTimerRef.current = null
          }
        }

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
                    streamBufferRef.current += data.token
                    startFlusher()
                  }
                  
                  if (data.full_response) {
                    if (!hasAddedMessage) {
                      addMessage({ role: 'assistant' as const, content: data.full_response })
                    } else {
                      // Flush any buffered tokens before final content
                      if (streamBufferRef.current.length > 0) {
                        assistantMessage += streamBufferRef.current
                        streamBufferRef.current = ''
                      }
                      assistantMessage = data.full_response
                      updateLastMessage(assistantMessage)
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
        } catch (streamError: any) {
          if (streamError.name === 'AbortError') {
            console.log('Request was aborted')
            return
          }
          throw streamError
        } finally {
          // Persist thinking time when stream finishes
          const durationSec = Math.round((Date.now() - genStart) / 1000)
          setLastMessageThinkingTime(durationSec)
          // Ensure final flush
          stopFlusher()
          if (streamBufferRef.current.length > 0) {
            assistantMessage += streamBufferRef.current
            streamBufferRef.current = ''
            updateLastMessage(assistantMessage)
          }
        }
      } else {
        // Handle JSON response
        const data = await response.json()
        const durationSec = Math.round((Date.now() - genStart) / 1000)
        setLastMessageThinkingTime(durationSec)
        if (data.error) {
          addMessage({ role: 'assistant' as const, content: `Error: ${data.error}` })
        } else if (data.response) {
          addMessage({ role: 'assistant' as const, content: data.response })
        } else {
          addMessage({ role: 'assistant' as const, content: 'No response received' })
        }
      }
    } catch (error: any) {
      console.error('Chat error:', error)
      
      if (error.name === 'AbortError') {
        addMessage({ role: 'assistant' as const, content: 'Request was cancelled' })
      } else {
        addMessage({ 
          role: 'assistant' as const, 
          content: `Connection error: ${error?.message || 'Unknown error occurred'}` 
        })
      }
    } finally {
      setIsStreaming(false)
      abortControllerRef.current = null
      if (flushTimerRef.current != null) {
        window.clearInterval(flushTimerRef.current)
        flushTimerRef.current = null
      }
    }
  }, [currentGen, currentModel, currentChatId, messages, isStreaming, addMessage, updateLastMessage, setIsStreaming])

  const handleGenerateImage = useCallback(async (prompt: string) => {
    if (!prompt.trim() || isStreaming) return
    addMessage({ role: 'user' as const, content: prompt })
    // placeholder assistant bubble showing loader
    addMessage({ role: 'assistant' as const, content: '__image_loading__' })
    setIsStreaming(true)

    const controller = new AbortController()
    abortControllerRef.current = controller
    try {
      const resp = await fetch('/api/generate-image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt, model: 'IGen-1 Nano', width: 512, height: 512, num_inference_steps: 20 }),
        signal: controller.signal,
      })

      const data = await resp.json()
      if (!resp.ok || data?.success === false) {
        const errMsg = data?.error || `Image generation failed (${resp.status})`
        addMessage({ role: 'assistant' as const, content: `Error: ${errMsg}` })
        return
      }

      const urls: string[] = Array.isArray(data.image_urls) ? data.image_urls : []
      const generationTime = data.generation_time ? ` in ${data.generation_time.toFixed ? data.generation_time.toFixed(2) : data.generation_time}s` : ''

      if (urls.length === 0) {
        addMessage({ role: 'assistant' as const, content: 'No images returned.' })
        return
      }

      // Render gallery as Markdown images (no links); our renderer adds maximize/download UI
      const galleryMarkdown = urls
        .map((u) => `![generated](${u})`)
        .join('\n\n')
      // Replace the placeholder with the actual images
      updateLastMessage(galleryMarkdown)
    } catch (e: any) {
      const msg = e?.name === 'AbortError' ? 'Request was cancelled' : (e?.message || 'Unknown error')
      updateLastMessage(`Error: ${msg}`)
    } finally {
      setIsStreaming(false)
      abortControllerRef.current = null
    }
  }, [addMessage, isStreaming, setIsStreaming])

  const hasMessages = messages.length > 0

  // Handle deep-linking: auto-send message from URL (?message= or ?q=)
  useEffect(() => {
    const initialMessage = searchParams?.get('message') || searchParams?.get('q')
    const modelParam = searchParams?.get('model')

    if (modelParam && modelParam !== currentModel) {
      setCurrentModel(modelParam)
    }

    if (initialMessage && !hasAutoSent && !isStreaming) {
      setHasAutoSent(true)
      chatInputRef.current?.setValue(initialMessage)
      const t = window.setTimeout(() => {
        void handleSendMessage(initialMessage)
      }, 50)
      // Clean the URL after capturing params
      router.replace(window.location.pathname)
      return () => window.clearTimeout(t)
    }
  }, [searchParams, hasAutoSent, isStreaming, handleSendMessage, router, setCurrentModel, currentModel])

  return (
    <div className="flex-1 flex flex-col bg-[var(--background)] text-[var(--text-primary)] relative h-screen overflow-hidden">
      {/* Clean Model Picker - Top Left */}
            <div className="absolute top-6 left-6 z-20 flex items-center gap-2">
                <button onClick={toggleSidebar} className="p-1.5 rounded hover:bg-black/5 text-[var(--text-primary)] md:hidden">
          {isSidebarOpen ? (
            <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          ) : (
            <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          )}
        </button>
        {!isSidebarOpen && (
          <>
            <ModelPicker selectedModel={currentModel} onModelChange={setCurrentModel} />
            {currentModel.startsWith('gen:') && (() => {
              const genId = currentModel.replace('gen:', '')
              const selectedGen = availableGens.find(g => g.id === genId)
              const label = selectedGen ? selectedGen.name : 'Custom Gen'
              return (
                <div className="px-2 py-1 bg-black text-white text-xs rounded-full flex items-center">
                  <span>{label}</span>
                </div>
              )
            })()}
          </>
        )}
      </div>

      {!hasMessages ? (
        // Initial state - Restructured for mobile
        <div className="flex-1 flex flex-col justify-between items-center px-4 pt-12 pb-4 md:justify-center md:py-12 md:px-6">
          {/* Top section: Logo and Title */}
          <div className="flex flex-col items-center text-center">
            <div className="mb-8">
              <TNSALogo />
            </div>
            <div className="flex flex-col items-center mb-4">
              <div className="text-xl font-semibold text-black">
                {activeGen ? (
                  <span className="inline-flex items-center gap-2">
                    <span>{activeGen.name}</span>
                  </span>
                ) : (
                  'What we will Do Today?'
                )}
              </div>
            </div>
          </div>

          {/* Bottom section: Input, Recommendations (desktop), and Footer */}
          <div className="w-full max-w-2xl">
            <div className="tnsa-chat-shell rounded-[28px] bg-[var(--surface)] p-4 sm:p-5 shadow-2xl
                            ring-0 border border-[var(--border)] accented
                            transition-all duration-300
                            hover:shadow-xl
                            outline-none focus-within:outline-none focus-visible:outline-none">
              <ChatInput
                ref={chatInputRef}
                onSend={handleSendMessage}
                onGenerateImage={handleGenerateImage}
                disabled={isStreaming}
                isStreaming={isStreaming}
                placeholder="Ask what's on your Mind?"
                className=""
              />
            </div>
            {/* Recommendations - Hidden on mobile */}
            <div className="mt-5 hidden md:block">
              <div className="text-xs font-semibold text-[var(--text-primary)] uppercase tracking-wide mb-2">Recommendations</div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                {[
                  { label: 'Check PM Kisan Eligibility', prompt: 'Am I eligible for PM Kisan? List eligibility, required documents, and a step-by-step apply guide.' },
                  { label: 'Draft RTI Application', prompt: 'Draft an RTI application asking for the road repair timeline for my area. Include placeholders for name, address, PIN and ward number.' },
                  { label: 'UPI AutoPay Help', prompt: 'Explain UPI AutoPay and how to cancel a mandate on PhonePe/Google Pay in simple steps.' },
                  { label: 'Bank Complaint Email', prompt: 'Write a professional email to my bank requesting reversal of a failed UPI debit. Include transaction ID and date placeholders.' },
                  { label: 'Translate to Hinglish', prompt: 'Translate this text to Hinglish with a friendly tone: ' },
                  { label: 'IRCTC Refund Rules', prompt: 'Explain IRCTC refund rules for waitlisted and partially confirmed tickets in bullet points.' },
                ].map(({ label, prompt }) => (
                  <button
                    key={label}
                    onClick={() => chatInputRef.current?.setValue(prompt)}
                    className="px-4 py-2 rounded-xl bg-[var(--surface)] text-[var(--text-primary)] border border-[var(--border)] accented text-sm text-left transition-all duration-200"
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
            {/* Footer */}
            <div className="text-center mt-4">
              <p className="text-sm text-black/70 font-medium">
                The Models can make Mistakes. Check Important Information.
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

                {/* Removed AI thinking dialogue */}

                <div ref={messagesEndRef} />
              </div>
            </div>
          </div>

          {/* Clean Input Without Bar - No Overlays */}
          <div className="sticky bottom-0 bg-[var(--background)]">
            <div className="px-6 py-6">
              <div className="max-w-4xl mx-auto">
                {/* Icon above the textbox */}
                {/* Hide logo in conversation view */}
                {/* Outer shell for textbox with black border */}
                <div className="tnsa-chat-shell rounded-[28px] bg-[var(--surface)] p-3 shadow-2xl
                                ring-0 border border-[var(--border)] accented
                                transition-all duration-300
                                hover:shadow-xl
                                outline-none focus-within:outline-none focus-visible:outline-none">
                  <ChatInput
                    ref={chatInputRef}
                    onSend={handleSendMessage}
                    onGenerateImage={handleGenerateImage}
                    disabled={isStreaming}
                    isStreaming={isStreaming}
                    placeholder="Ask what's on your Mind?"
                    className=""
                  />
                </div>

                {/* Recommendations only on main page; none shown during conversation */}

                {/* Footer */}
                <div className="text-center mt-4">
                  <p className="text-xs text-black/70 font-medium">
                    The Models can make Mistakes. Check Important Information.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </>
      )}

      {/* Global Styles for Smooth Experience */}
      <style jsx global>{`
        /* Remove any default outlines/rings from inputs inside tnsa-chat-input */
        .tnsa-chat-input textarea {
          outline: none !important;
          box-shadow: none !important;
          border: 0 !important;
          -webkit-appearance: none !important;
          appearance: none !important;
        }
        .tnsa-chat-input textarea:focus, .tnsa-chat-input textarea:focus-visible {
          outline: none !important;
          box-shadow: none !important;
          border: 0 !important;
        }

        /* Force shells to not show UA focus rings */
        .tnsa-chat-shell, .tnsa-chat-shell:focus, .tnsa-chat-shell:focus-within {
          outline: none !important;
          box-shadow: 0 24px 80px -40px rgba(0,0,0,0.35);
        }
        
        .scrollbar-hide {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
        .scrollbar-hide::-webkit-scrollbar {
          display: none;
        }
        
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

      {/* Gen Usage Dialog */}
      {isGenDialogOpen && activeGen && (
        <div className="fixed inset-0 z-40 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/30" onClick={() => setIsGenDialogOpen(false)} />
          <div className="relative z-50 w-full max-w-md bg-white border border-gray-200 rounded-2xl shadow-xl p-6">
            <div className="flex items-start gap-3">
              <div className="flex-1">
                <div className="text-base font-semibold text-gray-900">Using {activeGen.name}</div>
                <div className="text-sm text-gray-600 mt-1">This is your custom Gens assistant. Messages will use its instructions and base model.</div>
              </div>
            </div>
            <div className="mt-5 flex items-center justify-end gap-2">
              <button
                onClick={() => {
                  setCurrentModel('NGen 3.9 Lite')
                  setIsGenDialogOpen(false)
                }}
                className="px-3 py-2 rounded-lg border border-gray-200 text-sm text-gray-700 hover:bg-gray-50"
              >
                Switch to TNSA Model
              </button>
              <button
                onClick={() => setIsGenDialogOpen(false)}
                className="px-3 py-2 rounded-lg bg-black text-white text-sm hover:bg-gray-900"
              >
                Continue
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
