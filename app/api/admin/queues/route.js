import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '../../auth/[...nextauth]/route'
import { connectDB } from '@/app/lib/mongodb'
import Queue from '@/app/models/Queue'

export async function GET() {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user || session.user.role !== 'admin') {
      return NextResponse.json({ error: 'Admin access required' }, { status: 403 })
    }

    await connectDB()
    
    const queues = await Queue.find({})
      .populate('userId', 'name email')
      .sort({ joinedAt: -1 })
    
    return NextResponse.json(queues || [])
  } catch (error) {
    console.error('Admin queues fetch error:', error)
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}