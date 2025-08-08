import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '../../auth/[...nextauth]/route'
import { connectDB } from '@/app/lib/mongodb'
import Queue from '@/app/models/Queue'

export async function PUT(request) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user || session.user.role !== 'admin') {
      return NextResponse.json({ error: 'Admin access required' }, { status: 401 })
    }

    const { queueId, status } = await request.json()
    
    await connectDB()
    
    const queue = await Queue.findByIdAndUpdate(
      queueId,
      { 
        status,
        ...(status === 'completed' && { completedAt: new Date() }),
        ...(status === 'serving' && { servedAt: new Date() })
      },
      { new: true }
    )
    
    if (!queue) {
      return NextResponse.json({ error: 'Queue not found' }, { status: 404 })
    }
    
    return NextResponse.json(queue)
  } catch (error) {
    console.error('Queue update error:', error)
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}