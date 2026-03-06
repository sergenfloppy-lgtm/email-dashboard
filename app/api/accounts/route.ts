import { NextResponse } from 'next/server'
import { prisma } from '@/lib/db/prisma'
import { ACCOUNT_COLORS } from '@/lib/utils'

export async function GET() {
  try {
    const accounts = await prisma.account.findMany({
      orderBy: { createdAt: 'desc' },
    })
    return NextResponse.json(accounts)
  } catch (error) {
    console.error('Error fetching accounts:', error)
    return NextResponse.json({ error: 'Failed to fetch accounts' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const data = await request.json()
    
    // Assign a color if not provided
    const color = data.color || ACCOUNT_COLORS[Math.floor(Math.random() * ACCOUNT_COLORS.length)]
    
    const account = await prisma.account.create({
      data: {
        ...data,
        color,
      },
    })
    
    return NextResponse.json(account)
  } catch (error) {
    console.error('Error creating account:', error)
    return NextResponse.json({ error: 'Failed to create account' }, { status: 500 })
  }
}

export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')
    
    if (!id) {
      return NextResponse.json({ error: 'Account ID required' }, { status: 400 })
    }
    
    await prisma.account.delete({
      where: { id },
    })
    
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error deleting account:', error)
    return NextResponse.json({ error: 'Failed to delete account' }, { status: 500 })
  }
}
