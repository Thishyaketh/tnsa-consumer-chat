'use client'

import { useState, useRef, forwardRef, useImperativeHandle, useCallback } from 'react'

interface ChatInputProps {
  onSend: (message: string) => void
  disabled?: boolean
  placeholder?: string
  className?: string
}

export interface ChatInputRef {
  clear: () => void
  focus: () => void
  getValue: () => string
}

const ChatInput = forwardRef<ChatInputRef, ChatInputProps>(({
  onSend,
  disabled = false,
  placeholder = "Ask Anything...",
  className = ""
}, ref) => {
  const [value, setValue] = useState('')
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  // Expose methods to parent component
  useImperativeHandle(ref, () => ({
    clear: () => {
      setValue('')
      if (textareaRef.current) {
        textareaRef.current.style.height = 'auto'
        textareaRef.current.style.height = '56px'
      }
    },
    focus: () => {
      textareaRef.current?.focus()
    },
    getValue: () => value
  }))

  // Optimized input handler with better multiline support
  const handleChange = useCallback((e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const newValue = e.target.value
    setValue(newValue)
    
    // Auto-resize with better handling for multiline content
    requestAnimationFrame(() => {
      const textarea = e.target
      textarea.style.height = 'auto'
      
      // Calculate proper height based on content
      const scrollHeight = textarea.scrollHeight
      const lineHeight = 24 // Approximate line height in pixels
      const padding = 32 // Top and bottom padding
      const minHeight = 56
      const maxHeight = 200
      
      // Ensure minimum height and respect maximum
      const newHeight = Math.max(minHeight, Math.min(scrollHeight + padding, maxHeight))
      textarea.style.height = newHeight + 'px'
    })
  }, [])

  // Handle Enter key
  const handleKeyDown = useCallback((e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }, [])

  // Send message - optimized
  const handleSend = useCallback(() => {
    const message = value.trim()
    if (message && !disabled) {
      onSend(message)
      setValue('')
      // Reset height smoothly
      requestAnimationFrame(() => {
        if (textareaRef.current) {
          textareaRef.current.style.height = 'auto'
          textareaRef.current.style.height = '56px'
        }
      })
    }
  }, [value, disabled, onSend])

  return (
    <div className={`relative w-full mx-auto ${className}`}>
      {/* Clean Attachment Button */}
      <div className="absolute left-4 top-1/2 transform -translate-y-1/2 z-10">
        <button className="p-2 rounded-full hover:bg-gray-700 transition-all duration-200 group">
          <svg
            className="w-5 h-5 text-gray-500 group-hover:text-gray-400 transition-colors duration-200"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.5}
              d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13"
            />
          </svg>
        </button>
      </div>

      {/* Clean Solid Input Field - No Overlays */}
      <textarea
        ref={textareaRef}
        value={value}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        disabled={disabled}
        rows={1}
        className={`w-full bg-gray-800 border border-gray-600 pl-14 pr-20 py-4 text-white text-base font-medium resize-none min-h-[60px] max-h-[200px] focus:outline-none focus:ring-1 focus:ring-gray-500 focus:border-gray-500 focus:bg-gray-700 placeholder-gray-400 placeholder:text-base hover:bg-gray-700 hover:border-gray-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200 ${
          value.includes('\n') || value.length > 50 
            ? 'rounded-2xl' // Clean rounded corners for multiline
            : 'rounded-full' // Pill shape for single line
        }`}
        style={{
          scrollbarWidth: 'none',
          msOverflowStyle: 'none',
          lineHeight: '1.6',
          wordWrap: 'break-word',
          overflowWrap: 'break-word',
          whiteSpace: 'pre-wrap',
          fontFamily: 'var(--font-space-grotesk)',
        }}
      />

      {/* Clean Solid Send Button - No Overlays */}
      <button
        onClick={handleSend}
        disabled={!value.trim() || disabled}
        className={`absolute right-3 top-1/2 transform -translate-y-1/2 rounded-full w-10 h-10 flex items-center justify-center transition-colors duration-200 ${
          !value.trim() || disabled
            ? 'bg-gray-600 cursor-not-allowed text-gray-400'
            : 'bg-gray-300 text-gray-800 hover:bg-gray-200'
        }`}
      >
        {disabled ? (
          <div className="w-4 h-4 border-2 border-gray-300 border-t-transparent rounded-full animate-spin" />
        ) : (
          <svg
            className="w-5 h-5 text-current transition-transform duration-200"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"
            />
          </svg>
        )}
      </button>

      {/* Character Counter for Long Messages */}
      {value.length > 100 && (
        <div className="absolute -bottom-6 right-0 text-xs text-gray-500">
          {value.length}/2000
        </div>
      )}

      {/* Hide scrollbar */}
      <style jsx>{`
        textarea::-webkit-scrollbar {
          display: none;
        }
      `}</style>
    </div>
  )
})

ChatInput.displayName = 'ChatInput'

export default ChatInput