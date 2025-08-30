'use client'

import { useMemo, useState } from 'react'
import { useGens } from '@/contexts/GensContext'
import { useAuth } from '@/contexts/AuthContext'
import { useChat } from '@/contexts/ChatContext'

interface GensStoreModalProps {
  isOpen: boolean
  onClose: () => void
}

export function GensStoreModal({ isOpen, onClose }: GensStoreModalProps) {
  const { availableGens, selectGen, searchGens, getGensByCategory } = useGens()
  const { userProfile } = useAuth()
  const { setCurrentGen, setCurrentModel, createNewChat } = useChat()
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('All')
  // Hooks must always run regardless of isOpen to keep hook order stable
  const publishedGens = useMemo(() => availableGens.filter(gen => gen.isPublished), [availableGens])
  const categories = ['All', ...Array.from(new Set(publishedGens.map(gen => gen.category)))]
  const featured = useMemo(() => publishedGens.filter(g => (g as any).featured), [publishedGens])
  const trending = useMemo(() => [...publishedGens].sort((a,b)=> (b as any).trendingScore - (a as any).trendingScore).slice(0,6), [publishedGens])
  const filteredGens = selectedCategory === 'All' 
    ? searchGens(searchQuery)
    : getGensByCategory(selectedCategory).filter(gen =>
        gen.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        gen.description.toLowerCase().includes(searchQuery.toLowerCase())
      )

  if (!isOpen) return null

  const handleSelectGen = (gen: any) => {
    // Set the model to the Gen ID format that ModelPicker expects
    setCurrentModel(`gen:${gen.id}`)

    // Create new chat with the Gen (preserve Gen selection)
    createNewChat({ model: `gen:${gen.id}`, genId: gen.id, sysPrompt: gen.instructions })
    onClose()

    // Show success notification
    setTimeout(() => {
      alert(`🤖 Now chatting with "${gen.name}"! This Gen specializes in ${gen.category.toLowerCase()} and will follow its custom instructions using the ${gen.model} model.`)
    }, 100)
  }

  return (
    <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-50">
      <div className="bg-white border border-gray-200 rounded-2xl w-full max-w-6xl max-h-[85vh] overflow-hidden shadow-2xl relative">
        {/* Subtle Indian pattern background */}
        <div className="absolute inset-0 opacity-5 bg-india-subtle pointer-events-none"></div>
        {/* Header */}
        <div className="px-6 pt-6 border-b border-gray-200 bg-white relative z-10">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-semibold text-gray-900 flex items-center gap-2">
              <span className="text-india-saffron">🇮🇳</span>
              Explore Gens
            </h2>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Search */}
          <div className="relative mb-6">
            <input
              type="text"
              placeholder="Search Gens"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-white border border-gray-200 rounded-xl px-4 py-2 pl-10 text-gray-900 placeholder-gray-400 focus:outline-none focus:border-black/40"
            />
            <svg className="absolute left-3 top-2.5 w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>

          {/* Categories */}
          <div className="flex gap-2 overflow-x-auto pb-4">
            {categories.map(category => (
              <button
                key={category}
                onClick={() => setSelectedCategory(category)}
                className={`px-3 py-1 rounded-full text-sm whitespace-nowrap transition-all duration-200 border ${
                  selectedCategory === category
                    ? 'bg-saffron-green text-white border-india-saffron shadow-lg'
                    : 'bg-white text-gray-800 border-gray-300 hover:bg-india-subtle hover:border-india-saffron/30'
                }`}
              >
                {category}
              </button>
            ))}
          </div>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto max-h-[70vh] bg-white relative z-10">
          {/* Featured grid */}
          {featured.length > 0 && (
            <div className="mb-8">
              <h3 className="text-sm text-gray-500 mb-3">Featured</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {featured.slice(0,4).map(gen => (
                  <div key={gen.id} className="bg-white border border-gray-200 rounded-xl p-4 hover:shadow-md transition-all">
                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 bg-gray-100 border border-gray-200 rounded-full flex items-center justify-center text-gray-700 text-lg">{(gen as any).icon || '🤖'}</div>
                      <div className="flex-1">
                        <div className="flex items-center justify-between">
                          <h3 className="font-semibold text-gray-900">{gen.name}</h3>
                          <button onClick={() => handleSelectGen(gen)} className="text-xs bg-saffron-green hover:opacity-90 text-white px-2 py-1 rounded shadow-sm">Use</button>
                        </div>
                        <p className="text-xs text-gray-600 line-clamp-2">{gen.description}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Trending list */}
          {trending.length > 0 && (
            <div className="mb-8">
              <h3 className="text-sm text-gray-500 mb-3">Trending</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                 {trending.map(gen => (
                  <div key={gen.id} className="bg-white border border-gray-200 rounded-xl p-4 hover:shadow-md transition-all">
                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 bg-gray-100 border border-gray-200 rounded-full flex items-center justify-center text-gray-700 text-lg">{(gen as any).icon || '🤖'}</div>
                      <div className="flex-1">
                        <div className="text-gray-900 font-medium">{gen.name}</div>
                        <div className="text-xs text-gray-500">by {gen.author}</div>
                      </div>
                    </div>
                    <div className="mt-3 flex items-center justify-between text-xs text-gray-600">
                      <div>{gen.downloads.toLocaleString()} installs</div>
                      <button onClick={() => handleSelectGen(gen)} className="px-2 py-1 rounded bg-saffron-green hover:opacity-90 text-white shadow-sm">Try</button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* All results */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredGens.map(gen => (
              <div key={gen.id} className="bg-white border border-gray-200 rounded-lg p-4 hover:shadow-md transition-all">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-gray-100 border border-gray-200 rounded-full flex items-center justify-center text-gray-700 text-lg">
                      {(gen as any).icon || gen.name.charAt(0)}
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900">{gen.name}</h3>
                      <p className="text-xs text-gray-600">by {gen.author}</p>
                    </div>
                  </div>
                  {gen.isPremium && (
                    <span className="bg-yellow-500/10 text-yellow-700 text-xs px-2 py-1 rounded-full border border-yellow-200">
                      Premium
                    </span>
                  )}
                </div>

                <p className="text-sm text-gray-700 mb-3 line-clamp-2">{gen.description}</p>

                 <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-4 text-xs text-gray-600">
                    <div className="flex items-center gap-1">
                      <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                      </svg>
                      {gen.rating}
                    </div>
                    <div>{gen.downloads.toLocaleString()} downloads</div>
                  </div>
                  <div className="text-sm font-semibold text-gray-900">
                    {gen.price === 0 ? 'Free' : `$${gen.price}`}
                  </div>
                </div>

                <div className="flex flex-wrap gap-1 mb-3">
                  {gen.tags.map(tag => (
                    <span key={tag} className="bg-gray-100 text-gray-700 text-xs px-2 py-1 rounded border border-gray-200">
                      {tag}
                    </span>
                  ))}
                </div>

                 <button
                  onClick={() => handleSelectGen(gen)}
                  disabled={gen.isPremium && userProfile?.subscription.plan !== 'premium'}
                  className={`w-full py-2 px-4 rounded-lg text-sm font-medium transition-all duration-200 ${
                    gen.isPremium && userProfile?.subscription.plan !== 'premium'
                      ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                      : 'bg-saffron-green hover:opacity-90 text-white shadow-lg hover:shadow-xl'
                  }`}
                >
                  {gen.isPremium && userProfile?.subscription.plan !== 'premium'
                    ? 'Premium Required'
                    : 'Select Gen'
                  }
                </button>
              </div>
            ))}
          </div>

          {filteredGens.length === 0 && (
            <div className="text-center py-8">
              <div className="text-gray-500 text-sm mb-2">No Gens found</div>
              <div className="text-gray-600 text-xs">Try adjusting your search or category filter</div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export { GensStoreModal as GensStore }
