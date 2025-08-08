import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { connectDB } from '@/app/lib/mongodb'
import Queue from '@/app/models/Queue'

export async function POST(request) {
  try {
    const session = await getServerSession()
    if (!session?.user) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 })
    }

    const { serviceType, serviceName } = await request.json()
    
    await connectDB()
    
    // Check if user already has an active queue for this service type
    const existingQueue = await Queue.findOne({
      userId: session.user.id,
      serviceType,
      status: { $in: ['waiting', 'serving'] }
    })
    
    if (existingQueue) {
      return NextResponse.json({ 
        error: `You're already in ${serviceType} queue (${existingQueue.serviceName} #${existingQueue.queueNumber})` 
      }, { status: 400 })
    }
    
    // Get the next queue number for this service type
    const lastQueue = await Queue.findOne({ serviceType })
      .sort({ queueNumber: -1 })
    
    const queueNumber = lastQueue ? lastQueue.queueNumber + 1 : 1
    
    // Create new queue entry
    const newQueue = new Queue({
      userId: session.user.id,
      serviceType,
      serviceName,
      queueNumber,
      status: 'waiting',
      joinedAt: new Date()
    })
    
    await newQueue.save()
    
    return NextResponse.json({ 
      message: 'Successfully joined queue',
      queueNumber: queueNumber,
      queue: newQueue
    })
    
  } catch (error) {
    console.error('Queue join error:', error)
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}