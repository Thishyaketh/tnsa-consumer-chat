'use client'

import React, { useState } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import CompactSlider, { CompactSliderPresets } from './CompactSlider'
import { User, SlidersHorizontal, CreditCard, Cog, Info, Moon, Bell, Shield, LogOut, Palette } from 'lucide-react'

interface SettingsModalProps {
  isOpen: boolean
  onClose: () => void
}

export function SettingsModal({ isOpen, onClose }: SettingsModalProps) {
  const { userProfile, updateUserProfile, logout } = useAuth()
  const [activeTab, setActiveTab] = useState('profile')
  const [displayName, setDisplayName] = useState(userProfile?.displayName || '')
  const [email, setEmail] = useState(userProfile?.email || '')
  
  // Model settings state
  const [temperature, setTemperature] = useState(0.7)
  const [topP, setTopP] = useState(0.95)
  const [contextWindow, setContextWindow] = useState(40000)
  const [maxTokens, setMaxTokens] = useState(2048)
  // Theme selection state
  const [theme, setTheme] = useState<'saffron' | 'dark' | 'ocean' | 'forest'>(() => {
    if (typeof window === 'undefined') return 'saffron'
    const saved = localStorage.getItem('tnsa_theme') as any
    return saved || 'saffron'
  })

  // Apply theme class to <html> and persist
  React.useEffect(() => {
    if (typeof document !== 'undefined') {
      const root = document.documentElement
      root.classList.remove('theme-dark', 'theme-saffron', 'theme-ocean', 'theme-forest')
      const cls = theme === 'dark' ? 'theme-dark' : theme === 'ocean' ? 'theme-ocean' : theme === 'forest' ? 'theme-forest' : 'theme-saffron'
      root.classList.add(cls)
      localStorage.setItem('tnsa_theme', theme)
    }
  }, [theme])

  if (!isOpen) return null

  const handleSaveProfile = () => {
    updateUserProfile({
      displayName,
      email
    })
    alert('Profile updated successfully!')
  }

  const handleLogout = () => {
    if (confirm('Are you sure you want to logout?')) {
      logout()
      onClose()
    }
  }

  const tabs = [
    { id: 'profile', name: 'Profile', icon: User },
    { id: 'model', name: 'Model Settings', icon: SlidersHorizontal },
    { id: 'subscription', name: 'Subscription', icon: CreditCard },
    { id: 'preferences', name: 'Preferences', icon: Cog },
    { id: 'about', name: 'About', icon: Info }
  ]

  return (
    <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-50">
      <div className="bg-white border border-gray-200 rounded-2xl w-full max-w-2xl max-h-[80vh] overflow-hidden shadow-xl">
        {/* Header */}
        <div className="p-6 border-b border-gray-200 bg-white">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold text-[#1A1A1A]">Settings</h2>
            <button
              onClick={onClose}
              className="p-2 hover:bg-[#F5F5F5] rounded-lg transition-colors"
            >
              <svg className="w-5 h-5 text-[#4B4B4B]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        <div className="flex">
          {/* Sidebar */}
          <div className="w-48 border-r border-gray-200 p-4 bg-white">
            <nav className="space-y-2">
              {tabs.map(tab => {
                const Icon = tab.icon as any
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-sm transition-colors ${
                      activeTab === tab.id
                        ? 'bg-gray-100 text-[#1A1A1A]'
                        : 'text-[#4B4B4B] hover:bg-gray-50'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    {tab.name}
                  </button>
                )
              })}
            </nav>
          </div>

          {/* Content */}
          <div className="flex-1 p-6 overflow-y-auto max-h-[60vh] bg-white">
            {activeTab === 'profile' && (
              <div className="space-y-6">
                <h3 className="text-lg font-semibold text-[#1A1A1A]">Profile Settings</h3>
                
                {/* Account Info */}
                <div className="bg-gray-50 border border-gray-200 rounded-xl p-4 mb-6">
                  <h4 className="font-medium text-gray-900 mb-3">Account Information</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-600">User ID:</span>
                      <span className="text-gray-900 font-mono text-xs">{userProfile?.id}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Account Status:</span>
                      <span className="text-green-600 font-medium">Active</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Member Since:</span>
                      <span className="text-gray-900">Today</span>
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-[#4B4B4B] mb-2">
                      Display Name
                    </label>
                    <input
                      type="text"
                      value={displayName}
                      onChange={(e) => setDisplayName(e.target.value)}
                    className="w-full bg-white border border-gray-200 rounded-xl px-3 py-2 text-[#1A1A1A] placeholder-[#A8A8A8] focus:outline-none focus:border-gray-300"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-[#4B4B4B] mb-2">
                      Email
                    </label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full bg-white border border-gray-200 rounded-xl px-3 py-2 text-[#1A1A1A] placeholder-[#A8A8A8] focus:outline-none focus:border-gray-300"
                      disabled
                    />
                    <p className="text-xs text-gray-500 mt-1">Email cannot be changed after registration</p>
                  </div>

                  <button
                    onClick={handleSaveProfile}
                    className="bg-black hover:opacity-90 text-white px-4 py-2 rounded-xl transition-colors"
                  >
                    Save Changes
                  </button>
                </div>
              </div>
            )}

            {activeTab === 'model' && (
                <div className="space-y-6">
                <h3 className="text-lg font-semibold text-[#1A1A1A]">Model Settings</h3>
                
                <div className="space-y-6">
                  <CompactSlider
                    label="Context Window"
                    value={contextWindow}
                    onChange={setContextWindow}
                    {...CompactSliderPresets.contextWindow(40000)}
                  />

                  <CompactSlider
                    label="Temperature"
                    value={temperature}
                    onChange={setTemperature}
                    {...CompactSliderPresets.temperature}
                  />

                  <CompactSlider
                    label="Top P"
                    value={topP}
                    onChange={setTopP}
                    {...CompactSliderPresets.topP}
                  />

                  <div className="pt-4 border-t border-[#E0E0E0]">
                    <button
                      onClick={() => {
                        setTemperature(0.7)
                        setTopP(0.95)
                        setContextWindow(40000)
                        setMaxTokens(2048)
                      }}
                    className="bg-black hover:opacity-90 text-white px-4 py-2 rounded-xl transition-colors mr-3"
                    >
                      Reset to Defaults
                    </button>
                    <button
                      className="bg-black hover:opacity-90 text-white px-4 py-2 rounded-xl transition-colors"
                    >
                      Save Settings
                    </button>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'subscription' && (
              <div className="space-y-6">
                <h3 className="text-lg font-semibold text-[#1A1A1A]">Subscription</h3>
                
                <div className="bg-[#F5F5F5] border border-[#E0E0E0] rounded-xl p-4">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h4 className="font-medium text-[#1A1A1A]">Current Plan</h4>
                      <p className="text-sm text-[#4B4B4B]">
                        {userProfile?.subscription.plan === 'premium' ? 'Premium Plan' : 'Free Plan'}
                      </p>
                    </div>
                    <div className={`px-3 py-1 rounded-full text-xs ${
                      userProfile?.subscription.plan === 'premium'
                        ? 'bg-yellow-600 text-yellow-100'
                        : 'bg-gray-600 text-gray-300'
                    }`}>
                      {userProfile?.subscription.plan === 'premium' ? 'Premium' : 'Free'}
                    </div>
                  </div>

                  {userProfile?.subscription.plan === 'free' && (
                    <div className="space-y-3">
                      <p className="text-sm text-gray-600">
                        Upgrade to Premium for unlimited access to all Gens and advanced features.
                      </p>
                      <button className="bg-yellow-600 hover:bg-yellow-700 text-white px-4 py-2 rounded-lg transition-colors">
                        Upgrade to Premium
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}

            {activeTab === 'preferences' && (
              <div className="space-y-6">
                <h3 className="text-lg font-semibold text-[#1A1A1A]">Preferences</h3>
                
                <div className="space-y-4">
                  {/* Theme selection */}
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <Palette className="w-4 h-4 text-[#4B4B4B]" />
                      <h4 className="font-medium text-[#1A1A1A]">Theme</h4>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      {(['saffron','dark','ocean','forest'] as const).map(option => (
                        <button
                          key={option}
                          onClick={() => setTheme(option)}
                          className={`p-3 rounded-xl border-2 transition-all text-sm capitalize ${
                            theme === option
                              ? 'border-black bg-white'
                              : 'border-black bg-white hover:ring-2 hover:ring-orange-400/60'
                          }`}
                        >
                          <div className="flex items-center gap-2">
                            <span className="inline-flex -space-x-1">
                              <span className={`w-3 h-3 rounded-full border border-black ${option==='saffron'?'bg-orange-500':option==='dark'?'bg-black':option==='ocean'?'bg-blue-600':'bg-emerald-600'}`}></span>
                              <span className="w-3 h-3 rounded-full bg-white border border-black"></span>
                            </span>
                            {option}
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Moon className="w-4 h-4 text-[#4B4B4B]" />
                      <div>
                        <h4 className="font-medium text-[#1A1A1A]">Dark Mode</h4>
                        <p className="text-sm text-[#4B4B4B]">Use dark theme</p>
                      </div>
                    </div>
                    <button className="bg-gray-600 relative inline-flex h-6 w-11 items-center rounded-full">
                      <span className="translate-x-6 inline-block h-4 w-4 transform rounded-full bg-white transition" />
                    </button>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Bell className="w-4 h-4 text-gray-600" />
                      <div>
                        <h4 className="font-medium text-[#1A1A1A]">Notifications</h4>
                        <p className="text-sm text-[#4B4B4B]">Receive notifications</p>
                      </div>
                    </div>
                    <button className="bg-gray-600 relative inline-flex h-6 w-11 items-center rounded-full">
                      <span className="translate-x-1 inline-block h-4 w-4 transform rounded-full bg-white transition" />
                    </button>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Shield className="w-4 h-4 text-gray-600" />
                      <div>
                        <h4 className="font-medium text-[#1A1A1A]">Auto-save Chats</h4>
                        <p className="text-sm text-[#4B4B4B]">Automatically save chat history</p>
                      </div>
                    </div>
                    <button className="bg-gray-600 relative inline-flex h-6 w-11 items-center rounded-full">
                      <span className="translate-x-6 inline-block h-4 w-4 transform rounded-full bg-white transition" />
                    </button>
                  </div>
                </div>

                {/* Danger zone */}
                <div className="pt-6 border-t border-gray-200">
                  <h4 className="text-sm font-semibold text-[#1A1A1A] mb-2">Danger Zone</h4>
                  <button
                    onClick={() => {
                      if (confirm('This will delete all chats and settings. Continue?')) {
                        try {
                          localStorage.removeItem('chatHistory')
                          localStorage.removeItem('currentChatId')
                          window.location.reload()
                        } catch (e) {
                          alert('Failed to clear history. Please try again.')
                        }
                      }
                    }}
                    className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg transition-colors"
                  >
                    Clear All History
                  </button>
                </div>
              </div>
            )}

            {activeTab === 'about' && (
              <div className="space-y-6">
                <h3 className="text-lg font-semibold text-[#1A1A1A]">About</h3>
                
                <div className="space-y-4">
                  <div className="bg-[#222222] border border-[#333333] rounded-lg p-4">
                    <h4 className="font-medium text-white mb-2">TNSA Consumer Chat</h4>
                    <p className="text-sm text-gray-400 mb-2">Version 1.0.0</p>
                    <p className="text-sm text-gray-300">
                      A powerful AI chat interface with support for multiple AI models and custom Gens.
                    </p>
                  </div>

                  <div className="space-y-2">
                    <button className="w-full text-left px-3 py-2 text-sm text-gray-300 hover:bg-[#333333] rounded-lg transition-colors">
                      📄 Terms of Service
                    </button>
                    <button className="w-full text-left px-3 py-2 text-sm text-gray-300 hover:bg-[#333333] rounded-lg transition-colors">
                      🔒 Privacy Policy
                    </button>
                    <button className="w-full text-left px-3 py-2 text-sm text-gray-300 hover:bg-[#333333] rounded-lg transition-colors">
                      📞 Contact Support
                    </button>
                  </div>

                  <div className="pt-4 border-t border-[#333333]">
                    <button
                      onClick={handleLogout}
                      className="w-full bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg transition-colors"
                    >
                      Logout
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export { SettingsModal as Settings }
