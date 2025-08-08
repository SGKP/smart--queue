// app/api/queue/route.js (FIXED VERSION)
import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { connectDB } from '@/app/lib/mongodb'
import Queue from '@/app/models/Queue'
import User from '@/app/models/User'

export async function GET(request) {
  try {
    const session = await getServerSession()
    
    if (!session?.user) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 })
    }
    
    await connectDB()
    
    // Get user from database to get proper ID
    const user = await User.findOne({ email: session.user.email })
    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }
    
    let query = {}
    if (session.user.role === 'customer') {
      query.userId = user._id  // Use proper MongoDB ObjectId
      query.status = { $in: ['waiting', 'serving'] } // Only show active queues for customers
    }
    
    const queues = await Queue.find(query)
      .populate('userId', 'name email')
      .sort({ joinedAt: 1 })
    
    return NextResponse.json(queues)
    
  } catch (error) {
    console.error('Queue fetch error:', error)
    return NextResponse.json(
      { error: 'Internal server error: ' + error.message }, 
      { status: 500 }
    )
  }
}