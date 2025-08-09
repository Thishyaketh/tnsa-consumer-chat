'use client'

import React, { useState, useRef, useCallback } from 'react'

interface CompactSliderProps {
  label: string
  value: number
  onChange: (value: number) => void
  min: number
  max: number
  step?: number
  formatValue?: (value: number) => string
  className?: string
  disabled?: boolean
}

export default function CompactSlider({
  label,
  value,
  onChange,
  min,
  max,
  step = 1,
  formatValue,
  className = '',
  disabled = false
}: CompactSliderProps) {
  const [isDragging, setIsDragging] = useState(false)
  const sliderRef = useRef<HTMLInputElement>(null)

  const percentage = ((value - min) / (max - min)) * 100
  const displayValue = formatValue ? formatValue(value) : value.toLocaleString()

  const handleMouseDown = useCallback(() => {
    if (!disabled) {
      setIsDragging(true)
    }
  }, [disabled])

  const handleMouseUp = useCallback(() => {
    setIsDragging(false)
  }, [])

  return (
    <div className={`space-y-4 ${className}`}>
      {/* Label */}
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-medium text-white">
          {label}
        </h3>
      </div>

      {/* Slider Container */}
      <div className="relative">
        {/* Background Track */}
        <div className="relative h-12 bg-gray-700 border-2 border-gray-600 rounded-2xl overflow-hidden transition-all duration-200">
          {/* Progress Fill */}
          <div 
            className="absolute top-0 left-0 h-full bg-purple-600 rounded-2xl transition-all duration-200 ease-out"
            style={{ width: `${percentage}%` }}
          />
          
          {/* Value Display */}
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="bg-[#1a1a1a] border-2 border-purple-400 text-purple-300 px-4 py-1.5 rounded-xl font-bold text-sm shadow-lg backdrop-blur-sm">
              {displayValue}
            </div>
          </div>
          
          {/* Slider Input */}
          <input
            ref={sliderRef}
            type="range"
            min={min}
            max={max}
            step={step}
            value={value}
            onChange={(e) => onChange(Number(e.target.value))}
            onMouseDown={handleMouseDown}
            onMouseUp={handleMouseUp}
            disabled={disabled}
            aria-label={`${label}: ${displayValue}`}
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer focus:outline-none"
          />
          
          {/* Thumb */}
          <div 
            className={`
              absolute top-1/2 w-8 h-8 bg-[#1a1a1a] border-2 border-purple-500 rounded-full shadow-lg transform -translate-y-1/2 -translate-x-1/2 transition-all duration-200 ease-out pointer-events-none
              ${isDragging ? 'scale-110 shadow-xl border-4' : 'hover:scale-105'}
              ${disabled ? 'opacity-50 border-gray-600' : ''}
            `}
            style={{ 
              left: `${Math.max(16, Math.min(percentage, 84))}%`, // Constrain thumb within track bounds
              zIndex: 10
            }}
          >
            {/* Inner dot */}
            <div className="absolute top-1/2 left-1/2 w-2 h-2 bg-purple-500 rounded-full transform -translate-x-1/2 -translate-y-1/2" />
          </div>
        </div>

        {/* Min/Max Labels */}
        <div className="flex justify-between mt-2 text-sm text-gray-400">
          <span>{formatValue ? formatValue(min) : min.toLocaleString()}</span>
          <span>Max: {formatValue ? formatValue(max) : max.toLocaleString()}</span>
        </div>
      </div>
    </div>
  )
}

// Preset configurations for compact sliders
export const CompactSliderPresets = {
  contextWindow: (maxLimit: number) => ({
    min: 1,
    max: maxLimit,
    step: maxLimit > 10000 ? 1000 : 100,
    formatValue: (value: number) => {
      if (value >= 1000) {
        return `${(value / 1000).toFixed(0)}K`
      }
      return value.toLocaleString()
    }
  }),
  temperature: {
    min: 0,
    max: 2,
    step: 0.01,
    formatValue: (value: number) => value.toFixed(2)
  },
  topP: {
    min: 0,
    max: 1,
    step: 0.01,
    formatValue: (value: number) => value.toFixed(2)
  }
}