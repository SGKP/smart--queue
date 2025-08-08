import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '../../auth/[...nextauth]/route'
import { connectDB } from '@/app/lib/mongodb'
import User from '@/app/models/User'

export async function GET() {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user || session.user.role !== 'admin') {
      return NextResponse.json({ error: 'Admin access required' }, { status: 403 })
    }

    await connectDB()
    
    const users = await User.find({})
      .select('-password')
      .sort({ createdAt: -1 })
    
    return NextResponse.json(users || [])
  } catch (error) {
    console.error('Users fetch error:', error)
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}