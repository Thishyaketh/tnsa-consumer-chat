'use client'

import React, { useEffect, useMemo, useRef, useState } from 'react'

type IconKind = 'think' | 'wiki' | 'send'
type Variant = 'pill' | 'circle'

interface CanvasButtonProps {
  label?: string
  icon: IconKind
  variant?: Variant
  active?: boolean
  onClick?: () => void
  title?: string
  className?: string
}

function drawRoundedRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  const radius = Math.min(r, h / 2, w / 2)
  ctx.beginPath()
  ctx.moveTo(x + radius, y)
  ctx.arcTo(x + w, y, x + w, y + h, radius)
  ctx.arcTo(x + w, y + h, x, y + h, radius)
  ctx.arcTo(x, y + h, x, y, radius)
  ctx.arcTo(x, y, x + w, y, radius)
  ctx.closePath()
}

function drawIcon(ctx: CanvasRenderingContext2D, kind: IconKind, cx: number, cy: number, color: string) {
  ctx.save()
  ctx.lineWidth = 1.8
  ctx.strokeStyle = color
  ctx.fillStyle = color

  if (kind === 'think') {
    // Bulb: circle + base
    ctx.beginPath()
    ctx.arc(cx, cy - 2, 7, 0, Math.PI * 2)
    ctx.stroke()
    // Neck
    ctx.beginPath()
    ctx.moveTo(cx - 4, cy + 5)
    ctx.lineTo(cx + 4, cy + 5)
    ctx.stroke()
    // Base
    drawRoundedRect(ctx, cx - 5, cy + 6, 10, 4, 2)
    ctx.fill()
  } else if (kind === 'wiki') {
    // Globe: circle + meridians and latitude
    ctx.beginPath()
    ctx.arc(cx, cy, 8, 0, Math.PI * 2)
    ctx.stroke()
    ctx.beginPath()
    ctx.moveTo(cx - 8, cy)
    ctx.lineTo(cx + 8, cy)
    ctx.stroke()
    ctx.beginPath()
    ctx.ellipse(cx, cy, 6, 8, 0, 0, Math.PI * 2)
    ctx.stroke()
  } else if (kind === 'send') {
    // Paper plane
    ctx.beginPath()
    ctx.moveTo(cx - 7, cy - 7)
    ctx.lineTo(cx + 7, cy)
    ctx.lineTo(cx - 7, cy + 7)
    ctx.lineTo(cx - 3, cy)
    ctx.closePath()
    ctx.stroke()
  }

  ctx.restore()
}

export default function CanvasButton({ label, icon, variant = 'pill', active = false, onClick, title, className }: CanvasButtonProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [hovered, setHovered] = useState(false)

  const { width, height, paddingX, radius } = useMemo(() => {
    if (variant === 'circle') {
      return { width: 40, height: 40, paddingX: 0, radius: 20 }
    }
    // pill
    return { width: 120, height: 40, paddingX: 14, radius: 14 }
  }, [variant])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const dpr = window.devicePixelRatio || 1
    // Compute dynamic width for pill based on text
    let cssWidth = width
    if (variant === 'pill' && label) {
      // create a temp context for measuring
      ctx.font = `14px Space Grotesk, Inter, sans-serif`
      const textW = ctx.measureText(label).width
      cssWidth = Math.max(90, Math.ceil(textW + paddingX * 2 + 28)) // icon area + padding
    }

    canvas.style.width = `${cssWidth}px`
    canvas.style.height = `${height}px`
    canvas.width = Math.round(cssWidth * dpr)
    canvas.height = Math.round(height * dpr)

    ctx.scale(dpr, dpr)

    // Colors
    const border = active ? '#F3D9B1' : '#E5E7EB'
    const fill = active ? '#FFF3E3' : '#FFFFFF'
    const text = active ? '#8B5E34' : '#111827'
    const iconColor = active ? '#B7791F' : '#374151'
    const hoverShadow = hovered ? 'rgba(0,0,0,0.06)' : 'rgba(0,0,0,0.03)'

    // Shadow
    ctx.clearRect(0, 0, cssWidth, height)
    ctx.save()
    ctx.shadowColor = hoverShadow
    ctx.shadowBlur = hovered ? 10 : 6
    ctx.shadowOffsetY = 2

    // Background
    drawRoundedRect(ctx, 0.5, 0.5, cssWidth - 1, height - 1, radius)
    ctx.fillStyle = fill
    ctx.fill()
    ctx.restore()

    // Border
    ctx.lineWidth = 1
    ctx.strokeStyle = border
    drawRoundedRect(ctx, 0.5, 0.5, cssWidth - 1, height - 1, radius)
    ctx.stroke()

    // Icon
    const iconX = variant === 'circle' ? cssWidth / 2 : 16
    const iconY = height / 2
    drawIcon(ctx, icon, iconX, iconY, iconColor)

    // Text
    if (variant === 'pill' && label) {
      ctx.font = `500 14px Space Grotesk, Inter, sans-serif`
      ctx.fillStyle = text
      ctx.textBaseline = 'middle'
      ctx.fillText(label, iconX + 16, iconY)
    }
  }, [label, icon, variant, active, hovered, width, height, paddingX, radius])

  const handleKey = (e: React.KeyboardEvent<HTMLCanvasElement>) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      onClick?.()
    }
  }

  return (
    <canvas
      ref={canvasRef}
      role="button"
      tabIndex={0}
      aria-label={title || label || icon}
      onClick={() => onClick?.()}
      onKeyDown={handleKey}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className={className}
      style={{ display: 'inline-block', cursor: 'pointer' }}
    />
  )
}


