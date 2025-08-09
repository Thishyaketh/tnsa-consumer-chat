'use client'

import { ChevronDown, Bot } from 'lucide-react'
import Image from 'next/image'

export default function ThinkingIndicator() {
  return (
    <div className="flex justify-start mb-8 animate-in fade-in duration-500">
      <div className="flex items-start">
        {/* Clean Avatar */}
        <div className="flex-shrink-0 mr-4">
          <div className="w-10 h-10 rounded-full bg-gray-800 border border-gray-700 flex items-center justify-center">
            <Bot className="w-5 h-5 text-white animate-pulse" />
          </div>
        </div>

        {/* Clean Thinking Content */}
        <div className="bg-gray-900 border border-gray-700 rounded-3xl px-6 py-4">
          <div className="flex items-center">
            {/* Animated Thinking Dots */}
            <div className="flex items-center space-x-1 mr-4">
              <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
              <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
              <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
            </div>
            
            <span className="text-gray-300 text-sm font-medium">AI is thinking...</span>
            
            {/* Clean Pulse Effect */}
            <div className="ml-3 w-3 h-3 bg-gray-400 rounded-full animate-ping"></div>
          </div>
        </div>
      </div>
    </div>
  )
}