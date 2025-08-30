'use client'

import React, { useState, useCallback, useEffect, useRef, forwardRef, useImperativeHandle } from 'react'

export interface ChatInputRef {
  clear: () => void
  setValue: (value: string) => void
  focus: () => void
}

interface Props {
  onSend: (message: string) => void
  onGenerateImage?: (prompt: string) => Promise<void> | void
  disabled?: boolean
  placeholder?: string
  className?: string
  isStreaming?: boolean
}

const DEFAULT_MAX_HEIGHT = 250

const ChatInput = forwardRef<ChatInputRef, Props>(function ChatInput(
  { onSend, onGenerateImage, disabled = false, isStreaming = false, placeholder = 'Type a message...', className = '' },
  ref
) {
  const [value, setValue] = useState('')
  const [sending, setSending] = useState(false)
  const [imageMode, setImageMode] = useState(false)
  const [showOptions, setShowOptions] = useState(false)
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const optionsContainerRef = useRef<HTMLDivElement>(null)

  // Imperative API used by parent to preset, clear and focus
  useImperativeHandle(ref, () => ({
    clear: () => {
      setValue('')
      if (textareaRef.current) {
        textareaRef.current.style.height = 'auto'
        textareaRef.current.style.overflowY = 'hidden'
      }
    },
    setValue: (next: string) => {
      setValue(next)
      if (textareaRef.current) autoResize(textareaRef.current)
    },
    focus: () => textareaRef.current?.focus(),
  }))

  // Keep local sending in sync with stream state
  useEffect(() => {
    if (!isStreaming) setSending(false)
  }, [isStreaming])

  const autoResize = useCallback((el: HTMLTextAreaElement) => {
    el.style.height = 'auto'
    const dynamicCap = typeof window !== 'undefined' ? Math.min(window.innerHeight * 0.9, DEFAULT_MAX_HEIGHT) : DEFAULT_MAX_HEIGHT
    const isOverflown = el.scrollHeight > dynamicCap
    const next = Math.min(el.scrollHeight, dynamicCap)
    el.style.height = `${next}px`
    el.style.overflowY = isOverflown ? 'auto' : 'hidden'
  }, [])

  const handleChange = useCallback((e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setValue(e.target.value)
    autoResize(e.target)
  }, [autoResize])

  const handleSend = useCallback(async () => {
    const trimmed = value.trim()
    if (!trimmed || disabled || sending) return
    try {
      setSending(true)
      if (imageMode && onGenerateImage) {
        await onGenerateImage(trimmed)
      } else {
        await onSend(trimmed)
      }
      setValue('')
      if (textareaRef.current) {
        textareaRef.current.style.height = 'auto'
        textareaRef.current.style.overflowY = 'hidden'
      }
    } catch (err) {
      console.error('Failed to send message:', err)
    } finally {
      setSending(false)
    }
  }, [value, disabled, sending, onSend, imageMode, onGenerateImage])

  const handleKeyDown = useCallback((e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key !== 'Enter') return
    if (e.ctrlKey || e.metaKey) return // allow newline
    e.preventDefault()
    if (!sending) handleSend()
  }, [handleSend, sending])

  // Initialize height once mounted
  useEffect(() => {
    if (textareaRef.current) autoResize(textareaRef.current)
  }, [autoResize])

  // Close options menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (optionsContainerRef.current && !optionsContainerRef.current.contains(event.target as Node)) {
        setShowOptions(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [])

  return (
    <div className={`tnsa-chat-input ${className}`}>
      <div className="flex items-center gap-2 w-full">
        <div ref={optionsContainerRef} className="relative flex-shrink-0">
          <button
            type="button"
            onClick={() => setShowOptions(prev => !prev)}
            disabled={disabled || sending}
            className="flex-shrink-0 inline-flex items-center justify-center w-10 h-10 rounded-full transition-all duration-200 bg-black/5 hover:bg-black/10"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 20 20"
              fill="currentColor"
              className={`w-5 h-5 transition-transform duration-200 ${showOptions ? 'transform rotate-45' : ''}`}>
              <path d="M10.75 4.75a.75.75 0 00-1.5 0v4.5h-4.5a.75.75 0 000 1.5h4.5v4.5a.75.75 0 001.5 0v-4.5h4.5a.75.75 0 000-1.5h-4.5v-4.5z" />
            </svg>
          </button>
          {showOptions && (
            <div className="absolute bottom-full left-0 mb-2 w-max bg-white rounded-lg shadow-lg border border-gray-200 z-10">
              <button
                type="button"
                onClick={() => {
                  setImageMode(prev => !prev)
                  setShowOptions(false)
                }}
                disabled={disabled || sending}
                className={`w-full flex items-center gap-2 text-left p-2 rounded-lg transition-colors ${imageMode ? 'bg-gray-100' : 'hover:bg-gray-50'}`}>
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
                  <path d="M3.75 6.75A3.75 3.75 0 017.5 3h9a3.75 3.75 0 013.75 3.75v9A3.75 3.75 0 0116.5 19.5h-9A3.75 3.75 0 013.75 15.75v-9zM12 7.5a2.25 2.25 0 100 4.5 2.25 2.25 0 000-4.5zM6 16.125a6 6 0 0112 0c0 .207-.168.375-.375.375h-11.25a.375.375 0 01-.375-.375z" />
                </svg>
                <span className="text-sm font-medium">Create Image</span>
              </button>
            </div>
          )}
        </div>

        <textarea
          ref={textareaRef}
          value={value}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          placeholder={imageMode ? 'Describe the image you want to create...' : placeholder}
          disabled={disabled || sending}
          rows={1}
          className="w-full px-4 py-3.5 bg-transparent text-[var(--text-primary)] placeholder:text-black/40 text-[17px]
                     leading-relaxed resize-none outline-none border-0 focus:outline-none disabled:opacity-50
                     disabled:cursor-not-allowed focus:ring-0 focus-visible:ring-0 appearance-none shadow-none ring-0 overflow-hidden
                      focus:border-0 focus-visible:border-0"
          style={{ caretColor: 'var(--text-primary)', outline: 'none', boxShadow: 'none', WebkitAppearance: 'none' as any, overflow: 'hidden' }}
          data-gramm="false" data-gramm_editor="false" data-enable-grammarly="false"
          autoCorrect="off" autoComplete="off" autoCapitalize="off" spellCheck={false}
        />

        <button
          type="button"
          onClick={handleSend}
          disabled={disabled || sending || value.trim().length === 0}
          aria-label="Send message"
          className={`flex-shrink-0 inline-flex items-center justify-center w-10 h-10 rounded-full transition-colors self-end
             ${value.trim().length > 0 && !sending ? 'btn-accent hover:brightness-95' : 'bg-black/10 text-black/40 cursor-not-allowed'}`}
        >
          {imageMode ? (
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
              <path d="M3 6.75A2.25 2.25 0 015.25 4.5h1.086a2.25 2.25 0 001.59-.659l.828-.828A2.25 2.25 0 0110.343 2.5h3.314a2.25 2.25 0 011.59.659l.828.828a2.25 2.25 0 001.59.659H19.5A2.25 2.25 0 0121.75 6.75v10.5A2.25 2.25 0 0119.5 19.5h-14A2.25 2.25 0 013.25 17.25V6.75zM7.5 10.5a1.5 1.5 0 100 3 1.5 1.5 0 000-3zm10.06 6a.75.75 0 00.69-1.06l-2.19-4.377a.75.75 0 00-1.248-.14l-1.653 2.066-1.09-1.09a.75.75 0 00-1.06 0L6.22 16.56a.75.75 0 00.53 1.28h10.81z" />
            </svg>
          ) : (
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
              <path d="M12 19.5a.75.75 0 01-.75-.75V7.06L8.53 9.78a.75.75 0 11-1.06-1.06l4-4a.75.75 0 011.06 0l4 4a.75.75 0 11-1.06 1.06L12.75 7.06v11.69a.75.75 0 01-.75.75z" />
            </svg>
          )}
        </button>
      </div>
    </div>
  )
})

export default ChatInput