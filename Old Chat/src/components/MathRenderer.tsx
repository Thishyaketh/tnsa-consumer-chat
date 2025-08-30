'use client'

import { memo, useEffect, useRef } from 'react'

interface MathRendererProps {
  math: string
  displayMode?: boolean
  className?: string
}

const MathRenderer = memo(function MathRenderer({ 
  math, 
  displayMode = false, 
  className = '' 
}: MathRendererProps) {
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (containerRef.current && math) {
      try {
        // Dynamically import katex to avoid SSR issues
        import('katex').then((katex) => {
          if (containerRef.current) {
            katex.default.render(math, containerRef.current, {
              displayMode,
              throwOnError: false,
              errorColor: '#ff6b6b',
              strict: false,
              trust: false,
              macros: {
                "\\RR": "\\mathbb{R}",
                "\\NN": "\\mathbb{N}",
                "\\ZZ": "\\mathbb{Z}",
                "\\QQ": "\\mathbb{Q}",
                "\\CC": "\\mathbb{C}",
                "\\sum": "\\sum",
                "\\int": "\\int",
                "\\frac": "\\frac",
                "\\sqrt": "\\sqrt",
                "\\pi": "\\pi",
                "\\infty": "\\infty",
                "\\alpha": "\\alpha",
                "\\beta": "\\beta",
                "\\gamma": "\\gamma",
                "\\delta": "\\delta",
                "\\theta": "\\theta",
                "\\lambda": "\\lambda",
                "\\mu": "\\mu",
                "\\sigma": "\\sigma",
                "\\phi": "\\phi",
                "\\psi": "\\psi",
                "\\omega": "\\omega"
              }
            })
          }
        }).catch((error) => {
          console.error('Failed to load KaTeX:', error)
          if (containerRef.current) {
            containerRef.current.innerHTML = `<span class="text-red-400 bg-red-900/20 px-2 py-1 rounded text-xs">Math Error: ${math}</span>`
          }
        })
      } catch (error) {
        console.error('KaTeX rendering error:', error)
        if (containerRef.current) {
          containerRef.current.innerHTML = `<span class="text-red-400 bg-red-900/20 px-2 py-1 rounded text-xs">Math Error: ${math}</span>`
        }
      }
    }
  }, [math, displayMode])

  return (
    <div 
      ref={containerRef}
      className={`${displayMode ? 'text-center my-4 p-4 bg-gray-800/30 rounded-lg border border-gray-700/50' : 'inline-block'} ${className}`}
    />
  )
})

export default MathRenderer