import { NextResponse } from 'next/server'
import { prisma } from '@/lib/db/prisma'

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const accountId = searchParams.get('accountId')
    const folder = searchParams.get('folder') || 'INBOX'
    const limit = parseInt(searchParams.get('limit') || '100')

    const where: any = { folder }
    if (accountId) {
      where.accountId = accountId
    }

    const emails = await prisma.email.findMany({
      where,
      include: {
        account: true,
      },
      orderBy: {
        date: 'desc',
      },
      take: limit,
    })

    // Parse JSON fields
    const formatted = emails.map(email => ({
      ...email,
      to: JSON.parse(email.to),
      cc: email.cc ? JSON.parse(email.cc) : undefined,
      attachments: email.attachments ? JSON.parse(email.attachments) : undefined,
    }))

    return NextResponse.json(formatted)
  } catch (error) {
    console.error('Error fetching emails:', error)
    return NextResponse.json({ error: 'Failed to fetch emails' }, { status: 500 })
  }
}

export async function PATCH(request: Request) {
  try {
    const { id, isRead, isStarred } = await request.json()

    const email = await prisma.email.update({
      where: { id },
      data: {
        ...(typeof isRead === 'boolean' && { isRead }),
        ...(typeof isStarred === 'boolean' && { isStarred }),
      },
    })

    return NextResponse.json(email)
  } catch (error) {
    console.error('Error updating email:', error)
    return NextResponse.json({ error: 'Failed to update email' }, { status: 500 })
  }
}
