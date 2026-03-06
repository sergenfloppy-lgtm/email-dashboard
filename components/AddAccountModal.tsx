'use client'

import { useState } from 'react'
import { X } from 'lucide-react'

interface AddAccountModalProps {
  onClose: () => void
  onSuccess: () => void
}

export default function AddAccountModal({ onClose, onSuccess }: AddAccountModalProps) {
  const [provider, setProvider] = useState<'imap' | 'gmail' | 'outlook'>('imap')
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    imapHost: '',
    imapPort: 993,
    imapUser: '',
    imapPass: '',
    smtpHost: '',
    smtpPort: 465,
    imapTls: true,
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const res = await fetch('/api/accounts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          provider,
        }),
      })

      if (!res.ok) {
        throw new Error('Failed to add account')
      }

      onSuccess()
    } catch (error) {
      console.error('Error adding account:', error)
      alert('Failed to add account: ' + (error as Error).message)
    } finally {
      setLoading(false)
    }
  }

  const presets: Record<string, Partial<typeof formData>> = {
    gmail: {
      imapHost: 'imap.gmail.com',
      imapPort: 993,
      smtpHost: 'smtp.gmail.com',
      smtpPort: 465,
    },
    outlook: {
      imapHost: 'outlook.office365.com',
      imapPort: 993,
      smtpHost: 'smtp.office365.com',
      smtpPort: 587,
    },
    icloud: {
      imapHost: 'imap.mail.me.com',
      imapPort: 993,
      smtpHost: 'smtp.mail.me.com',
      smtpPort: 587,
    },
  }

  const applyPreset = (preset: string) => {
    if (preset in presets) {
      setFormData({ ...formData, ...presets[preset] })
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
        <div className="p-6 border-b border-gray-200 flex items-center justify-between">
          <h2 className="text-xl font-bold">Add Email Account</h2>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {/* Provider Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Provider</label>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setProvider('imap')}
                className={`p-3 border-2 rounded-lg ${
                  provider === 'imap' ? 'border-blue-600 bg-blue-50' : 'border-gray-200'
                }`}
              >
                IMAP / Custom
              </button>
              <button
                type="button"
                onClick={() => setProvider('gmail')}
                className={`p-3 border-2 rounded-lg ${
                  provider === 'gmail' ? 'border-blue-600 bg-blue-50' : 'border-gray-200'
                }`}
                disabled
              >
                Gmail (Soon)
              </button>
              <button
                type="button"
                onClick={() => setProvider('outlook')}
                className={`p-3 border-2 rounded-lg ${
                  provider === 'outlook' ? 'border-blue-600 bg-blue-50' : 'border-gray-200'
                }`}
                disabled
              >
                Outlook (Soon)
              </button>
            </div>
          </div>

          {/* Quick Presets */}
          {provider === 'imap' && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Quick Setup</label>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => applyPreset('gmail')}
                  className="px-4 py-2 text-sm border border-gray-300 rounded-lg hover:bg-gray-50"
                >
                  Gmail
                </button>
                <button
                  type="button"
                  onClick={() => applyPreset('outlook')}
                  className="px-4 py-2 text-sm border border-gray-300 rounded-lg hover:bg-gray-50"
                >
                  Outlook
                </button>
                <button
                  type="button"
                  onClick={() => applyPreset('icloud')}
                  className="px-4 py-2 text-sm border border-gray-300 rounded-lg hover:bg-gray-50"
                >
                  iCloud
                </button>
              </div>
              <p className="text-xs text-gray-500 mt-2">
                For Gmail, use an App Password instead of your regular password
              </p>
            </div>
          )}

          {/* Basic Info */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Account Name</label>
            <input
              type="text"
              required
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="e.g., Personal Gmail"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Email Address</label>
            <input
              type="email"
              required
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="your@email.com"
            />
          </div>

          {/* IMAP Settings */}
          {provider === 'imap' && (
            <>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">IMAP Host</label>
                  <input
                    type="text"
                    required
                    value={formData.imapHost}
                    onChange={(e) => setFormData({ ...formData, imapHost: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="imap.gmail.com"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">IMAP Port</label>
                  <input
                    type="number"
                    required
                    value={formData.imapPort}
                    onChange={(e) => setFormData({ ...formData, imapPort: parseInt(e.target.value) })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">IMAP Username</label>
                <input
                  type="text"
                  required
                  value={formData.imapUser}
                  onChange={(e) => setFormData({ ...formData, imapUser: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Usually your email address"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">IMAP Password</label>
                <input
                  type="password"
                  required
                  value={formData.imapPass}
                  onChange={(e) => setFormData({ ...formData, imapPass: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Your password or app password"
                />
              </div>
            </>
          )}

          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed"
            >
              {loading ? 'Adding...' : 'Add Account'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
