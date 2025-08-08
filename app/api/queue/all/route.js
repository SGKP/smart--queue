import { NextResponse } from 'next/server'
import { connectDB } from '@/app/lib/mongodb'
import Queue from '@/app/models/Queue'

export async function GET() {
  try {
    await connectDB()
    
    const queues = await Queue.find({ status: { $in: ['waiting', 'serving'] } })
      .populate('userId', 'name')
      .sort({ joinedAt: 1 })
    
    return NextResponse.json(queues)
  } catch (error) {
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}