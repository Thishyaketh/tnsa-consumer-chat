'use client'

import { useState } from 'react'
import { useGens } from '@/contexts/GensContext'
import { useAuth } from '@/contexts/AuthContext'

interface GensStoreModalProps {
  isOpen: boolean
  onClose: () => void
}

export function GensStoreModal({ isOpen, onClose }: GensStoreModalProps) {
  const { availableGens, selectGen, searchGens, getGensByCategory } = useGens()
  const { userProfile } = useAuth()
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('All')

  if (!isOpen) return null

  const categories = ['All', ...Array.from(new Set(availableGens.map(gen => gen.category)))]
  const filteredGens = selectedCategory === 'All' 
    ? searchGens(searchQuery)
    : getGensByCategory(selectedCategory).filter(gen =>
        gen.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        gen.description.toLowerCase().includes(searchQuery.toLowerCase())
      )

  const handleSelectGen = (gen: any) => {
    selectGen(gen)
    onClose()
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-[#1a1a1a] border border-[#333333] rounded-lg w-full max-w-4xl max-h-[80vh] overflow-hidden">
        {/* Header */}
        <div className="p-6 border-b border-[#333333]">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-white">Gens Store</h2>
            <button
              onClick={onClose}
              className="p-2 hover:bg-[#333333] rounded-lg transition-colors"
            >
              <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Search */}
          <div className="relative mb-4">
            <input
              type="text"
              placeholder="Search Gens..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-[#333333] border border-[#444444] rounded-lg px-4 py-2 pl-10 text-white placeholder-gray-400 focus:outline-none focus:border-gray-500"
            />
            <svg className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>

          {/* Categories */}
          <div className="flex gap-2 overflow-x-auto">
            {categories.map(category => (
              <button
                key={category}
                onClick={() => setSelectedCategory(category)}
                className={`px-3 py-1 rounded-full text-sm whitespace-nowrap transition-colors ${
                  selectedCategory === category
                    ? 'bg-gray-600 text-white'
                    : 'bg-[#333333] text-gray-300 hover:bg-[#444444]'
                }`}
              >
                {category}
              </button>
            ))}
          </div>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto max-h-[60vh]">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredGens.map(gen => (
              <div key={gen.id} className="bg-[#222222] border border-[#333333] rounded-lg p-4 hover:border-gray-500 transition-colors">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-gray-700 rounded-full flex items-center justify-center text-white font-bold">
                      {gen.name.charAt(0)}
                    </div>
                    <div>
                      <h3 className="font-semibold text-white">{gen.name}</h3>
                      <p className="text-xs text-gray-400">by {gen.author}</p>
                    </div>
                  </div>
                  {gen.isPremium && (
                    <span className="bg-yellow-600 text-yellow-100 text-xs px-2 py-1 rounded-full">
                      Premium
                    </span>
                  )}
                </div>

                <p className="text-sm text-gray-300 mb-3 line-clamp-2">{gen.description}</p>

                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-4 text-xs text-gray-400">
                    <div className="flex items-center gap-1">
                      <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                      </svg>
                      {gen.rating}
                    </div>
                    <div>{gen.downloads.toLocaleString()} downloads</div>
                  </div>
                  <div className="text-sm font-semibold text-white">
                    {gen.price === 0 ? 'Free' : `$${gen.price}`}
                  </div>
                </div>

                <div className="flex flex-wrap gap-1 mb-3">
                  {gen.tags.map(tag => (
                    <span key={tag} className="bg-[#333333] text-gray-300 text-xs px-2 py-1 rounded">
                      {tag}
                    </span>
                  ))}
                </div>

                <button
                  onClick={() => handleSelectGen(gen)}
                  disabled={gen.isPremium && userProfile?.subscription.plan !== 'premium'}
                  className={`w-full py-2 px-4 rounded-lg text-sm font-medium transition-colors ${
                    gen.isPremium && userProfile?.subscription.plan !== 'premium'
                      ? 'bg-gray-600 text-gray-400 cursor-not-allowed'
                      : 'bg-gray-600 hover:bg-gray-700 text-white'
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
