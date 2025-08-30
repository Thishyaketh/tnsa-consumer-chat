'use client'

import { useState, useEffect, useCallback, memo } from 'react'
import { Zap, Stars, Brain, Cpu, ChevronDown, Check as CheckIcon, X, Bot } from 'lucide-react'
import { useGens } from '@/contexts/GensContext'

interface Model {
  id: string
  name: string
  description: string
  icon: React.ElementType
}

// Model configurations with descriptions and icons (monochrome icons)
const modelConfigs: Record<string, { description: string; icon: React.ElementType }> = {
  'NGen 3.9 Pro': { description: 'Best for Anything.', icon: Stars },
  'NGen 3.9 Lite': { description: 'Light model for everyday tasks', icon: Zap },
}

interface ModelPickerProps {
  selectedModel: string
  onModelChange: (modelId: string) => void
}

const ModelPicker = memo(function ModelPicker({ selectedModel, onModelChange }: ModelPickerProps) {
  const { availableGens } = useGens()
  const [isOpen, setIsOpen] = useState(false)
  const [models, setModels] = useState<Model[]>([])
  const [loading, setLoading] = useState(true)

  // Optimized model fetching with error handling
  useEffect(() => {
    let isMounted = true

    const fetchModels = async () => {
      try {
        const controller = new AbortController()
        const timeoutId = setTimeout(() => controller.abort(), 10000) // 10s timeout

        const response = await fetch('/api/models', {
          signal: controller.signal
        })

        clearTimeout(timeoutId)

        if (!isMounted) return

        const data = await response.json()

         if (data.models && Array.isArray(data.models)) {
           // Map backend IDs to friendly names where possible
           const mapped = data.models.map((id: string) => {
             const friendly = id
               .replace('NGen3.9-Pro', 'NGen 3.9 Pro')
               .replace('NGen3.9-Lite', 'NGen 3.9 Lite')
               .replace('NGen3.9-Max', 'NGen 3.9 Max')
             return friendly
           })
           const unique = Array.from(new Set(mapped)) as string[]
           // Only allow TNSA models (Lite/Pro/Max)
           const allowed = new Set(['NGen 3.9 Lite', 'NGen 3.9 Pro'])
           const filtered = unique.filter((name) => allowed.has(name))
           const baseModelList: Model[] = filtered.map((name) => ({
             id: name,
             name,
             description: modelConfigs[name]?.description || 'AI model for various tasks',
             icon: modelConfigs[name]?.icon || Cpu
           }))

           // Do NOT include Gens in the picker list
           setModels(baseModelList)
         }
      } catch (error) {
        if (!isMounted) return

        console.error('Failed to fetch models:', error)
        // Fallback models
        const fallbackModels = [
          { id: 'NGen 3.9 Lite', name: 'NGen 3.9 Lite', description: 'Light model for everyday tasks', icon: Zap },
          { id: 'NGen 3.9 Pro', name: 'NGen 3.9 Pro', description: 'Best for Anything.', icon: Stars },
        ]

        // Do NOT include Gens in the picker list
        setModels(fallbackModels)
      } finally {
        if (isMounted) {
          setLoading(false)
        }
      }
    }

    fetchModels()

    return () => {
      isMounted = false
    }
  }, [availableGens])

  // Determine what to display on the trigger button.
  // If a Gen is selected, show the Gen name; otherwise show the selected TNSA model.
  const baseSelected = models.find(m => m.id === selectedModel)
  let currentModel = baseSelected || models[0]
  if (!baseSelected && selectedModel && selectedModel.startsWith('gen:')) {
    const genId = selectedModel.replace('gen:', '')
    const selectedGen = availableGens.find((g) => g.id === genId)
    if (selectedGen) {
      currentModel = {
        id: selectedModel,
        name: `${selectedGen.icon || '🤖'} ${selectedGen.name}`,
        description: selectedGen.description || 'Custom Assistant',
        icon: Bot,
      }
    }
  }

  // Optimized handlers
  const handleToggle = useCallback(() => {
    setIsOpen(prev => !prev)
  }, [])

  const handleClose = useCallback(() => {
    setIsOpen(false)
  }, [])

  const handleModelSelect = useCallback((modelId: string) => {
    // Ensure app state uses friendly labels; API route normalizes them
    onModelChange(modelId)
    setIsOpen(false)
  }, [onModelChange])

  return (
    <div className="relative">
      {/* Clean Borderless Trigger Button */}
      <button
        onClick={handleToggle}
        className="flex items-center gap-2 px-3 py-2 bg-[var(--surface)] rounded-lg transition-all duration-200 group border border-[var(--border)] text-[var(--text-primary)] shadow-sm accented"
        disabled={loading}
      >
        {loading ? (
          <>
            <div className="w-4 h-4 border-2 border-[var(--text-muted)] border-t-transparent rounded-full animate-spin"></div>
            <span className="text-[var(--text-secondary)] text-sm font-medium">Loading...</span>
          </>
        ) : currentModel ? (
          <>
            {(() => { const Icon = currentModel.icon; return <Icon className="w-4 h-4 text-[var(--text-primary)]" /> })()}
            <span className="text-[var(--text-primary)] text-sm font-medium">{currentModel.name}</span>
            <ChevronDown className={`w-4 h-4 text-[var(--text-secondary)] transition-all duration-300 group-hover:text-[var(--text-primary)] ${isOpen ? 'rotate-180' : ''}`} />
          </>
        ) : (
          <span className="text-[var(--text-secondary)] text-sm font-medium">No models</span>
        )}
      </button>

      {/* Dropdown Modal */}
      {isOpen && (
        <>
          {/* Backdrop */}
          <div
            className="fixed inset-0 z-40"
            onClick={handleClose}
          />

          {/* Clean dropdown - remove grey underlay */}
          <div className="absolute top-full left-0 mt-2 w-80 bg-[var(--surface)] rounded-2xl z-50 overflow-hidden border border-[var(--border)] shadow-xl">
            {/* Clean Header */}
            <div className="flex items-center justify-between p-4 border-b border-[var(--border)]">
              <h3 className="text-[var(--text-primary)] font-medium text-base">Model</h3>
              <button
                onClick={handleClose}
                className="w-6 h-6 rounded-full hover:bg-black/5 flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-all duration-200"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Model List */}
            <div className="p-3 space-y-1">
              {models.map((model) => (
                <button
                  key={model.id}
                  onClick={() => handleModelSelect(model.id)}
                   className={`w-full flex items-center gap-3 p-3 rounded-lg hover:bg-black/5 transition-all duration-300 group ${selectedModel === model.id ? 'bg-black/5' : ''}
                    `}
                >
                  {/* Icon */}
                  <div className="w-8 h-8 bg-[var(--surface)] border border-[var(--border)] rounded-lg flex items-center justify-center flex-shrink-0">
                    {(() => { const Icon = model.icon; return <Icon className="w-4 h-4 text-[var(--text-primary)]" /> })()}
                  </div>

                  {/* Content */}
                  <div className="flex-1 text-left">
                    <div className="text-[var(--text-primary)] font-medium text-sm mb-1">{model.name}</div>
                    <div className="text-[var(--text-secondary)] text-xs leading-relaxed">{model.description}</div>
                  </div>

                  {/* Selected Indicator */}
                   {selectedModel === model.id && (
                    <div className="w-5 h-5 bg-[var(--surface)] rounded-full flex items-center justify-center flex-shrink-0">
                      <CheckIcon className="w-3 h-3 text-[var(--text-primary)]" />
                    </div>
                  )}
                </button>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  )
})

export default ModelPicker