'use client'

import { useEffect, useRef } from 'react'

interface PerformanceMetrics {
  renderTime: number
  memoryUsage?: number
  fps: number
}

export function usePerformanceMonitor(componentName: string, enabled = false) {
  const renderStartTime = useRef<number>()
  const frameCount = useRef(0)
  const lastTime = useRef(performance.now())
  const fpsRef = useRef(0)

  useEffect(() => {
    if (!enabled) return

    renderStartTime.current = performance.now()

    return () => {
      if (renderStartTime.current) {
        const renderTime = performance.now() - renderStartTime.current
        
        // Log performance metrics in development
        if (process.env.NODE_ENV === 'development') {
          console.log(`[Performance] ${componentName}:`, {
            renderTime: `${renderTime.toFixed(2)}ms`,
            memoryUsage: (performance as any).memory ? 
              `${((performance as any).memory.usedJSHeapSize / 1024 / 1024).toFixed(2)}MB` : 
              'N/A'
          })
        }
      }
    }
  })

  // FPS monitoring
  useEffect(() => {
    if (!enabled) return

    let animationId: number

    const measureFPS = () => {
      const now = performance.now()
      frameCount.current++

      if (now - lastTime.current >= 1000) {
        fpsRef.current = Math.round((frameCount.current * 1000) / (now - lastTime.current))
        frameCount.current = 0
        lastTime.current = now

        if (process.env.NODE_ENV === 'development' && fpsRef.current < 30) {
          console.warn(`[Performance] ${componentName} FPS: ${fpsRef.current}`)
        }
      }

      animationId = requestAnimationFrame(measureFPS)
    }

    animationId = requestAnimationFrame(measureFPS)

    return () => {
      if (animationId) {
        cancelAnimationFrame(animationId)
      }
    }
  }, [componentName, enabled])

  return {
    fps: fpsRef.current
  }
}

// Memory leak detection
export function useMemoryLeakDetection(componentName: string, enabled = false) {
  const mountTime = useRef(Date.now())
  const initialMemory = useRef<number>()

  useEffect(() => {
    if (!enabled || !(performance as any).memory) return

    initialMemory.current = (performance as any).memory.usedJSHeapSize

    return () => {
      if (initialMemory.current) {
        const currentMemory = (performance as any).memory.usedJSHeapSize
        const memoryDiff = currentMemory - initialMemory.current
        const timeAlive = Date.now() - mountTime.current

        if (memoryDiff > 5 * 1024 * 1024) { // 5MB threshold
          console.warn(`[Memory Leak] ${componentName}: +${(memoryDiff / 1024 / 1024).toFixed(2)}MB over ${timeAlive}ms`)
        }
      }
    }
  }, [componentName, enabled])
}

// Hook to detect slow renders
export function useSlowRenderDetection(componentName: string, threshold = 16, enabled = false) {
  const renderStart = useRef<number>()

  useEffect(() => {
    if (!enabled) return
    
    renderStart.current = performance.now()
  })

  useEffect(() => {
    if (!enabled || !renderStart.current) return

    const renderTime = performance.now() - renderStart.current
    
    if (renderTime > threshold) {
      console.warn(`[Slow Render] ${componentName}: ${renderTime.toFixed(2)}ms (threshold: ${threshold}ms)`)
    }
  })
}