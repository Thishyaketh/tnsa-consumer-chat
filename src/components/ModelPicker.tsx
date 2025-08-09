'use client'

import { useState, useEffect, useCallback, memo } from 'react'

interface Model {
  id: string
  name: string
  description: string
  icon: string
}

// Model configurations with descriptions and icons
const modelConfigs: Record<string, { description: string; icon: string }> = {
  'NGen3.9-Pro': { description: 'Best for Anything.', icon: '✦' },
  'NGen3.9-Lite': { description: 'Light model for everyday tasks', icon: '⚡' },
}

interface ModelPickerProps {
  selectedModel: string
  onModelChange: (modelId: string) => void
}

const ModelPicker = memo(function ModelPicker({ selectedModel, onModelChange }: ModelPickerProps) {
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
          // Filter out 7B models from the UI
          const filteredModels = data.models.filter((modelId: string) =>
            !modelId.toLowerCase().includes('7b')
          )

          const modelList: Model[] = filteredModels.map((modelId: string) => ({
            id: modelId,
            name: modelId,
            description: modelConfigs[modelId]?.description || 'AI model for various tasks',
            icon: modelConfigs[modelId]?.icon || '🤖'
          }))
          setModels(modelList)
        }
      } catch (error) {
        if (!isMounted) return

        console.error('Failed to fetch models:', error)
        // Fallback models
        setModels([
          { id: 'NGen3.9-Lite', name: 'NGen3.9-Lite', description: 'Light model for everyday tasks', icon: '⚡' },
          { id: 'NGen3.9-Pro', name: 'NGen3.9-Pro', description: 'Best for Anything.', icon: '✦' },
        ])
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
  }, [])

  const currentModel = models.find(m => m.id === selectedModel) || models[0]

  // Optimized handlers
  const handleToggle = useCallback(() => {
    setIsOpen(prev => !prev)
  }, [])

  const handleClose = useCallback(() => {
    setIsOpen(false)
  }, [])

  const handleModelSelect = useCallback((modelId: string) => {
    onModelChange(modelId)
    setIsOpen(false)
  }, [onModelChange])

  return (
    <div className="relative">
      {/* Clean Borderless Trigger Button */}
      <button
        onClick={handleToggle}
        className="flex items-center gap-2 px-3 py-2 bg-transparent hover:bg-gray-900 rounded-lg transition-all duration-200 group"
        disabled={loading}
      >
        {loading ? (
          <>
            <div className="w-4 h-4 border-2 border-gray-400 border-t-transparent rounded-full animate-spin"></div>
            <span className="text-gray-400 text-sm font-medium">Loading...</span>
          </>
        ) : currentModel ? (
          <>
            <span className="text-gray-300 text-sm">{currentModel.icon}</span>
            <span className="text-gray-300 text-sm font-medium">{currentModel.name}</span>
            <svg
              className={`w-4 h-4 text-gray-500 transition-all duration-300 group-hover:text-gray-400 ${isOpen ? 'rotate-180' : ''}`}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </>
        ) : (
          <span className="text-gray-400 text-sm font-medium">No models</span>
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

          {/* Clean Black & White Modal */}
          <div className="absolute top-full left-0 mt-2 w-80 bg-gray-900 rounded-2xl z-50 overflow-hidden border border-gray-700">
            {/* Clean Header */}
            <div className="flex items-center justify-between p-4 border-b border-gray-600">
              <h3 className="text-white font-medium text-base">Models</h3>
              <button
                onClick={handleClose}
                className="w-6 h-6 rounded-full hover:bg-gray-700 flex items-center justify-center text-gray-400 hover:text-white transition-all duration-200"
              >
                <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Clean Grey Model List */}
            <div className="p-3 space-y-1">
              {models.map((model) => (
                <button
                  key={model.id}
                  onClick={() => handleModelSelect(model.id)}
                  className={`w-full flex items-center gap-3 p-3 rounded-lg hover:bg-gray-700 transition-all duration-300 group ${selectedModel === model.id ? 'bg-gray-700' : ''
                    }`}
                >
                  {/* Clean Grey Icon */}
                  <div className="w-8 h-8 bg-gray-700 rounded-lg flex items-center justify-center flex-shrink-0">
                    <span className="text-white text-sm">{model.icon}</span>
                  </div>

                  {/* Content */}
                  <div className="flex-1 text-left">
                    <div className="text-white font-medium text-sm mb-1">{model.name}</div>
                    <div className="text-gray-400 text-xs leading-relaxed">{model.description}</div>
                  </div>

                  {/* Clean Grey Selected Indicator */}
                  {selectedModel === model.id && (
                    <div className="w-5 h-5 bg-gray-300 rounded-full flex items-center justify-center flex-shrink-0">
                      <svg className="w-3 h-3 text-gray-800" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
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