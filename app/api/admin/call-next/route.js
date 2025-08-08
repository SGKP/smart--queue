import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '../../auth/[...nextauth]/route'
import { connectDB } from '@/app/lib/mongodb'
import Queue from '@/app/models/Queue'

export async function POST(request) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user || session.user.role !== 'admin') {
      return NextResponse.json({ error: 'Admin access required' }, { status: 403 })
    }

    const { serviceType } = await request.json()
    
    await connectDB()
    
    const nextQueue = await Queue.findOne({
      serviceType,
      status: 'waiting'
    }).sort({ queueNumber: 1 }).populate('userId', 'name')
    
    if (!nextQueue) {
      return NextResponse.json({ message: 'No one waiting in queue' }, { status: 200 })
    }
    
    nextQueue.status = 'serving'
    nextQueue.servedAt = new Date()
    await nextQueue.save()
    
    return NextResponse.json({ queue: nextQueue })
  } catch (error) {
    console.error('Call next error:', error)
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}