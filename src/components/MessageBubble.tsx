'use client'

import { useState, useEffect, useMemo, useCallback } from 'react'
import { Message } from '@/contexts/ChatContext'
import { Bot, User, ChevronDown, ChevronRight } from 'lucide-react'
import CodeBlock from './CodeBlock'

interface MessageBubbleProps {
  message: Message
}

// Helper function to extract <think> content and the rest
function extractThinkContent(content: string) {
  const thinkMatch = content.match(/<think>([\s\S]*?)<\/think>/);
  if (thinkMatch) {
    return {
      think: thinkMatch[1].trim(),
      answer: content.replace(thinkMatch[0], '').trim()
    };
  }
  return { think: null, answer: content };
}

export default function MessageBubble({ message }: MessageBubbleProps) {
  const [isThinkExpanded, setIsThinkExpanded] = useState(false)
  const [thinkingTime, setThinkingTime] = useState<number | null>(null)
  const [startTime] = useState(Date.now())
  const isUser = message.role === 'user'
  const isSystem = message.role === 'system'

  // Memoize the extracted content to prevent unnecessary re-computations
  const { think, answer } = useMemo(() => {
    if (isUser) {
      return { think: null, answer: message.content }
    }
    return extractThinkContent(message.content)
  }, [message.content, isUser])

  if (isSystem) return null

  // Calculate thinking time when message is complete
  useEffect(() => {
    if (!isUser && think && answer && !thinkingTime) {
      const endTime = Date.now()
      const duration = Math.round((endTime - startTime) / 1000)
      setThinkingTime(duration)
    }
  }, [think, answer, isUser, startTime, thinkingTime])

  const handleThinkToggle = useCallback(() => {
    setIsThinkExpanded(!isThinkExpanded)
  }, [isThinkExpanded])

  // Check if content is very long to apply special styling
  const isLongContent = useMemo(() => {
    const contentLength = (answer || message.content).length
    return contentLength > 1000 // Consider content long if over 1000 characters
  }, [answer, message.content])

  return (
    <div className={`flex mb-8 ${isUser ? 'justify-end' : 'justify-start'} group`}>
      <div className={`flex items-start max-w-[85%] ${isUser ? 'flex-row-reverse' : 'flex-row'}`}>
        {/* Clean Avatar */}
        <div className={`flex-shrink-0 ${isUser ? 'ml-4' : 'mr-4'}`}>
          <div className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors duration-200 ${
            isUser 
              ? 'bg-gray-300 text-gray-800' 
              : 'bg-gray-800 border border-gray-700'
          }`}>
            {isUser ? (
              <User className="w-5 h-5 text-gray-800" />
            ) : (
              <Bot className="w-5 h-5 text-white" />
            )}
          </div>
        </div>

        {/* Clean Message Content */}
        <div
          className={`text-sm leading-relaxed transition-all duration-300 ${
            isUser
              ? 'px-6 py-4 bg-gray-200 text-gray-900 rounded-3xl rounded-br-lg'
              : 'text-white'
          } ${isLongContent ? 'max-w-full' : ''}`}
        >
          {/* Clean Think Section */}
          {!isUser && think && (
            <div className="mb-6 pb-4">
              <button
                onClick={handleThinkToggle}
                className="flex items-center gap-3 text-left hover:bg-gray-800/30 rounded-lg px-3 py-2 transition-all duration-300 w-full group/think"
                aria-expanded={isThinkExpanded}
                aria-label={isThinkExpanded ? 'Collapse thinking process' : 'Expand thinking process'}
              >
                <div className="flex items-center gap-3">
                  <div className="w-5 h-5 rounded-full bg-gray-700 flex items-center justify-center">
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-pulse"></div>
                  </div>
                  <span className="text-gray-400 text-sm font-medium">
                    {thinkingTime ? `Thought for ${thinkingTime}s` : 'Thinking...'}
                  </span>
                </div>
                <div className="flex-1"></div>
                <div className="transition-transform duration-200 group-hover/think:scale-110">
                  {isThinkExpanded ? (
                    <ChevronDown className="w-4 h-4 text-gray-500" />
                  ) : (
                    <ChevronRight className="w-4 h-4 text-gray-500" />
                  )}
                </div>
              </button>
              
              {isThinkExpanded && (
                <div className="mt-4 p-4 bg-gray-800 rounded-lg max-h-80 overflow-y-auto">
                  <div className="text-gray-400 text-sm leading-relaxed whitespace-pre-wrap break-words font-mono">
                    {think}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Clean Message Content - No Bubble for Assistant */}
          {isUser ? (
            <div className="whitespace-pre-wrap break-words font-medium leading-relaxed">
              {message.content}
            </div>
          ) : (
            <div className={`${isLongContent ? 'max-w-full' : ''}`}>
              <CodeBlock message={answer || message.content} />
            </div>
          )}
        </div>
      </div>
    </div>
  )
}