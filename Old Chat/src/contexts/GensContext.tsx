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
  // Optional fields for starting chats with a Gen
  instructions?: string
  model?: string
  icon?: string
  isPublished?: boolean
  featured?: boolean
  trendingScore?: number
  createdAt?: string
  createdBy?: string
}

interface GensContextType {
  selectedGen: Gen | null
  availableGens: Gen[]
  selectGen: (gen: Gen | null) => void
  searchGens: (query: string) => Gen[]
  getGensByCategory: (category: string) => Gen[]
  addGen: (gen: Gen) => void
  removeGen: (id: string) => void
  publishGen: (id: string) => void
  unpublishGen: (id: string) => void
  getUserGens: () => Gen[]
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
    tags: ['coding', 'programming', 'debugging'],
    instructions: 'You are an expert programming assistant. Provide code, explanations, and best practices. Be concise and accurate.',
    model: 'NGen3.9-Pro',
    icon: '🧑‍💻',
    isPublished: true,
    featured: true,
    trendingScore: 95,
    createdAt: '2024-01-15T10:00:00Z',
    createdBy: 'system'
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
    tags: ['writing', 'creative', 'content'],
    instructions: 'You are a creative writing assistant. Write vivid, engaging text with clear structure and style.',
    model: 'NGen3.9-Pro',
    icon: '✍️',
    isPublished: true,
    featured: true,
    trendingScore: 88,
    createdAt: '2024-01-10T14:30:00Z',
    createdBy: 'system'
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
    tags: ['data', 'analytics', 'statistics'],
    instructions: 'You are a data analyst. Provide clear, structured quantitative insights and concise summaries.',
    model: 'NGen3.9-Lite',
    icon: '📊',
    isPublished: true,
    trendingScore: 91,
    createdAt: '2024-01-12T09:15:00Z',
    createdBy: 'system'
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
    tags: ['language', 'education', 'learning'],
    instructions: 'You are a language tutor. Guide learners with examples, grammar tips, and friendly tone.',
    model: 'NGen3.9-Lite',
    icon: '🧠',
    isPublished: true,
    trendingScore: 80,
    createdAt: '2024-01-08T16:45:00Z',
    createdBy: 'system'
  }
]

export function GensProvider({ children }: { children: ReactNode }) {
  const [selectedGen, setSelectedGen] = useState<Gen | null>(null)
  const [availableGens, setAvailableGens] = useState<Gen[]>([])

  useEffect(() => {
    // Load store gens and selection from localStorage
    const saved = localStorage.getItem('storeGens')
    let initial = mockGens
    if (saved) {
      try {
        const parsed = JSON.parse(saved)
        if (Array.isArray(parsed)) initial = [...mockGens, ...parsed]
      } catch {}
    }
    setAvailableGens(initial)

    const savedGenId = localStorage.getItem('selectedGenId')
    if (savedGenId) {
      const gen = initial.find(g => g.id === savedGenId)
      if (gen) setSelectedGen(gen)
    }
  }, [])

  const selectGen = (gen: Gen | null) => {
    setSelectedGen(gen)
    if (gen) {
      localStorage.setItem('selectedGenId', gen.id)
    } else {
      localStorage.removeItem('selectedGenId')
    }
  }

  const addGen = (gen: Gen) => {
    console.log('Adding Gen:', gen)
    setAvailableGens(prev => {
      const next = [...prev, gen]
      console.log('All Gens after adding:', next)
      const userGens = next.filter(g => !mockGens.find(m => m.id === g.id))
      console.log('User Gens to save:', userGens)
      localStorage.setItem('storeGens', JSON.stringify(userGens))
      return next
    })
  }

  const removeGen = (id: string) => {
    setAvailableGens(prev => {
      const next = prev.filter(g => g.id !== id)
      const userGens = next.filter(g => !mockGens.find(m => m.id === g.id))
      localStorage.setItem('storeGens', JSON.stringify(userGens))
      return next
    })
  }

  const searchGens = (query: string): Gen[] => {
    // Only show published Gens in search results
    const publishedGens = availableGens.filter(gen => gen.isPublished)
    
    if (!query.trim()) return publishedGens
    
    const lowercaseQuery = query.toLowerCase()
    return publishedGens.filter(gen =>
      gen.name.toLowerCase().includes(lowercaseQuery) ||
      gen.description.toLowerCase().includes(lowercaseQuery) ||
      gen.tags.some(tag => tag.toLowerCase().includes(lowercaseQuery))
    )
  }

  const getGensByCategory = (category: string): Gen[] => {
    // Only show published Gens in category results
    return availableGens.filter(gen => gen.category === category && gen.isPublished)
  }

  const publishGen = (id: string) => {
    console.log('Publishing Gen with ID:', id)
    setAvailableGens(prev => {
      console.log('Previous Gens:', prev)
      const next = prev.map(gen => 
        gen.id === id ? { ...gen, isPublished: true } : gen
      )
      console.log('Updated Gens:', next)
      const userGens = next.filter(g => !mockGens.find(m => m.id === g.id))
      localStorage.setItem('storeGens', JSON.stringify(userGens))
      return next
    })
  }

  const unpublishGen = (id: string) => {
    console.log('Unpublishing Gen with ID:', id)
    setAvailableGens(prev => {
      const next = prev.map(gen => 
        gen.id === id ? { ...gen, isPublished: false } : gen
      )
      const userGens = next.filter(g => !mockGens.find(m => m.id === g.id))
      localStorage.setItem('storeGens', JSON.stringify(userGens))
      return next
    })
  }

  const getUserGens = (): Gen[] => {
    return availableGens.filter(gen => !mockGens.find(m => m.id === gen.id))
  }

  return (
    <GensContext.Provider value={{
      selectedGen,
      availableGens,
      selectGen,
      searchGens,
      getGensByCategory,
      addGen,
      removeGen,
      publishGen,
      unpublishGen,
      getUserGens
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