import { NextResponse } from 'next/server'
import { prisma } from '@/lib/db/prisma'
import { ImapClient } from '@/lib/email/imap'

export async function POST(request: Request) {
  try {
    const { accountId } = await request.json()

    const account = await prisma.account.findUnique({
      where: { id: accountId },
    })

    if (!account) {
      return NextResponse.json({ error: 'Account not found' }, { status: 404 })
    }

    const client = new ImapClient(account as any)
    await client.connect()

    const messages = await client.fetchEmails('INBOX', 50)
    await client.disconnect()

    let synced = 0
    let skipped = 0

    for (const msg of messages) {
      try {
        await prisma.email.upsert({
          where: {
            accountId_messageId_folder: {
              accountId: account.id,
              messageId: msg.messageId,
              folder: 'INBOX',
            },
          },
          create: {
            accountId: account.id,
            messageId: msg.messageId,
            from: msg.from,
            to: JSON.stringify(msg.to),
            cc: msg.cc ? JSON.stringify(msg.cc) : null,
            subject: msg.subject,
            bodyText: msg.bodyText,
            bodyHtml: msg.bodyHtml || null,
            date: msg.date,
            folder: 'INBOX',
            hasAttachments: msg.hasAttachments,
            attachments: msg.attachments ? JSON.stringify(msg.attachments) : null,
          },
          update: {
            // Don't overwrite existing emails
          },
        })
        synced++
      } catch (error: any) {
        if (error.code === 'P2002') {
          skipped++
        } else {
          console.error('Error upserting email:', error)
        }
      }
    }

    return NextResponse.json({ synced, skipped, total: messages.length })
  } catch (error) {
    console.error('Error syncing emails:', error)
    return NextResponse.json(
      { error: 'Failed to sync emails: ' + (error as Error).message },
      { status: 500 }
    )
  }
}
