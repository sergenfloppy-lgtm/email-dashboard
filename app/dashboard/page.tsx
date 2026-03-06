'use client'

import { useEffect, useState } from 'react'
import { Mail, Plus, RefreshCw, Star, Inbox, Send, Trash2 } from 'lucide-react'
import EmailList from '@/components/EmailList'
import EmailViewer from '@/components/EmailViewer'
import AddAccountModal from '@/components/AddAccountModal'
import type { EmailAccount, Email } from '@/types'

export default function Dashboard() {
  const [accounts, setAccounts] = useState<EmailAccount[]>([])
  const [emails, setEmails] = useState<Email[]>([])
  const [selectedEmail, setSelectedEmail] = useState<Email | null>(null)
  const [selectedAccount, setSelectedAccount] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [syncing, setSyncing] = useState(false)
  const [showAddAccount, setShowAddAccount] = useState(false)
  const [filter, setFilter] = useState<'all' | 'unread' | 'starred'>('all')

  useEffect(() => {
    loadAccounts()
    loadEmails()
  }, [selectedAccount])

  const loadAccounts = async () => {
    try {
      const res = await fetch('/api/accounts')
      const data = await res.json()
      setAccounts(data)
      if (data.length > 0 && !selectedAccount) {
        setSelectedAccount(null) // null = all accounts
      }
    } catch (error) {
      console.error('Error loading accounts:', error)
    }
  }

  const loadEmails = async () => {
    setLoading(true)
    try {
      const url = selectedAccount
        ? `/api/emails?accountId=${selectedAccount}`
        : '/api/emails'
      const res = await fetch(url)
      const data = await res.json()
      setEmails(data)
    } catch (error) {
      console.error('Error loading emails:', error)
    } finally {
      setLoading(false)
    }
  }

  const syncAccount = async (accountId: string) => {
    setSyncing(true)
    try {
      const res = await fetch('/api/emails/sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ accountId }),
      })
      const result = await res.json()
      console.log('Sync result:', result)
      await loadEmails()
    } catch (error) {
      console.error('Error syncing:', error)
      alert('Failed to sync emails: ' + (error as Error).message)
    } finally {
      setSyncing(false)
    }
  }

  const syncAllAccounts = async () => {
    setSyncing(true)
    for (const account of accounts) {
      await syncAccount(account.id)
    }
    setSyncing(false)
  }

  const filteredEmails = emails.filter((email) => {
    if (filter === 'unread') return !email.isRead
    if (filter === 'starred') return email.isStarred
    return true
  })

  const unreadCount = emails.filter((e) => !e.isRead).length

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Sidebar */}
      <div className="w-64 bg-white border-r border-gray-200 flex flex-col">
        <div className="p-4 border-b border-gray-200">
          <h1 className="text-xl font-bold flex items-center gap-2">
            <Mail className="w-6 h-6 text-blue-600" />
            Email Dashboard
          </h1>
        </div>

        <div className="flex-1 overflow-y-auto p-4">
          {/* Folders */}
          <div className="mb-6">
            <h2 className="text-xs font-semibold text-gray-500 uppercase mb-2">Folders</h2>
            <button
              onClick={() => setFilter('all')}
              className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm ${
                filter === 'all' ? 'bg-blue-50 text-blue-600' : 'text-gray-700 hover:bg-gray-100'
              }`}
            >
              <Inbox className="w-4 h-4" />
              All Mail
              {unreadCount > 0 && (
                <span className="ml-auto bg-blue-600 text-white text-xs px-2 py-0.5 rounded-full">
                  {unreadCount}
                </span>
              )}
            </button>
            <button
              onClick={() => setFilter('unread')}
              className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm mt-1 ${
                filter === 'unread' ? 'bg-blue-50 text-blue-600' : 'text-gray-700 hover:bg-gray-100'
              }`}
            >
              <Mail className="w-4 h-4" />
              Unread
            </button>
            <button
              onClick={() => setFilter('starred')}
              className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm mt-1 ${
                filter === 'starred' ? 'bg-blue-50 text-blue-600' : 'text-gray-700 hover:bg-gray-100'
              }`}
            >
              <Star className="w-4 h-4" />
              Starred
            </button>
          </div>

          {/* Accounts */}
          <div>
            <h2 className="text-xs font-semibold text-gray-500 uppercase mb-2">Accounts</h2>
            <button
              onClick={() => setSelectedAccount(null)}
              className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm mb-1 ${
                selectedAccount === null ? 'bg-blue-50 text-blue-600' : 'text-gray-700 hover:bg-gray-100'
              }`}
            >
              All Accounts ({accounts.length})
            </button>
            {accounts.map((account) => (
              <div key={account.id} className="flex items-center gap-1 mb-1">
                <button
                  onClick={() => setSelectedAccount(account.id)}
                  className={`flex-1 flex items-center gap-2 px-3 py-2 rounded-lg text-sm ${
                    selectedAccount === account.id
                      ? 'bg-blue-50 text-blue-600'
                      : 'text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  <div
                    className="w-2 h-2 rounded-full"
                    style={{ backgroundColor: account.color || '#3b82f6' }}
                  />
                  <span className="truncate">{account.name}</span>
                </button>
                <button
                  onClick={() => syncAccount(account.id)}
                  disabled={syncing}
                  className="p-2 text-gray-600 hover:bg-gray-100 rounded"
                  title="Sync this account"
                >
                  <RefreshCw className={`w-3 h-3 ${syncing ? 'animate-spin' : ''}`} />
                </button>
              </div>
            ))}
            <button
              onClick={() => setShowAddAccount(true)}
              className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-gray-700 hover:bg-gray-100 mt-2"
            >
              <Plus className="w-4 h-4" />
              Add Account
            </button>
          </div>
        </div>

        {/* Bottom Actions */}
        <div className="p-4 border-t border-gray-200">
          <button
            onClick={syncAllAccounts}
            disabled={syncing || accounts.length === 0}
            className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed"
          >
            <RefreshCw className={`w-4 h-4 ${syncing ? 'animate-spin' : ''}`} />
            {syncing ? 'Syncing...' : 'Sync All'}
          </button>
        </div>
      </div>

      {/* Email List */}
      <EmailList
        emails={filteredEmails}
        selectedEmail={selectedEmail}
        onSelectEmail={setSelectedEmail}
        loading={loading}
        onRefresh={loadEmails}
      />

      {/* Email Viewer */}
      {selectedEmail && (
        <EmailViewer email={selectedEmail} onClose={() => setSelectedEmail(null)} />
      )}

      {/* Add Account Modal */}
      {showAddAccount && (
        <AddAccountModal
          onClose={() => setShowAddAccount(false)}
          onSuccess={() => {
            setShowAddAccount(false)
            loadAccounts()
          }}
        />
      )}
    </div>
  )
}
