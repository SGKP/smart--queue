'use client'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { useEffect } from 'react'
import Link from 'next/link'

export default function Home() {
  const { data: session, status } = useSession()
  const router = useRouter()

  useEffect(() => {
    if (session?.user) {
      if (session.user.role === 'admin') {
        router.push('/admin/dashboard')
      } else {
        router.push('/customer/dashboard')
      }
    }
  }, [session, router])

  if (status === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-xl">Loading...</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="container mx-auto px-4 py-16 text-center">
        <h1 className="text-5xl font-bold text-gray-800 mb-6">
          Smart Queue System
        </h1>
        <p className="text-xl text-gray-600 mb-12">
          Hospital & Barber Shop Queue Management
        </p>
        
        <div className="space-x-4">
          <Link 
            href="/auth/signin"
            className="bg-blue-600 text-white px-8 py-3 rounded-lg text-lg hover:bg-blue-700 transition-colors inline-block"
          >
            Sign In
          </Link>
          <Link 
            href="/auth/signup"
            className="bg-white text-blue-600 px-8 py-3 rounded-lg text-lg border-2 border-blue-600 hover:bg-blue-50 transition-colors inline-block"
          >
            Sign Up
          </Link>
        </div>
      </div>
    </div>
  )
}