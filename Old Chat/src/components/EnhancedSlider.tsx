'use client'

import React, { useState, useRef, useEffect, useCallback } from 'react'

interface EnhancedSliderProps {
  label: string
  value: number
  onChange: (value: number) => void
  min: number
  max: number
  step?: number
  unit?: string
  description?: string
  formatValue?: (value: number) => string
  className?: string
  disabled?: boolean
  showMinMax?: boolean
  size?: 'sm' | 'md' | 'lg'
  variant?: 'default' | 'compact' | 'minimal'
}

export default function EnhancedSlider({
  label,
  value,
  onChange,
  min,
  max,
  step = 1,
  unit = '',
  description,
  formatValue,
  className = '',
  disabled = false,
  showMinMax = true,
  size = 'md',
  variant = 'default'
}: EnhancedSliderProps) {
  const [isDragging, setIsDragging] = useState(false)
  const [showTooltip, setShowTooltip] = useState(false)
  const [isTouching, setIsTouching] = useState(false)
  const sliderRef = useRef<HTMLInputElement>(null)
  const tooltipRef = useRef<HTMLDivElement>(null)
  const trackRef = useRef<HTMLDivElement>(null)

  const percentage = ((value - min) / (max - min)) * 100
  const displayValue = formatValue ? formatValue(value) : `${value.toLocaleString()}${unit}`

  // Size configurations optimized for mobile
  const sizeConfig = {
    sm: {
      track: 'h-2',
      thumb: 'w-5 h-5',
      thumbInner: 'w-2 h-2',
      label: 'text-xs',
      value: 'text-xs px-2 py-1',
      minMax: 'text-xs'
    },
    md: {
      track: 'h-3',
      thumb: 'w-7 h-7', // Slightly larger for better touch targets
      thumbInner: 'w-2.5 h-2.5',
      label: 'text-sm',
      value: 'text-sm px-3 py-1.5',
      minMax: 'text-xs'
    },
    lg: {
      track: 'h-4',
      thumb: 'w-9 h-9', // Even larger for accessibility
      thumbInner: 'w-3 h-3',
      label: 'text-base',
      value: 'text-base px-4 py-2',
      minMax: 'text-sm'
    }
  }

  const config = sizeConfig[size]

  // Enhanced interaction handlers
  const handleMouseDown = useCallback(() => {
    if (!disabled) {
      setIsDragging(true)
      setShowTooltip(true)
    }
  }, [disabled])

  const handleMouseUp = useCallback(() => {
    setIsDragging(false)
    if (!isTouching) {
      setTimeout(() => setShowTooltip(false), 150)
    }
  }, [isTouching])

  const handleMouseEnter = useCallback(() => {
    if (!disabled && !isTouching) {
      setShowTooltip(true)
    }
  }, [disabled, isTouching])

  const handleMouseLeave = useCallback(() => {
    if (!isDragging && !isTouching) {
      setShowTooltip(false)
    }
  }, [isDragging, isTouching])

  // Touch handlers optimized for mobile
  const handleTouchStart = useCallback(() => {
    if (!disabled) {
      setIsTouching(true)
      setIsDragging(true)
      setShowTooltip(true)
    }
  }, [disabled])

  const handleTouchEnd = useCallback(() => {
    setIsTouching(false)
    setIsDragging(false)
    setTimeout(() => setShowTooltip(false), 300)
  }, [])

  // Keyboard navigation
  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (disabled) return
    
    let newValue = value
    const stepSize = step
    
    switch (e.key) {
      case 'ArrowLeft':
      case 'ArrowDown':
        newValue = Math.max(min, value - stepSize)
        e.preventDefault()
        break
      case 'ArrowRight':
      case 'ArrowUp':
        newValue = Math.min(max, value + stepSize)
        e.preventDefault()
        break
      case 'Home':
        newValue = min
        e.preventDefault()
        break
      case 'End':
        newValue = max
        e.preventDefault()
        break
      case 'PageDown':
        newValue = Math.max(min, value - stepSize * 10)
        e.preventDefault()
        break
      case 'PageUp':
        newValue = Math.min(max, value + stepSize * 10)
        e.preventDefault()
        break
    }
    
    if (newValue !== value) {
      onChange(newValue)
      setShowTooltip(true)
      setTimeout(() => setShowTooltip(false), 1000)
    }
  }, [disabled, value, step, min, max, onChange])

  useEffect(() => {
    const handleGlobalMouseUp = () => {
      if (isDragging) {
        setIsDragging(false)
        if (!isTouching) {
          setTimeout(() => setShowTooltip(false), 150)
        }
      }
    }

    const handleGlobalTouchEnd = () => {
      if (isTouching) {
        setIsTouching(false)
        setIsDragging(false)
        setTimeout(() => setShowTooltip(false), 300)
      }
    }

    document.addEventListener('mouseup', handleGlobalMouseUp)
    document.addEventListener('touchend', handleGlobalTouchEnd)
    
    return () => {
      document.removeEventListener('mouseup', handleGlobalMouseUp)
      document.removeEventListener('touchend', handleGlobalTouchEnd)
    }
  }, [isDragging, isTouching])

  const renderLabel = () => {
    if (variant === 'minimal') return null
    
    return (
      <div className="flex items-center justify-between mb-3">
        <div className="flex-1">
          <label className={`block font-medium text-white mb-1 ${config.label}`}>
            {label}
          </label>
          {description && variant !== 'compact' && (
            <p className="text-xs text-gray-400 leading-relaxed">
              {description}
            </p>
          )}
        </div>
        <div className="ml-4 flex-shrink-0">
          <div className={`bg-[#1a1a1a] border-2 border-purple-500 text-purple-400 rounded-xl font-bold min-w-[5rem] text-center shadow-sm transition-all duration-200 ${config.value} ${isDragging ? 'scale-105 shadow-lg border-purple-400 bg-purple-500 text-white' : 'hover:bg-purple-500/10'}`}>
            {displayValue}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className={`${variant === 'compact' ? 'space-y-2' : 'space-y-3'} ${className}`}>
      {renderLabel()}

      {/* Slider Container */}
      <div className="relative" ref={trackRef}>
        {/* Slider Track Background */}
        <div className={`relative ${config.track} bg-gray-700 border border-gray-600 rounded-full overflow-hidden transition-all duration-200 ${isDragging ? 'shadow-inner border-purple-500' : ''}`}>
          {/* Progress Fill with Gradient */}
          <div 
            className={`absolute top-0 left-0 h-full rounded-full transition-all duration-200 ease-out ${
              disabled 
                ? 'bg-gray-600' 
                : 'bg-gradient-to-r from-purple-600 via-purple-500 to-purple-400'
            }`}
            style={{ width: `${percentage}%` }}
          />
          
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
            onMouseEnter={handleMouseEnter}
            onMouseLeave={handleMouseLeave}
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
            onKeyDown={handleKeyDown}
            disabled={disabled}
            aria-label={`${label}: ${displayValue}`}
            aria-valuemin={min}
            aria-valuemax={max}
            aria-valuenow={value}
            className={`
              absolute top-0 left-0 w-full h-full opacity-0 cursor-pointer focus:outline-none
              ${disabled ? 'cursor-not-allowed' : 'cursor-grab active:cursor-grabbing'}
            `}
            style={{ zIndex: 10 }}
          />
          
          {/* Custom Thumb */}
          <div 
            className={`
              absolute top-1/2 ${config.thumb} bg-[#1a1a1a] border-2 rounded-full shadow-lg transform -translate-y-1/2 -translate-x-1/2 transition-all duration-200 ease-out pointer-events-none
              ${isDragging || isTouching ? 'scale-110 shadow-xl border-4' : 'hover:scale-105'}
              ${disabled ? 'opacity-50 border-gray-600' : 'border-purple-500'}
            `}
            style={{ 
              left: `${Math.max(12, Math.min(percentage, 88))}%`, // Constrain thumb within track bounds
              zIndex: 20
            }}
          >
            {/* Inner dot */}
            <div className={`
              absolute top-1/2 left-1/2 ${config.thumbInner} rounded-full transform -translate-x-1/2 -translate-y-1/2 transition-all duration-200
              ${disabled ? 'bg-gray-600' : 'bg-purple-500'}
              ${isDragging || isTouching ? 'scale-105' : ''}
            `} />
            
            {/* Subtle glow effect when active */}
            {(isDragging || isTouching) && !disabled && (
              <div className="absolute inset-0 rounded-full bg-purple-500 opacity-10 blur-sm scale-150" />
            )}
          </div>
        </div>

        {/* Enhanced Tooltip */}
        {showTooltip && !disabled && (
          <div
            ref={tooltipRef}
            className={`
              absolute -top-14 transform -translate-x-1/2 px-4 py-2 bg-gray-800 text-white text-sm font-semibold rounded-xl shadow-xl border border-gray-600 pointer-events-none transition-all duration-200 ease-out z-30 backdrop-blur-sm
              ${isDragging || isTouching ? 'scale-110 -top-16' : ''}
            `}
            style={{ left: `${percentage}%` }}
          >
            <div className="flex items-center gap-2">
              <span className="text-purple-400">●</span>
              {displayValue}
            </div>
            {/* Enhanced Arrow */}
            <div className="absolute top-full left-1/2 transform -translate-x-1/2">
              <div className="w-0 h-0 border-l-[6px] border-r-[6px] border-t-[6px] border-transparent border-t-gray-800" />
              <div className="absolute -top-[1px] left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-[5px] border-r-[5px] border-t-[5px] border-transparent border-t-gray-800" />
            </div>
          </div>
        )}

        {/* Min/Max Labels */}
        {showMinMax && variant !== 'minimal' && (
          <div className={`flex justify-between mt-2 ${config.minMax} text-gray-400`}>
            <span className="flex items-center gap-1">
              <span className="text-gray-500">Min:</span>
              {formatValue ? formatValue(min) : `${min.toLocaleString()}${unit}`}
            </span>
            <span className="flex items-center gap-1">
              <span className="text-gray-500">Max:</span>
              {formatValue ? formatValue(max) : `${max.toLocaleString()}${unit}`}
            </span>
          </div>
        )}
      </div>
    </div>
  )
}

// Enhanced preset slider configurations for consumer chat
export const SliderPresets = {
  temperature: {
    min: 0,
    max: 2,
    step: 0.01,
    formatValue: (value: number) => value.toFixed(2),
    description: "Controls randomness. Lower = focused, higher = creative.",
    size: 'md' as const,
    showMinMax: true
  },
  topP: {
    min: 0,
    max: 1,
    step: 0.01,
    formatValue: (value: number) => value.toFixed(2),
    description: "Nucleus sampling. Controls response diversity.",
    size: 'md' as const,
    showMinMax: true
  },
  contextWindow: (maxLimit: number) => ({
    min: 1,
    max: maxLimit,
    step: maxLimit > 10000 ? 1000 : maxLimit > 1000 ? 100 : 10,
    formatValue: (value: number) => {
      if (value >= 1000000) {
        return `${(value / 1000000).toFixed(1)}M`
      }
      if (value >= 1000) {
        return `${(value / 1000).toFixed(value >= 10000 ? 0 : 1)}K`
      }
      return value.toLocaleString()
    },
    description: `Context window size. How much history the model remembers.`,
    size: 'md' as const,
    showMinMax: true
  }),
  maxTokens: (maxLimit: number) => ({
    min: 1,
    max: maxLimit,
    step: maxLimit > 10000 ? 100 : maxLimit > 1000 ? 50 : 10,
    formatValue: (value: number) => {
      if (value >= 1000000) {
        return `${(value / 1000000).toFixed(1)}M`
      }
      if (value >= 1000) {
        return `${(value / 1000).toFixed(value >= 10000 ? 0 : 1)}K`
      }
      return value.toLocaleString()
    },
    description: `Maximum response length in tokens.`,
    size: 'md' as const,
    showMinMax: true
  })
}

// Utility function to create a slider with preset configuration
export const createPresetSlider = (
  preset: keyof typeof SliderPresets,
  overrides: Partial<EnhancedSliderProps> = {},
  ...args: any[]
) => {
  const config = typeof SliderPresets[preset] === 'function' 
    ? (SliderPresets[preset] as any)(...args)
    : SliderPresets[preset]
    
  return {
    ...config,
    ...overrides
  }
}