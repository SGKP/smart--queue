'use client'
import { useSession, signOut } from 'next-auth/react'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'

export default function AdminDashboard() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [allQueues, setAllQueues] = useState([])
  const [users, setUsers] = useState([])
  const [stats, setStats] = useState({})
  const [filter, setFilter] = useState('all')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // Redirect if not admin
  useEffect(() => {
    if (status === 'loading') return
    if (!session?.user) {
      router.push('/auth/signin')
      return
    }
    if (session.user.role !== 'admin') {
      router.push('/customer/dashboard')
      return
    }
  }, [session, status, router])

  const fetchAllQueues = async () => {
    try {
      setError('')
      const res = await fetch('/api/admin/queues')
      
      if (!res.ok) {
        throw new Error(`HTTP error! status: ${res.status}`)
      }
      
      const data = await res.json()
      
      // Ensure data is an array
      const queuesArray = Array.isArray(data) ? data : []
      setAllQueues(queuesArray)
      
      // Calculate stats
      const today = new Date().toDateString()
      const todayQueues = queuesArray.filter(q => new Date(q.joinedAt).toDateString() === today)
      
      setStats({
        total: queuesArray.length,
        today: todayQueues.length,
        waiting: queuesArray.filter(q => q.status === 'waiting').length,
        serving: queuesArray.filter(q => q.status === 'serving').length,
        completed: queuesArray.filter(q => q.status === 'completed').length,
        hospital: queuesArray.filter(q => q.serviceType === 'hospital').length,
        barber: queuesArray.filter(q => q.serviceType === 'barber').length
      })
    } catch (error) {
      console.error('Error fetching queues:', error)
      setError('Failed to load queues. Please refresh the page.')
      setAllQueues([]) // Set empty array as fallback
    } finally {
      setLoading(false)
    }
  }

  const fetchUsers = async () => {
    try {
      const res = await fetch('/api/admin/users')
      if (res.ok) {
        const data = await res.json()
        setUsers(Array.isArray(data) ? data : [])
      }
    } catch (error) {
      console.error('Error fetching users:', error)
      setUsers([])
    }
  }

  const updateQueueStatus = async (queueId, newStatus) => {
    try {
      const res = await fetch('/api/queue/update', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ queueId, status: newStatus })
      })
      
      if (res.ok) {
        fetchAllQueues()
        alert(`✅ Queue status updated to ${newStatus}`)
      } else {
        const data = await res.json()
        alert(`❌ ${data.error || 'Error updating queue'}`)
      }
    } catch (error) {
      alert('❌ Network error updating queue')
    }
  }

  const callNext = async (serviceType) => {
    try {
      const res = await fetch('/api/admin/call-next', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ serviceType })
      })
      
      if (res.ok) {
        const data = await res.json()
        if (data.queue) {
          alert(`✅ Called: ${data.queue.serviceName} - Queue #${data.queue.queueNumber}`)
        } else {
          alert(`ℹ️ ${data.message}`)
        }
        fetchAllQueues()
      } else {
        const data = await res.json()
        alert(`❌ ${data.error || 'Error calling next'}`)
      }
    } catch (error) {
      alert('❌ Network error calling next')
    }
  }

  useEffect(() => {
    if (session?.user?.role === 'admin') {
      fetchAllQueues()
      fetchUsers()
      
      // Auto refresh every 15 seconds
      const interval = setInterval(fetchAllQueues, 15000)
      return () => clearInterval(interval)
    }
  }, [session])

  // Show loading while checking session
  if (status === 'loading' || loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading admin dashboard...</p>
        </div>
      </div>
    )
  }

  // Don't render if not admin
  if (!session?.user || session.user.role !== 'admin') {
    return null
  }

  const filteredQueues = filter === 'all' ? allQueues : 
    filter === 'active' ? allQueues.filter(q => ['waiting', 'serving'].includes(q.status)) :
    allQueues.filter(q => q.status === filter)

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-6">
        {/* Header */}
        <div className="bg-gradient-to-r from-indigo-600 to-purple-600 rounded-xl p-6 mb-8 text-white">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold">👨‍💼 Admin Dashboard</h1>
              <p className="text-white/80">Manage queues and monitor activity</p>
            </div>
            <div className="flex items-center space-x-4">
              <span className="bg-white/20 px-4 py-2 rounded-lg">Admin: {session?.user?.name}</span>
              <a
                href="/customer/dashboard"
                className="bg-blue-500 hover:bg-blue-600 px-4 py-2 rounded-lg transition-colors"
              >
                Customer View
              </a>
              <button
                onClick={() => signOut()}
                className="bg-red-500 hover:bg-red-600 px-4 py-2 rounded-lg transition-colors"
              >
                Sign Out
              </button>
            </div>
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
            {error}
          </div>
        )}

        {/* Stats Dashboard */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-white p-6 rounded-xl shadow-lg">
            <div className="text-3xl font-bold text-blue-600">{stats.waiting || 0}</div>
            <div className="text-gray-600">⏳ Waiting</div>
          </div>
          <div className="bg-white p-6 rounded-xl shadow-lg">
            <div className="text-3xl font-bold text-green-600">{stats.serving || 0}</div>
            <div className="text-gray-600">🔄 Serving</div>
          </div>
          <div className="bg-white p-6 rounded-xl shadow-lg">
            <div className="text-3xl font-bold text-purple-600">{stats.completed || 0}</div>
            <div className="text-gray-600">✅ Completed</div>
          </div>
          <div className="bg-white p-6 rounded-xl shadow-lg">
            <div className="text-3xl font-bold text-orange-600">{stats.today || 0}</div>
            <div className="text-gray-600">📅 Today</div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="grid md:grid-cols-2 gap-6 mb-8">
          <div className="bg-white p-6 rounded-xl shadow-lg">
            <h2 className="text-xl font-bold mb-4">🏥 Hospital Queue Control</h2>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span>Waiting: {allQueues.filter(q => q.serviceType === 'hospital' && q.status === 'waiting').length}</span>
                <button
                  onClick={() => callNext('hospital')}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg"
                >
                  Call Next
                </button>
              </div>
            </div>
          </div>
          
          <div className="bg-white p-6 rounded-xl shadow-lg">
            <h2 className="text-xl font-bold mb-4">💇 Barber Queue Control</h2>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span>Waiting: {allQueues.filter(q => q.serviceType === 'barber' && q.status === 'waiting').length}</span>
                <button
                  onClick={() => callNext('barber')}
                  className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg"
                >
                  Call Next
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Queue Management */}
        <div className="bg-white rounded-xl shadow-lg p-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-bold">📋 Queue Management</h2>
            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="border border-gray-300 rounded-lg px-4 py-2"
            >
              <option value="all">All Queues</option>
              <option value="active">Active Only</option>
              <option value="waiting">Waiting</option>
              <option value="serving">Serving</option>
              <option value="completed">Completed</option>
            </select>
          </div>
          
          {filteredQueues.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-gray-500">No queues found</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-gray-100">
                    <th className="p-3 text-left">Queue #</th>
                    <th className="p-3 text-left">Service</th>
                    <th className="p-3 text-left">Customer</th>
                    <th className="p-3 text-left">Status</th>
                    <th className="p-3 text-left">Joined</th>
                    <th className="p-3 text-left">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredQueues.map((queue) => (
                    <tr key={queue._id} className="border-b hover:bg-gray-50">
                      <td className="p-3 font-mono text-lg">#{queue.queueNumber}</td>
                      <td className="p-3">
                        <div>
                          <div className="font-medium">{queue.serviceName}</div>
                          <div className="text-sm text-gray-500 capitalize">{queue.serviceType}</div>
                        </div>
                      </td>
                      <td className="p-3">{queue.userId?.name || 'Unknown'}</td>
                      <td className="p-3">
                        <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                          queue.status === 'waiting' ? 'bg-yellow-100 text-yellow-800' :
                          queue.status === 'serving' ? 'bg-blue-100 text-blue-800' :
                          queue.status === 'completed' ? 'bg-green-100 text-green-800' :
                          'bg-red-100 text-red-800'
                        }`}>
                          {queue.status === 'waiting' ? '⏳ Waiting' :
                           queue.status === 'serving' ? '🔄 Serving' :
                           queue.status === 'completed' ? '✅ Completed' :
                           '❌ Cancelled'}
                        </span>
                      </td>
                      <td className="p-3 text-sm text-gray-500">
                        {new Date(queue.joinedAt).toLocaleTimeString()}
                      </td>
                      <td className="p-3">
                        <div className="flex space-x-2">
                          {queue.status === 'waiting' && (
                            <button
                              onClick={() => updateQueueStatus(queue._id, 'serving')}
                              className="bg-blue-600 text-white px-3 py-1 rounded text-sm hover:bg-blue-700"
                            >
                              Start
                            </button>
                          )}
                          {queue.status === 'serving' && (
                            <button
                              onClick={() => updateQueueStatus(queue._id, 'completed')}
                              className="bg-green-600 text-white px-3 py-1 rounded text-sm hover:bg-green-700"
                            >
                              Complete
                            </button>
                          )}
                          {['waiting', 'serving'].includes(queue.status) && (
                            <button
                              onClick={() => updateQueueStatus(queue._id, 'cancelled')}
                              className="bg-red-600 text-white px-3 py-1 rounded text-sm hover:bg-red-700"
                            >
                              Cancel
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}