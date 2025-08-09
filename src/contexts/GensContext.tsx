'use client'

import { createContext, useContext, useState, useEffect, ReactNode } from 'react'

interface Gen {
  id: string
  name: string
  description: string
  category: string
  rating: number
  downloads: number
  author: string
  price: number
  isPremium: boolean
  tags: string[]
}

interface GensContextType {
  selectedGen: Gen | null
  availableGens: Gen[]
  selectGen: (gen: Gen | null) => void
  searchGens: (query: string) => Gen[]
  getGensByCategory: (category: string) => Gen[]
}

const GensContext = createContext<GensContextType | undefined>(undefined)

// Mock data for available Gens
const mockGens: Gen[] = [
  {
    id: 'gen-1',
    name: 'Code Assistant',
    description: 'Advanced coding assistant that helps with programming tasks, debugging, and code optimization.',
    category: 'Development',
    rating: 4.8,
    downloads: 15420,
    author: 'TNSA AI',
    price: 0,
    isPremium: false,
    tags: ['coding', 'programming', 'debugging']
  },
  {
    id: 'gen-2',
    name: 'Creative Writer',
    description: 'Professional writing assistant for creative content, stories, and marketing copy.',
    category: 'Writing',
    rating: 4.6,
    downloads: 8930,
    author: 'Creative Labs',
    price: 9.99,
    isPremium: true,
    tags: ['writing', 'creative', 'content']
  },
  {
    id: 'gen-3',
    name: 'Data Analyst',
    description: 'Specialized in data analysis, visualization, and statistical insights.',
    category: 'Analytics',
    rating: 4.7,
    downloads: 12100,
    author: 'Data Pro',
    price: 14.99,
    isPremium: true,
    tags: ['data', 'analytics', 'statistics']
  },
  {
    id: 'gen-4',
    name: 'Language Tutor',
    description: 'Interactive language learning assistant supporting multiple languages.',
    category: 'Education',
    rating: 4.5,
    downloads: 6780,
    author: 'EduTech',
    price: 0,
    isPremium: false,
    tags: ['language', 'education', 'learning']
  }
]

export function GensProvider({ children }: { children: ReactNode }) {
  const [selectedGen, setSelectedGen] = useState<Gen | null>(null)
  const [availableGens] = useState<Gen[]>(mockGens)

  useEffect(() => {
    // Load selected gen from localStorage
    const savedGenId = localStorage.getItem('selectedGenId')
    if (savedGenId) {
      const gen = availableGens.find(g => g.id === savedGenId)
      if (gen) {
        setSelectedGen(gen)
      }
    }
  }, [availableGens])

  const selectGen = (gen: Gen | null) => {
    setSelectedGen(gen)
    if (gen) {
      localStorage.setItem('selectedGenId', gen.id)
    } else {
      localStorage.removeItem('selectedGenId')
    }
  }

  const searchGens = (query: string): Gen[] => {
    if (!query.trim()) return availableGens
    
    const lowercaseQuery = query.toLowerCase()
    return availableGens.filter(gen =>
      gen.name.toLowerCase().includes(lowercaseQuery) ||
      gen.description.toLowerCase().includes(lowercaseQuery) ||
      gen.tags.some(tag => tag.toLowerCase().includes(lowercaseQuery))
    )
  }

  const getGensByCategory = (category: string): Gen[] => {
    return availableGens.filter(gen => gen.category === category)
  }

  return (
    <GensContext.Provider value={{
      selectedGen,
      availableGens,
      selectGen,
      searchGens,
      getGensByCategory
    }}>
      {children}
    </GensContext.Provider>
  )
}

export function useGens() {
  const context = useContext(GensContext)
  if (context === undefined) {
    throw new Error('useGens must be used within a GensProvider')
  }
  return context
}