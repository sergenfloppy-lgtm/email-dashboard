'use client'

import { useEffect } from 'react'
import { X, Star, Reply, Forward, Trash2, Mail as MailIcon } from 'lucide-react'
import { formatDate, cn } from '@/lib/utils'
import type { Email } from '@/types'

interface EmailViewerProps {
  email: Email
  onClose: () => void
}

export default function EmailViewer({ email, onClose }: EmailViewerProps) {
  useEffect(() => {
    // Mark as read when opened
    if (!email.isRead) {
      markAsRead()
    }
  }, [email.id])

  const markAsRead = async () => {
    try {
      await fetch('/api/emails', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: email.id, isRead: true }),
      })
    } catch (error) {
      console.error('Error marking as read:', error)
    }
  }

  const toggleStar = async () => {
    try {
      await fetch('/api/emails', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: email.id, isStarred: !email.isStarred }),
      })
    } catch (error) {
      console.error('Error toggling star:', error)
    }
  }

  return (
    <div className="flex-1 bg-white flex flex-col">
      {/* Header */}
      <div className="p-4 border-b border-gray-200 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg"
          >
            <X className="w-5 h-5" />
          </button>
          <h2 className="font-semibold text-lg truncate max-w-2xl">{email.subject}</h2>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={toggleStar}
            className="p-2 hover:bg-gray-100 rounded-lg"
            title={email.isStarred ? 'Unstar' : 'Star'}
          >
            <Star
              className={cn(
                'w-5 h-5',
                email.isStarred ? 'fill-yellow-500 text-yellow-500' : 'text-gray-600'
              )}
            />
          </button>
          <button
            className="p-2 hover:bg-gray-100 rounded-lg"
            title="Reply"
          >
            <Reply className="w-5 h-5 text-gray-600" />
          </button>
          <button
            className="p-2 hover:bg-gray-100 rounded-lg"
            title="Forward"
          >
            <Forward className="w-5 h-5 text-gray-600" />
          </button>
          <button
            className="p-2 hover:bg-gray-100 rounded-lg text-red-600"
            title="Delete"
          >
            <Trash2 className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Email Details */}
      <div className="p-6 border-b border-gray-200">
        <div className="flex items-start justify-between mb-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <div className="w-10 h-10 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center font-semibold">
                {email.from.charAt(0).toUpperCase()}
              </div>
              <div>
                <div className="font-semibold">{email.from}</div>
                <div className="text-sm text-gray-500">to {email.to[0] || 'me'}</div>
              </div>
            </div>
          </div>
          <div className="text-sm text-gray-500">{formatDate(email.date)}</div>
        </div>

        {email.cc && email.cc.length > 0 && (
          <div className="text-sm text-gray-600 mb-2">
            <span className="font-semibold">CC:</span> {email.cc.join(', ')}
          </div>
        )}
      </div>

      {/* Email Body */}
      <div className="flex-1 overflow-y-auto p-6">
        {email.bodyHtml ? (
          <div
            className="prose max-w-none"
            dangerouslySetInnerHTML={{ __html: email.bodyHtml }}
          />
        ) : (
          <div className="whitespace-pre-wrap text-gray-800">{email.bodyText}</div>
        )}

        {/* Attachments */}
        {email.hasAttachments && email.attachments && email.attachments.length > 0 && (
          <div className="mt-6 pt-6 border-t border-gray-200">
            <h3 className="font-semibold mb-3">Attachments ({email.attachments.length})</h3>
            <div className="space-y-2">
              {email.attachments.map((att, idx) => (
                <div
                  key={idx}
                  className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg hover:bg-gray-100"
                >
                  <MailIcon className="w-5 h-5 text-gray-400" />
                  <div className="flex-1">
                    <div className="text-sm font-medium">{att.filename}</div>
                    <div className="text-xs text-gray-500">
                      {(att.size / 1024).toFixed(1)} KB • {att.contentType}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
