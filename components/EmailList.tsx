'use client'

import { Star, Mail, Paperclip } from 'lucide-react'
import { formatDate, truncate, cn } from '@/lib/utils'
import type { Email } from '@/types'

interface EmailListProps {
  emails: Email[]
  selectedEmail: Email | null
  onSelectEmail: (email: Email) => void
  loading: boolean
  onRefresh: () => void
}

export default function EmailList({
  emails,
  selectedEmail,
  onSelectEmail,
  loading,
}: EmailListProps) {
  const toggleStar = async (email: Email, e: React.MouseEvent) => {
    e.stopPropagation()
    try {
      await fetch('/api/emails', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: email.id, isStarred: !email.isStarred }),
      })
      // Re-fetch in parent
    } catch (error) {
      console.error('Error toggling star:', error)
    }
  }

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center bg-white">
        <div className="text-gray-500">Loading emails...</div>
      </div>
    )
  }

  if (emails.length === 0) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center bg-white text-gray-500">
        <Mail className="w-16 h-16 mb-4 text-gray-300" />
        <p>No emails found</p>
        <p className="text-sm mt-2">Add an account and sync to get started</p>
      </div>
    )
  }

  return (
    <div className="w-96 bg-white border-r border-gray-200 flex flex-col">
      <div className="p-4 border-b border-gray-200">
        <h2 className="font-semibold text-lg">Inbox</h2>
        <p className="text-sm text-gray-500">{emails.length} emails</p>
      </div>

      <div className="flex-1 overflow-y-auto">
        {emails.map((email) => (
          <button
            key={email.id}
            onClick={() => onSelectEmail(email)}
            className={cn(
              'w-full text-left p-4 border-b border-gray-100 hover:bg-gray-50 transition-colors',
              selectedEmail?.id === email.id && 'bg-blue-50 border-l-4 border-l-blue-600',
              !email.isRead && 'bg-blue-50/30'
            )}
          >
            <div className="flex items-start gap-3">
              {/* Account Color Indicator */}
              <div
                className="w-1 h-full rounded-full mt-1"
                style={{ backgroundColor: email.account?.color || '#3b82f6' }}
              />

              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between mb-1">
                  <span className={cn('text-sm truncate', !email.isRead && 'font-semibold')}>
                    {email.from}
                  </span>
                  <span className="text-xs text-gray-500 ml-2 flex-shrink-0">
                    {formatDate(email.date)}
                  </span>
                </div>

                <div className={cn('text-sm mb-1', !email.isRead ? 'font-semibold' : 'text-gray-700')}>
                  {truncate(email.subject, 50)}
                </div>

                <div className="text-xs text-gray-500 mb-2">
                  {truncate(email.bodyText, 80)}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={(e) => toggleStar(email, e)}
                    className="text-gray-400 hover:text-yellow-500"
                  >
                    <Star
                      className={cn(
                        'w-4 h-4',
                        email.isStarred && 'fill-yellow-500 text-yellow-500'
                      )}
                    />
                  </button>
                  {email.hasAttachments && (
                    <Paperclip className="w-4 h-4 text-gray-400" />
                  )}
                  {!email.isRead && (
                    <span className="text-xs bg-blue-600 text-white px-2 py-0.5 rounded-full">
                      New
                    </span>
                  )}
                </div>
              </div>
            </div>
          </button>
        ))}
      </div>
    </div>
  )
}
