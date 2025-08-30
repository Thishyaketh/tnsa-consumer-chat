'use client'

import { useState } from 'react'
import { useGens } from '@/contexts/GensContext'
import { useAuth } from '@/contexts/AuthContext'
import { useChat } from '@/contexts/ChatContext'
import { Bot, Eye, Trash2, Globe, Lock } from 'lucide-react'

interface MyGensProps {
  isOpen: boolean
  onClose: () => void
  onOpenCreator: () => void
}

export default function MyGens({ isOpen, onClose, onOpenCreator }: MyGensProps) {
  const { availableGens, removeGen, publishGen, unpublishGen } = useGens()
  const { userProfile } = useAuth()
  const { setCurrentModel, createNewChat } = useChat()
  const [selectedGen, setSelectedGen] = useState<any>(null)

  if (!isOpen) return null

  const userGens = availableGens.filter(gen => 
    gen.createdBy === userProfile?.id || 
    (gen.author === userProfile?.displayName && !gen.createdBy)
  )

  console.log('Available Gens:', availableGens)
  console.log('User Profile:', userProfile)
  console.log('User Gens:', userGens)

  const handleUseGen = (gen: any) => {
    setCurrentModel(`gen:${gen.id}`)
    createNewChat({ model: `gen:${gen.id}`, genId: gen.id, sysPrompt: gen.instructions })
    onClose()
  }

  const handlePublishToggle = (gen: any) => {
    if (gen.isPublished) {
      if (confirm(`Are you sure you want to unpublish "${gen.name}"? It will be removed from the Gens Store and other users won't be able to discover it.`)) {
        unpublishGen(gen.id)
        alert(`📤 "${gen.name}" has been unpublished and is now private.`)
      }
    } else {
      publishGen(gen.id)
      alert(`🎉 "${gen.name}" has been published to the Gens Store! Other users can now discover and use it.`)
    }
  }

  const handleDelete = (gen: any) => {
    if (confirm(`Are you sure you want to delete "${gen.name}"? This action cannot be undone.`)) {
      removeGen(gen.id)
      alert(`"${gen.name}" has been deleted.`)
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl w-full max-w-4xl max-h-[80vh] overflow-hidden shadow-2xl">
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-black rounded-lg flex items-center justify-center">
                <Bot className="w-4 h-4 text-white" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-gray-900">My Gens</h2>
                <p className="text-sm text-gray-600">{userGens.length} custom assistants</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  onClose()
                  onOpenCreator()
                }}
                className="flex items-center gap-2 px-3 py-2 bg-black text-white text-sm rounded-lg hover:bg-gray-800 transition-colors"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                </svg>
                Create Gen
              </button>
              <button
                onClick={() => {
                  console.log('Debug - Available Gens:', availableGens)
                  console.log('Debug - User Profile:', userProfile)
                  console.log('Debug - User Gens:', userGens)
                  alert(`Found ${userGens.length} user Gens. Check console for details.`)
                }}
                className="px-2 py-2 bg-gray-200 text-gray-700 text-xs rounded hover:bg-gray-300 transition-colors"
                title="Debug Info"
              >
                🐛
              </button>
              <button
                onClick={onClose}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto max-h-[60vh]">
          {userGens.length === 0 ? (
            <div className="text-center py-12">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Bot className="w-8 h-8 text-gray-400" />
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">No Gens Created Yet</h3>
              <p className="text-gray-600 mb-4">Create your first custom AI assistant to get started.</p>
              <button
                onClick={() => {
                  onClose()
                  onOpenCreator()
                }}
                className="px-4 py-2 bg-black text-white rounded-lg hover:bg-gray-800 transition-colors"
              >
                Create Your First Gen
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {userGens.map(gen => (
                <div key={gen.id} className="bg-white border border-gray-200 rounded-lg p-4 hover:shadow-md transition-all">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center text-lg">
                        {gen.icon || '🤖'}
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-900">{gen.name}</h3>
                        <p className="text-xs text-gray-600">
                          {gen.category} • {gen.model}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1">
                      {gen.isPublished ? (
                        <Globe className="w-4 h-4 text-green-600" />
                      ) : (
                        <Lock className="w-4 h-4 text-gray-400" />
                      )}
                    </div>
                  </div>

                  <p className="text-sm text-gray-700 mb-3 line-clamp-2">{gen.description}</p>

                  <div className="flex flex-wrap gap-1 mb-3">
                    {gen.tags.slice(0, 3).map((tag: string) => (
                      <span key={tag} className="bg-gray-100 text-gray-700 text-xs px-2 py-1 rounded">
                        {tag}
                      </span>
                    ))}
                    {gen.tags.length > 3 && (
                      <span className="text-xs text-gray-500">+{gen.tags.length - 3} more</span>
                    )}
                  </div>

                  <div className="flex items-center justify-between mb-3">
                    <div className="text-xs text-gray-500">
                      Created {new Date(gen.createdAt || '').toLocaleDateString()}
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setSelectedGen(selectedGen?.id === gen.id ? null : gen)}
                        className="p-1 hover:bg-gray-100 rounded transition-colors"
                        title="View Details"
                      >
                        <Eye className="w-4 h-4 text-gray-600" />
                      </button>
                      <button
                        onClick={() => handleDelete(gen)}
                        className="p-1 hover:bg-red-100 rounded transition-colors"
                        title="Delete Gen"
                      >
                        <Trash2 className="w-4 h-4 text-red-600" />
                      </button>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => {
                        console.log('Toggling publish status for Gen:', gen)
                        handlePublishToggle(gen)
                      }}
                      className={`flex items-center gap-1 px-3 py-1 text-xs rounded transition-colors ${
                        gen.isPublished 
                          ? 'bg-green-600 text-white hover:bg-green-700' 
                          : 'bg-blue-600 text-white hover:bg-blue-700'
                      }`}
                    >
                      <Globe className="w-3 h-3" />
                      {gen.isPublished ? 'Published ✓' : 'Publish to Store'}
                    </button>
                    <button
                      onClick={() => handleUseGen(gen)}
                      className="px-3 py-1 bg-black text-white text-xs rounded hover:bg-gray-800 transition-colors"
                    >
                      Use Gen
                    </button>
                  </div>

                  {/* Expanded Details */}
                  {selectedGen?.id === gen.id && (
                    <div className="mt-3 pt-3 border-t border-gray-200">
                      <div className="text-xs text-gray-700">
                        <div className="font-medium mb-1">Instructions:</div>
                        <div className="bg-gray-50 rounded p-2 text-xs max-h-20 overflow-y-auto">
                          {gen.instructions}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}