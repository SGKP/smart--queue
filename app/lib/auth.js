import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { connectDB } from '@/app/lib/mongodb'
import Queue from '@/app/models/Queue'

export async function POST(request) {
  try {
    const session = await getServerSession()
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }
    
    const { serviceType, serviceName } = await request.json()
    
    await connectDB()
    
    // Check if user already in queue
    const existingQueue = await Queue.findOne({
      userId: session.user.id,
      serviceType,
      status: { $in: ['waiting', 'serving'] }
    })
    
    if (existingQueue) {
      return NextResponse.json({ error: 'Already in queue' }, { status: 400 })
    }
    
    // Get next queue number
    const lastQueue = await Queue.findOne({ serviceType }).sort({ queueNumber: -1 })
    const queueNumber = (lastQueue?.queueNumber || 0) + 1
    
    // Calculate wait time
    const waitingCount = await Queue.countDocuments({
      serviceType,
      status: 'waiting'
    })
    const estimatedWaitTime = waitingCount * 15
    
    const newQueue = await Queue.create({
      userId: session.user.id,
      serviceType,
      serviceName,
      queueNumber,
      estimatedWaitTime,
    })
    
    return NextResponse.json(newQueue, { status: 201 })
  } catch (error) {
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}