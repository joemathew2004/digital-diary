import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import dbConnect from '@/lib/mongodb'
import Entry from '@/models/Entry'

export async function POST(request: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
  const { date, content } = await request.json()
  await dbConnect()
  const entryDate = new Date(date)
  const entry = await Entry.findOneAndUpdate(
    { userId: session.user.id, date: entryDate },
    { content },
    { upsert: true, new: true }
  )
  return NextResponse.json({ entry })
}

export async function GET(request: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
  const { searchParams } = new URL(request.url)
  const date = searchParams.get('date')
  await dbConnect()
  if (date) {
    const entry = await Entry.findOne({ userId: session.user.id, date: new Date(date) })
    return NextResponse.json({ content: entry?.content || '' })
  } else {
    const entries = await Entry.find({ userId: session.user.id }).sort({ date: -1 }).limit(10)
    return NextResponse.json({ entries })
  }
}