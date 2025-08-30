'use client'

import { useState, useEffect } from 'react'
import { X, Plus, Sparkles, Trash2 } from 'lucide-react'
import { useChat, Gen } from '@/contexts/ChatContext'

interface GensStoreModalProps {
  isOpen: boolean
  onClose: () => void
}

const DEFAULT_GENS: Gen[] = [
  {
    id: 'creative-writer',
    name: 'Creative Writer',
    description: 'Specialized for creative writing, storytelling, and content creation',
    instructions: 'You are a creative writing assistant. Help users craft engaging stories, articles, and creative content with vivid descriptions and compelling narratives.',
    model: 'NGen3.9-Pro Stable',
    category: 'Writing',
    created_by: 'TNSA Team',
  },
  {
    id: 'code-assistant',
    name: 'Code Assistant',
    description: 'Expert programming assistant for multiple languages',
    instructions: 'You are an expert programming assistant. Help users write, debug, and optimize code across multiple programming languages. Provide clear explanations and best practices.',
    model: 'NGen3.9-Pro Stable',
    category: 'Programming',
    created_by: 'TNSA Team',
  },
  {
    id: 'business-analyst',
    name: 'Business Analyst',
    description: 'Strategic business insights and analysis',
    instructions: 'You are a business analyst. Help users with market analysis, business strategy, financial planning, and data-driven insights.',
    model: 'NGen3.9-Lite Stable',
    category: 'Business',
    created_by: 'TNSA Team',
  },
]

export default function GensStoreModal({ isOpen, onClose }: GensStoreModalProps) {
  const { setCurrentGen, createNewChat } = useChat()
  const [showCreateForm, setShowCreateForm] = useState(false)
  const [customGens, setCustomGens] = useState<Gen[]>([])
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    instructions: '',
    model: 'NGen3.9-Lite Stable',
    category: '',
  })

  // Load custom gens from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('customGens')
    if (saved) {
      try {
        setCustomGens(JSON.parse(saved))
      } catch (e) {
        console.error('Error loading custom gens:', e)
      }
    }
  }, [])

  // Save custom gens to localStorage
  const saveCustomGens = (gens: Gen[]) => {
    setCustomGens(gens)
    localStorage.setItem('customGens', JSON.stringify(gens))
  }

  const allGens = [...DEFAULT_GENS, ...customGens]

  const handleStartGenChat = (gen: Gen) => {
    setCurrentGen(gen)
    createNewChat()
    onClose()
  }

  const handleCreateGen = async () => {
    if (!formData.name || !formData.description || !formData.instructions) {
      alert('Please fill in all required fields')
      return
    }

    const newGen: Gen = {
      id: Date.now().toString(),
      name: formData.name,
      description: formData.description,
      instructions: formData.instructions,
      model: formData.model,
      category: formData.category || 'Custom',
      created_by: 'User',
      created_at: new Date().toISOString(),
    }

    const updatedGens = [...customGens, newGen]
    saveCustomGens(updatedGens)
    
    setFormData({
      name: '',
      description: '',
      instructions: '',
      model: 'NGen3.9-Lite Stable',
      category: '',
    })
    setShowCreateForm(false)
  }

  const handleDeleteGen = (genId: string) => {
    if (confirm('Are you sure you want to delete this custom gen?')) {
      const updatedGens = customGens.filter(gen => gen.id !== genId)
      saveCustomGens(updatedGens)
    }
  }

  const handleCancel = () => {
    setShowCreateForm(false)
    setFormData({
      name: '',
      description: '',
      instructions: '',
      model: 'NGen3.9-Lite Stable',
      category: '',
    })
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black bg-opacity-80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-gray-950 border border-gray-800 rounded-2xl w-full max-w-6xl max-h-[85vh] overflow-hidden">
        {/* Header - Black and Grey Design */}
        <div className="flex items-center justify-between p-6 border-b border-gray-800">
          <h2 className="text-2xl font-semibold text-white font-['Space_Grotesk']">Gens Store</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white smooth-transition p-2 rounded-lg hover:bg-gray-800"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Content */}
        <div className="px-6 pb-6 overflow-y-auto max-h-[calc(85vh-100px)]">
          {/* Create Gen Button */}
          <div className="py-6">
            <button
              onClick={() => setShowCreateForm(true)}
              className="bg-gray-800 hover:bg-gray-700 text-white px-6 py-3 rounded-xl font-medium font-['Space_Grotesk'] flex items-center smooth-transition"
            >
              <Plus className="w-5 h-5 mr-2" />
              Create New Gen
            </button>
          </div>

          {/* Create Gen Form */}
          {showCreateForm && (
            <div className="bg-gray-900 border border-gray-700 rounded-2xl p-6 mb-8">
              <h3 className="text-xl font-semibold text-white mb-6 font-['Space_Grotesk']">Create Custom Gen</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                <div>
                  <label className="block text-sm font-medium text-white mb-3">
                    Name *
                  </label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                    placeholder="Enter gen name"
                    className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white text-sm placeholder-gray-500 focus:border-gray-600 focus:outline-none"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-white mb-3">
                    Category
                  </label>
                  <input
                    type="text"
                    value={formData.category}
                    onChange={(e) => setFormData(prev => ({ ...prev, category: e.target.value }))}
                    placeholder="e.g., Writing, Programming, Business"
                    className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white text-sm placeholder-gray-500 focus:border-gray-600 focus:outline-none"
                  />
                </div>
              </div>

              <div className="mb-6">
                <label className="block text-sm font-medium text-white mb-3">
                  Description *
                </label>
                <input
                  type="text"
                  value={formData.description}
                  onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                  placeholder="Brief description"
                  className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white text-sm placeholder-gray-500 focus:border-gray-600 focus:outline-none"
                />
              </div>

              <div className="mb-6">
                <label className="block text-sm font-medium text-white mb-3">
                  Model
                </label>
                <select
                  value={formData.model}
                  onChange={(e) => setFormData(prev => ({ ...prev, model: e.target.value }))}
                  className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white text-sm focus:border-gray-600 focus:outline-none"
                >
                  <option value="NGen3.9-Lite Stable">NGen3.9 Lite</option>
                  <option value="NGen3.9-Pro Stable">NGen3.9 Pro</option>
                </select>
              </div>

              <div className="mb-6">
                <label className="block text-sm font-medium text-white mb-3">
                  Custom Instructions *
                </label>
                <textarea
                  value={formData.instructions}
                  onChange={(e) => setFormData(prev => ({ ...prev, instructions: e.target.value }))}
                  placeholder="Enter detailed instructions for your custom gen..."
                  rows={4}
                  className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white text-sm placeholder-gray-500 resize-vertical focus:border-gray-600 focus:outline-none"
                />
              </div>

              <div className="flex gap-4">
                <button
                  onClick={handleCreateGen}
                  className="bg-gray-800 hover:bg-gray-700 text-white px-6 py-3 rounded-xl font-medium smooth-transition"
                >
                  Save Gen
                </button>
                <button
                  onClick={handleCancel}
                  className="bg-gray-700 hover:bg-gray-600 text-white px-6 py-3 rounded-xl font-medium smooth-transition"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}

          {/* Gens Grid - Black and Grey Design */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {allGens.map((gen) => (
              <div
                key={gen.id}
                className="bg-gray-900 border border-gray-700 rounded-2xl p-6 cursor-pointer smooth-transition hover:border-gray-600 hover:bg-gray-800 relative group"
              >
                <div className="flex items-start justify-between mb-4">
                  <h3 className="text-lg font-semibold text-white">{gen.name}</h3>
                  <Sparkles className="w-6 h-6 text-gray-400 flex-shrink-0" />
                </div>
                
                <p className="text-sm text-gray-300 mb-6 leading-relaxed">
                  {gen.description}
                </p>
                
                <div className="flex items-center justify-between text-xs">
                  <span className="bg-gray-800 text-white px-3 py-1 rounded-full font-medium">
                    {gen.category}
                  </span>
                  <span className="text-gray-400 font-medium">by {gen.created_by}</span>
                </div>

                {/* Delete button for custom gens */}
                {gen.created_by === 'User' && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation()
                      handleDeleteGen(gen.id)
                    }}
                    className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 bg-gray-700 hover:bg-gray-600 text-white p-2 rounded-full smooth-transition"
                    title="Delete custom gen"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}

                {/* Click handler */}
                <div 
                  className="absolute inset-0 rounded-2xl"
                  onClick={() => handleStartGenChat(gen)}
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}