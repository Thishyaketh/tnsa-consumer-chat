'use client'

import { useState, useCallback } from 'react'
import { useGens } from '@/contexts/GensContext'
import { useAuth } from '@/contexts/AuthContext'
import { X, Save, Eye, Sparkles, Bot, Wand2, Globe } from 'lucide-react'

interface GensCreatorProps {
  isOpen: boolean
  onClose: () => void
}

const categories = [
  'Development', 'Writing', 'Analytics', 'Education', 'Business', 
  'Creative', 'Research', 'Marketing', 'Support', 'Entertainment'
]

const baseModels = [
  { id: 'NGen3.9-Lite', name: 'NGen 3.9 Lite', description: 'Fast and efficient for everyday tasks' },
  { id: 'NGen3.9-Pro', name: 'NGen 3.9 Pro', description: 'Best for complex reasoning and analysis' },
  { id: 'NGen3.9-Max', name: 'NGen 3.9 Max', description: 'Maximum capability for advanced tasks' }
]

const genIcons = ['🤖', '🧠', '💡', '⚡', '🎯', '🔥', '✨', '🚀', '💎', '🎨', '📊', '🔬', '💻', '✍️', '🎭', '🎪']

export default function GensCreator({ isOpen, onClose }: GensCreatorProps) {
  const { addGen } = useGens()
  const { userProfile } = useAuth()
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    category: 'Development',
    instructions: '',
    model: 'NGen3.9-Pro',
    icon: '🤖',
    tags: '',
    isPublic: true
  })
  const [isPreviewMode, setIsPreviewMode] = useState(false)
  const [isSaving, setIsSaving] = useState(false)

  const handleInputChange = useCallback((field: string, value: string | boolean) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }, [])

  const handleSave = useCallback(async (shouldPublish: boolean = false) => {
    if (!formData.name.trim() || !formData.description.trim() || !formData.instructions.trim()) {
      alert('Please fill in all required fields')
      return
    }

    setIsSaving(true)
    
    try {
      const newGen = {
        id: `gen_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        name: formData.name.trim(),
        description: formData.description.trim(),
        category: formData.category,
        instructions: formData.instructions.trim(),
        model: formData.model,
        icon: formData.icon,
        tags: formData.tags.split(',').map(tag => tag.trim()).filter(Boolean),
        author: userProfile?.displayName || 'Anonymous',
        rating: 4.5, // Default good rating for new Gens
        downloads: 0,
        price: 0,
        isPremium: false,
        isPublished: shouldPublish || formData.isPublic,
        featured: false,
        trendingScore: Math.floor(Math.random() * 50) + 50, // Random score 50-100
        createdAt: new Date().toISOString(),
        createdBy: userProfile?.id || 'anonymous'
      }

      console.log('Creating Gen with data:', newGen)
      addGen(newGen)
      
      // Reset form
      setFormData({
        name: '',
        description: '',
        category: 'Development',
        instructions: '',
        model: 'NGen3.9-Pro',
        icon: '🤖',
        tags: '',
        isPublic: true
      })
      
      onClose()
      
      if (shouldPublish || formData.isPublic) {
        alert(`🎉 Gen "${formData.name}" created and published to Gens Store! You can now find it in the model picker and other users can discover it.`)
      } else {
        alert(`✅ Gen "${formData.name}" created successfully! It's available in your model picker for private use.`)
      }
    } catch (error) {
      console.error('Failed to create Gen:', error)
      alert('Failed to create Gen. Please try again.')
    } finally {
      setIsSaving(false)
    }
  }, [formData, addGen, userProfile, onClose])

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden shadow-2xl flex flex-col">
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-black rounded-xl flex items-center justify-center">
                <Wand2 className="w-5 h-5 text-white" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-gray-900">Create Your Gen</h2>
                <p className="text-sm text-gray-600">Build a custom AI assistant powered by NGen models</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setIsPreviewMode(!isPreviewMode)}
                className="flex items-center gap-2 px-3 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors text-sm"
              >
                <Eye className="w-4 h-4" />
                {isPreviewMode ? 'Edit' : 'Preview'}
              </button>
              <button
                onClick={onClose}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X className="w-5 h-5 text-gray-600" />
              </button>
            </div>
          </div>
        </div>

        <div className="flex flex-1 overflow-hidden">
          {/* Form Section */}
          <div className={`${isPreviewMode ? 'w-1/2' : 'w-full'} p-6 overflow-y-auto border-r border-gray-200`}>
            <div className="space-y-6">
              {/* Basic Info */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                  <Bot className="w-5 h-5" />
                  Basic Information
                </h3>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Gen Name *
                  </label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => handleInputChange('name', e.target.value)}
                    placeholder="e.g., Code Assistant, Creative Writer"
                    className="w-full px-3 py-2 bg-gray-50 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-colors"
                    maxLength={50}
                  />
                  <div className="text-xs text-gray-500 mt-1">{formData.name.length}/50</div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Description *
                  </label>
                  <textarea
                    value={formData.description}
                    onChange={(e) => handleInputChange('description', e.target.value)}
                    placeholder="Describe what your Gen does and how it helps users..."
                    className="w-full px-3 py-2 bg-gray-50 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-colors h-20 resize-none"
                    maxLength={200}
                  />
                  <div className="text-xs text-gray-500 mt-1">{formData.description.length}/200</div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Category
                    </label>
                    <select
                      value={formData.category}
                      onChange={(e) => handleInputChange('category', e.target.value)}
                      className="w-full px-3 py-2 bg-gray-50 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-colors"
                    >
                      {categories.map(cat => (
                        <option key={cat} value={cat}>{cat}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Icon
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {genIcons.map(icon => (
                        <button
                          key={icon}
                          onClick={() => handleInputChange('icon', icon)}
                          className={`w-8 h-8 rounded-lg flex items-center justify-center text-lg transition-colors ${
                            formData.icon === icon 
                              ? 'bg-black text-white' 
                              : 'bg-gray-100 hover:bg-gray-200'
                          }`}
                        >
                          {icon}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Model Selection */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                  <Sparkles className="w-5 h-5" />
                  Base Model
                </h3>
                
                <div className="space-y-3">
                  {baseModels.map(model => (
                    <label key={model.id} className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg cursor-pointer hover:bg-gray-100 transition-colors">
                      <input
                        type="radio"
                        name="model"
                        value={model.id}
                        checked={formData.model === model.id}
                        onChange={(e) => handleInputChange('model', e.target.value)}
                        className="mt-1"
                      />
                      <div>
                        <div className="font-medium text-gray-900">{model.name}</div>
                        <div className="text-sm text-gray-600">{model.description}</div>
                      </div>
                    </label>
                  ))}
                </div>
              </div>

              {/* Instructions */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-gray-900">
                  System Instructions *
                </h3>
                <p className="text-sm text-gray-600">
                  Define how your Gen should behave, its personality, and specific capabilities.
                </p>
                
                <textarea
                  value={formData.instructions}
                  onChange={(e) => handleInputChange('instructions', e.target.value)}
                  placeholder="You are a helpful assistant that specializes in... Be specific about the role, tone, and capabilities."
                  className="w-full px-3 py-2 bg-gray-50 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-colors h-32 resize-none"
                  maxLength={1000}
                />
                <div className="text-xs text-gray-500">{formData.instructions.length}/1000</div>
              </div>

              {/* Tags */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-gray-900">Tags</h3>
                <input
                  type="text"
                  value={formData.tags}
                  onChange={(e) => handleInputChange('tags', e.target.value)}
                  placeholder="coding, programming, debugging (comma-separated)"
                  className="w-full px-3 py-2 bg-gray-50 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-colors"
                />
                <div className="text-xs text-gray-500">
                  Add relevant tags to help users discover your Gen
                </div>
              </div>


            </div>
          </div>

          {/* Preview Section */}
          {isPreviewMode && (
            <div className="w-1/2 p-6 bg-gray-50 overflow-y-auto">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Preview</h3>
              
              <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-200">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center text-lg">
                      {formData.icon}
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900">{formData.name || 'Gen Name'}</h3>
                      <p className="text-xs text-gray-600">by {userProfile?.displayName || 'You'}</p>
                    </div>
                  </div>
                  <span className="bg-gray-100 text-gray-700 text-xs px-2 py-1 rounded-full">
                    {formData.category}
                  </span>
                </div>

                <p className="text-sm text-gray-700 mb-3">
                  {formData.description || 'Add a description to see how it looks...'}
                </p>

                <div className="flex flex-wrap gap-1 mb-3">
                  {formData.tags.split(',').map(tag => tag.trim()).filter(Boolean).map(tag => (
                    <span key={tag} className="bg-gray-100 text-gray-700 text-xs px-2 py-1 rounded">
                      {tag}
                    </span>
                  ))}
                </div>

                <div className="text-xs text-gray-500 mb-3">
                  Base Model: {baseModels.find(m => m.id === formData.model)?.name}
                </div>

                {formData.instructions && (
                  <div className="bg-gray-50 rounded p-3">
                    <div className="text-xs font-medium text-gray-700 mb-1">System Instructions:</div>
                    <div className="text-xs text-gray-600 line-clamp-4">
                      {formData.instructions}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Footer - Fixed positioning */}
        <div className="sticky bottom-0 px-6 py-4 border-t border-gray-200 bg-gray-50 flex items-center justify-between">
          <div className="text-sm text-gray-600">
            Choose to save as draft or publish directly to the Gens Store
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={onClose}
              className="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={() => handleSave(false)}
              disabled={isSaving || !formData.name.trim() || !formData.description.trim() || !formData.instructions.trim()}
              className="flex items-center gap-2 px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
            >
              <Save className="w-4 h-4" />
              {isSaving ? 'Saving...' : 'Save Draft'}
            </button>
            <button
              onClick={() => handleSave(true)}
              disabled={isSaving || !formData.name.trim() || !formData.description.trim() || !formData.instructions.trim()}
              className="flex items-center gap-2 px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all font-semibold"
            >
              <Globe className="w-4 h-4" />
              {isSaving ? 'Publishing...' : '🚀 Publish to Store'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}