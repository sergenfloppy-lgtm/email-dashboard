export interface EmailAccount {
  id: string
  name: string
  email: string
  provider: 'gmail' | 'outlook' | 'imap'
  imapHost?: string
  imapPort?: number
  imapUser?: string
  imapPass?: string
  smtpHost?: string
  smtpPort?: number
  imapTls?: boolean
  color?: string
  createdAt: Date
}

export interface Email {
  id: string
  messageId: string
  accountId: string
  from: string
  to: string[]
  cc?: string[]
  subject: string
  bodyText: string
  bodyHtml?: string
  isRead: boolean
  isStarred: boolean
  folder: string
  hasAttachments: boolean
  attachments?: EmailAttachment[]
  date: Date
  createdAt: Date
  account?: EmailAccount
}

export interface EmailAttachment {
  filename: string
  contentType: string
  size: number
}

export interface EmailMessage {
  uid: number
  messageId: string
  from: string
  to: string[]
  cc?: string[]
  subject: string
  bodyText: string
  bodyHtml?: string
  date: Date
  hasAttachments: boolean
  attachments?: EmailAttachment[]
}
