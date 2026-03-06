import Imap from 'imap'
import { simpleParser, ParsedMail } from 'mailparser'
import type { EmailAccount, EmailMessage } from '@/types'

export class ImapClient {
  private imap: Imap
  private config: EmailAccount

  constructor(account: EmailAccount) {
    if (!account.imapHost || !account.imapUser || !account.imapPass) {
      throw new Error('IMAP credentials are required')
    }

    this.config = account
    this.imap = new Imap({
      user: account.imapUser,
      password: account.imapPass,
      host: account.imapHost,
      port: account.imapPort || 993,
      tls: account.imapTls !== false,
      tlsOptions: { rejectUnauthorized: false },
    })
  }

  async connect(): Promise<void> {
    return new Promise((resolve, reject) => {
      this.imap.once('ready', () => resolve())
      this.imap.once('error', reject)
      this.imap.connect()
    })
  }

  async disconnect(): Promise<void> {
    return new Promise((resolve) => {
      this.imap.end()
      resolve()
    })
  }

  async fetchEmails(folder: string = 'INBOX', limit: number = 50): Promise<EmailMessage[]> {
    return new Promise((resolve, reject) => {
      this.imap.openBox(folder, true, (err, box) => {
        if (err) {
          reject(err)
          return
        }

        const total = box.messages.total
        if (total === 0) {
          resolve([])
          return
        }

        // Fetch last N messages
        const start = Math.max(1, total - limit + 1)
        const range = `${start}:${total}`

        const fetch = this.imap.seq.fetch(range, {
          bodies: '',
          struct: true,
        })

        const emails: EmailMessage[] = []

        fetch.on('message', (msg, seqno) => {
          let buffer = ''

          msg.on('body', (stream) => {
            stream.on('data', (chunk) => {
              buffer += chunk.toString('utf8')
            })
          })

          msg.once('end', async () => {
            try {
              const parsed: ParsedMail = await simpleParser(buffer)
              
              const email: EmailMessage = {
                uid: seqno,
                messageId: parsed.messageId || `${seqno}`,
                from: parsed.from?.text || '',
                to: parsed.to ? [parsed.to.text] : [],
                cc: parsed.cc ? [parsed.cc.text] : undefined,
                subject: parsed.subject || '(No Subject)',
                bodyText: parsed.text || '',
                bodyHtml: parsed.html || undefined,
                date: parsed.date || new Date(),
                hasAttachments: (parsed.attachments?.length || 0) > 0,
                attachments: parsed.attachments?.map(att => ({
                  filename: att.filename || 'unknown',
                  contentType: att.contentType,
                  size: att.size,
                })),
              }

              emails.push(email)
            } catch (error) {
              console.error('Error parsing email:', error)
            }
          })
        })

        fetch.once('error', reject)

        fetch.once('end', () => {
          // Sort by date descending (newest first)
          emails.sort((a, b) => b.date.getTime() - a.date.getTime())
          resolve(emails)
        })
      })
    })
  }

  async markAsRead(uid: number, folder: string = 'INBOX'): Promise<void> {
    return new Promise((resolve, reject) => {
      this.imap.openBox(folder, false, (err) => {
        if (err) {
          reject(err)
          return
        }

        this.imap.seq.addFlags(uid, '\\Seen', (err) => {
          if (err) reject(err)
          else resolve()
        })
      })
    })
  }

  async markAsUnread(uid: number, folder: string = 'INBOX'): Promise<void> {
    return new Promise((resolve, reject) => {
      this.imap.openBox(folder, false, (err) => {
        if (err) {
          reject(err)
          return
        }

        this.imap.seq.delFlags(uid, '\\Seen', (err) => {
          if (err) reject(err)
          else resolve()
        })
      })
    })
  }
}
