'use client'

import React, { useState } from 'react'
import CompactSlider, { CompactSliderPresets } from './CompactSlider'

interface ModelParameterSlidersProps {
  onParametersChange?: (params: {
    contextWindow: number
    temperature: number
    topP: number
  }) => void
  initialValues?: {
    contextWindow?: number
    temperature?: number
    topP?: number
  }
  className?: string
}

export default function ModelParameterSliders({
  onParametersChange,
  initialValues = {},
  className = ''
}: ModelParameterSlidersProps) {
  const [contextWindow, setContextWindow] = useState(initialValues.contextWindow || 35501)
  const [temperature, setTemperature] = useState(initialValues.temperature || 0.70)
  const [topP, setTopP] = useState(initialValues.topP || 0.95)

  const handleContextWindowChange = (value: number) => {
    setContextWindow(value)
    onParametersChange?.({ contextWindow: value, temperature, topP })
  }

  const handleTemperatureChange = (value: number) => {
    setTemperature(value)
    onParametersChange?.({ contextWindow, temperature: value, topP })
  }

  const handleTopPChange = (value: number) => {
    setTopP(value)
    onParametersChange?.({ contextWindow, temperature, topP: value })
  }

  return (
    <div className={`space-y-6 ${className}`}>
      <CompactSlider
        label="Context Window"
        value={contextWindow}
        onChange={handleContextWindowChange}
        {...CompactSliderPresets.contextWindow(40000)}
      />

      <CompactSlider
        label="Temperature"
        value={temperature}
        onChange={handleTemperatureChange}
        {...CompactSliderPresets.temperature}
      />

      <CompactSlider
        label="Top P"
        value={topP}
        onChange={handleTopPChange}
        {...CompactSliderPresets.topP}
      />
    </div>
  )
}