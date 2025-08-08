// app/api/setup/admin/route.js
import { NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { connectDB } from '@/app/lib/mongodb'
import User from '@/app/models/User'

export async function GET() {
  try {
    await connectDB()
    
    // Check if admin already exists
    const adminExists = await User.findOne({ email: 'admin@admin.com' })
    
    if (adminExists) {
      return NextResponse.json({ 
        message: 'Admin user already exists',
        email: 'admin@admin.com',
        note: 'You can login with this email'
      })
    }
    
    // Create admin user
    const hashedPassword = await bcrypt.hash('admin123', 12)
    
    const admin = new User({
      name: 'Admin User',
      email: 'admin@admin.com',
      password: hashedPassword,
      role: 'admin'
    })
    
    await admin.save()
    
    return NextResponse.json({ 
      success: true,
      message: 'Admin user created successfully!',
      credentials: {
        email: 'admin@admin.com',
        password: 'admin123'
      },
      note: 'Save these credentials and delete this API route for security!'
    })
    
  } catch (error) {
    console.error('Admin creation error:', error)
    return NextResponse.json({ 
      success: false,
      error: 'Error creating admin user',
      details: error.message 
    }, { status: 500 })
  }
}

export async function POST() {
  // Same functionality for POST requests
  return GET()
}