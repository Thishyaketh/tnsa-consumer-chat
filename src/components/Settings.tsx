'use client'

import { useState } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import CompactSlider, { CompactSliderPresets } from './CompactSlider'

interface SettingsModalProps {
  isOpen: boolean
  onClose: () => void
}

export function SettingsModal({ isOpen, onClose }: SettingsModalProps) {
  const { userProfile, updateProfile, logout } = useAuth()
  const [activeTab, setActiveTab] = useState('profile')
  const [displayName, setDisplayName] = useState(userProfile?.displayName || '')
  const [email, setEmail] = useState(userProfile?.email || '')
  
  // Model settings state
  const [temperature, setTemperature] = useState(0.7)
  const [topP, setTopP] = useState(0.95)
  const [contextWindow, setContextWindow] = useState(40000)
  const [maxTokens, setMaxTokens] = useState(2048)

  if (!isOpen) return null

  const handleSaveProfile = () => {
    updateProfile({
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
    { id: 'profile', name: 'Profile', icon: '👤' },
    { id: 'model', name: 'Model Settings', icon: '🎛️' },
    { id: 'subscription', name: 'Subscription', icon: '💳' },
    { id: 'preferences', name: 'Preferences', icon: '⚙️' },
    { id: 'about', name: 'About', icon: 'ℹ️' }
  ]

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-[#1a1a1a] border border-[#333333] rounded-lg w-full max-w-2xl max-h-[80vh] overflow-hidden">
        {/* Header */}
        <div className="p-6 border-b border-[#333333]">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-white">Settings</h2>
            <button
              onClick={onClose}
              className="p-2 hover:bg-[#333333] rounded-lg transition-colors"
            >
              <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        <div className="flex">
          {/* Sidebar */}
          <div className="w-48 border-r border-[#333333] p-4">
            <nav className="space-y-2">
              {tabs.map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors ${
                    activeTab === tab.id
                      ? 'bg-gray-600 text-white'
                      : 'text-gray-300 hover:bg-[#333333]'
                  }`}
                >
                  <span>{tab.icon}</span>
                  {tab.name}
                </button>
              ))}
            </nav>
          </div>

          {/* Content */}
          <div className="flex-1 p-6 overflow-y-auto max-h-[60vh]">
            {activeTab === 'profile' && (
              <div className="space-y-6">
                <h3 className="text-lg font-semibold text-white">Profile Settings</h3>
                
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      Display Name
                    </label>
                    <input
                      type="text"
                      value={displayName}
                      onChange={(e) => setDisplayName(e.target.value)}
                      className="w-full bg-[#333333] border border-[#444444] rounded-lg px-3 py-2 text-white focus:outline-none focus:border-gray-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      Email
                    </label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full bg-[#333333] border border-[#444444] rounded-lg px-3 py-2 text-white focus:outline-none focus:border-gray-500"
                    />
                  </div>

                  <button
                    onClick={handleSaveProfile}
                    className="bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded-lg transition-colors"
                  >
                    Save Changes
                  </button>
                </div>
              </div>
            )}

            {activeTab === 'model' && (
              <div className="space-y-6">
                <h3 className="text-lg font-semibold text-white">Model Settings</h3>
                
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

                  <div className="pt-4 border-t border-[#333333]">
                    <button
                      onClick={() => {
                        setTemperature(0.7)
                        setTopP(0.95)
                        setContextWindow(40000)
                        setMaxTokens(2048)
                      }}
                      className="bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded-lg transition-colors mr-3"
                    >
                      Reset to Defaults
                    </button>
                    <button
                      className="bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded-lg transition-colors"
                    >
                      Save Settings
                    </button>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'subscription' && (
              <div className="space-y-6">
                <h3 className="text-lg font-semibold text-white">Subscription</h3>
                
                <div className="bg-[#222222] border border-[#333333] rounded-lg p-4">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h4 className="font-medium text-white">Current Plan</h4>
                      <p className="text-sm text-gray-400">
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
                      <p className="text-sm text-gray-300">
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
                <h3 className="text-lg font-semibold text-white">Preferences</h3>
                
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-medium text-white">Dark Mode</h4>
                      <p className="text-sm text-gray-400">Use dark theme</p>
                    </div>
                    <button className="bg-gray-600 relative inline-flex h-6 w-11 items-center rounded-full">
                      <span className="translate-x-6 inline-block h-4 w-4 transform rounded-full bg-white transition" />
                    </button>
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-medium text-white">Notifications</h4>
                      <p className="text-sm text-gray-400">Receive notifications</p>
                    </div>
                    <button className="bg-gray-600 relative inline-flex h-6 w-11 items-center rounded-full">
                      <span className="translate-x-1 inline-block h-4 w-4 transform rounded-full bg-white transition" />
                    </button>
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-medium text-white">Auto-save Chats</h4>
                      <p className="text-sm text-gray-400">Automatically save chat history</p>
                    </div>
                    <button className="bg-gray-600 relative inline-flex h-6 w-11 items-center rounded-full">
                      <span className="translate-x-6 inline-block h-4 w-4 transform rounded-full bg-white transition" />
                    </button>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'about' && (
              <div className="space-y-6">
                <h3 className="text-lg font-semibold text-white">About</h3>
                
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
