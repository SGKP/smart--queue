
 
'use client'
import { useSession, signOut } from 'next-auth/react'
import { useState, useEffect } from 'react'

export default function CustomerDashboard() {
  const { data: session } = useSession()
  const [queues, setQueues] = useState([])
  const [allQueues, setAllQueues] = useState([])
  const [currentlyServing, setCurrentlyServing] = useState({})
  const [loading, setLoading] = useState(false)
  
  const services = [
    { name: 'General Checkup', type: 'hospital', duration: '30 min', icon: '🏥' },
    { name: 'Dental Care', type: 'hospital', duration: '45 min', icon: '🦷' },
    { name: 'X-Ray', type: 'hospital', duration: '15 min', icon: '📸' },
    { name: 'Blood Test', type: 'hospital', duration: '10 min', icon: '🩸' },
    { name: 'Hair Cut', type: 'barber', duration: '20 min', icon: '✂️' },
    { name: 'Beard Trim', type: 'barber', duration: '15 min', icon: '🧔' },
    { name: 'Hair Wash', type: 'barber', duration: '25 min', icon: '🧴' },
    { name: 'Full Service', type: 'barber', duration: '60 min', icon: '💅' }
  ]

  const joinQueue = async (service) => {
    if (loading) return
    setLoading(true)
    
    try {
      const res = await fetch('/api/queue/join', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          serviceType: service.type,
          serviceName: service.name
        })
      })
      
      const data = await res.json()
      
      if (res.ok) {
        alert(`✅ Joined ${service.name} queue! Your number is ${data.queueNumber}`)
        fetchQueues()
        fetchAllQueues()
      } else {
        alert(`❌ ${data.error}`)
      }
    } catch (error) {
      alert('❌ Network error')
    }
    
    setLoading(false)
  }

  const leaveQueue = async (queueId) => {
    try {
      const res = await fetch('/api/queue/leave', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ queueId })
      })
      
      if (res.ok) {
        alert('✅ Left queue successfully')
        fetchQueues()
        fetchAllQueues()
      }
    } catch (error) {
      alert('❌ Error leaving queue')
    }
  }

  const fetchQueues = async () => {
    try {
      const res = await fetch('/api/queue')
      const data = await res.json()
      setQueues(data)
    } catch (error) {
      console.error('Error fetching queues:', error)
    }
  }

  const fetchAllQueues = async () => {
    try {
      const res = await fetch('/api/queue/all')
      const data = await res.json()
      setAllQueues(data)
      
      // Get currently serving for each service type
      const serving = {}
      data.forEach(queue => {
        if (queue.status === 'serving') {
          serving[queue.serviceType] = queue
        }
      })
      setCurrentlyServing(serving)
    } catch (error) {
      console.error('Error fetching all queues:', error)
    }
  }

  useEffect(() => {
    fetchQueues()
    fetchAllQueues()
    
    // Auto refresh every 10 seconds for real-time updates
    const interval = setInterval(() => {
      fetchQueues()
      fetchAllQueues()
    }, 10000)
    
    return () => clearInterval(interval)
  }, [])

  const getQueuePosition = (serviceType, queueNumber) => {
    const waitingQueues = allQueues.filter(q => 
      q.serviceType === serviceType && 
      q.status === 'waiting' && 
      q.queueNumber < queueNumber
    )
    return waitingQueues.length
  }

  const getServiceQueueCount = (serviceType) => {
    return allQueues.filter(q => 
      q.serviceType === serviceType && 
      q.status === 'waiting'
    ).length
  }

  return (
    <div className="min-h-screen" style={{background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'}}>
      <div className="container mx-auto px-4 py-6">
        {/* Header */}
        <div className="flex justify-between items-center mb-8 bg-white/10 backdrop-blur-md rounded-xl p-6 text-white">
          <div>
            <h1 className="text-3xl font-bold">🎯 Smart Queue</h1>
            <p className="text-white/80">Welcome back, {session?.user?.name}</p>
          </div>
          <div className="flex items-center space-x-4">
            <div className="bg-white/20 px-4 py-2 rounded-lg">
              <span className="text-sm">👤 Customer</span>
            </div>
            {session?.user?.role === 'admin' && (
              <a 
                href="/admin/dashboard"
                className="bg-yellow-500 hover:bg-yellow-600 px-4 py-2 rounded-lg transition-colors"
              >
                Admin Panel
              </a>
            )}
            <button
              onClick={() => signOut()}
              className="bg-red-500 hover:bg-red-600 px-4 py-2 rounded-lg transition-colors"
            >
              Sign Out
            </button>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Available Services */}
          <div className="lg:col-span-2">
            <div className="bg-white/95 backdrop-blur-sm rounded-xl p-6 shadow-xl">
              
              {/* Hospital Services */}
              <div className="mb-8">
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-2xl font-bold text-gray-800">🏥 Hospital Services</h2>
                  <div className="bg-blue-100 px-4 py-2 rounded-lg">
                    <span className="text-blue-800 font-medium">
                      {getServiceQueueCount('hospital')} in queue
                    </span>
                  </div>
                </div>
                
                {/* Currently Serving */}
                {currentlyServing.hospital && (
                  <div className="bg-green-100 border border-green-300 rounded-lg p-4 mb-4">
                    <div className="flex items-center gap-3">
                      <div className="animate-pulse">
                        <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                      </div>
                      <div>
                        <p className="font-semibold text-green-800">Currently Serving</p>
                        <p className="text-green-700">
                          {currentlyServing.hospital.serviceName} - Queue #{currentlyServing.hospital.queueNumber}
                        </p>
                      </div>
                    </div>
                  </div>
                )}
                
                <div className="grid md:grid-cols-2 gap-4">
                  {services.filter(s => s.type === 'hospital').map((service, index) => (
                    <div key={index} className="border-2 border-gray-200 rounded-xl p-4 hover:border-blue-400 transition-all hover:shadow-lg">
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="flex items-center gap-3">
                            <span className="text-2xl">{service.icon}</span>
                            <div>
                              <h3 className="font-semibold text-gray-800">{service.name}</h3>
                              <p className="text-sm text-gray-500">Duration: {service.duration}</p>
                            </div>
                          </div>
                        </div>
                        <button
                          onClick={() => joinQueue(service)}
                          disabled={loading}
                          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-colors disabled:opacity-50"
                        >
                          {loading ? '⏳' : 'Join Queue'}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Barber Services */}
              <div>
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-2xl font-bold text-gray-800">💇 Barber Services</h2>
                  <div className="bg-purple-100 px-4 py-2 rounded-lg">
                    <span className="text-purple-800 font-medium">
                      {getServiceQueueCount('barber')} in queue
                    </span>
                  </div>
                </div>
                
                {/* Currently Serving */}
                {currentlyServing.barber && (
                  <div className="bg-green-100 border border-green-300 rounded-lg p-4 mb-4">
                    <div className="flex items-center gap-3">
                      <div className="animate-pulse">
                        <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                      </div>
                      <div>
                        <p className="font-semibold text-green-800">Currently Serving</p>
                        <p className="text-green-700">
                          {currentlyServing.barber.serviceName} - Queue #{currentlyServing.barber.queueNumber}
                        </p>
                      </div>
                    </div>
                  </div>
                )}
                
                <div className="grid md:grid-cols-2 gap-4">
                  {services.filter(s => s.type === 'barber').map((service, index) => (
                    <div key={index} className="border-2 border-gray-200 rounded-xl p-4 hover:border-purple-400 transition-all hover:shadow-lg">
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="flex items-center gap-3">
                            <span className="text-2xl">{service.icon}</span>
                            <div>
                              <h3 className="font-semibold text-gray-800">{service.name}</h3>
                              <p className="text-sm text-gray-500">Duration: {service.duration}</p>
                            </div>
                          </div>
                        </div>
                        <button
                          onClick={() => joinQueue(service)}
                          disabled={loading}
                          className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg transition-colors disabled:opacity-50"
                        >
                          {loading ? '⏳' : 'Join Queue'}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* My Queues & Live Status */}
          <div className="space-y-6">
            {/* My Active Queues */}
            <div className="bg-white/95 backdrop-blur-sm rounded-xl p-6 shadow-xl">
              <h2 className="text-xl font-bold mb-4 text-gray-800">📋 My Queues</h2>
              {queues.length === 0 ? (
                <div className="text-center py-8">
                  <p className="text-gray-500">No active queues</p>
                  <p className="text-sm text-gray-400">Join a service to get started!</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {queues.map((queue) => {
                    const position = getQueuePosition(queue.serviceType, queue.queueNumber)
                    return (
                      <div key={queue._id} className={`p-4 rounded-xl border-2 ${
                        queue.status === 'serving' ? 'border-green-400 bg-green-50' :
                        queue.status === 'waiting' ? 'border-yellow-400 bg-yellow-50' :
                        'border-gray-300 bg-gray-50'
                      }`}>
                        <div className="flex justify-between items-start">
                          <div>
                            <h3 className="font-semibold">{queue.serviceName}</h3>
                            <p className="text-sm text-gray-600">Queue #{queue.queueNumber}</p>
                            <p className="text-sm font-medium">
                              {queue.status === 'serving' ? '🟢 Being Served Now!' :
                               queue.status === 'waiting' ? 
                                 (position === 0 ? '🟡 You\'re Next!' : `🟡 ${position} people ahead`) :
                               queue.status === 'completed' ? '✅ Completed' :
                               '❌ Cancelled'}
                            </p>
                            {queue.status === 'waiting' && (
                              <p className="text-sm text-gray-500">
                                Est. wait: {position === 0 ? 'Ready soon!' : `${position * 15} mins`}
                              </p>
                            )}
                          </div>
                          {queue.status === 'waiting' && (
                            <button
                              onClick={() => leaveQueue(queue._id)}
                              className="bg-red-500 hover:bg-red-600 text-white text-sm px-3 py-1 rounded-lg"
                            >
                              Leave
                            </button>
                          )}
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>

            {/* Live Queue Status */}
            <div className="bg-white/95 backdrop-blur-sm rounded-xl p-6 shadow-xl">
              <h2 className="text-xl font-bold mb-4 text-gray-800">📊 Live Status</h2>
              <div className="space-y-4">
                <div className="border border-blue-200 rounded-lg p-4">
                  <div className="flex justify-between items-center mb-2">
                    <span className="font-medium">🏥 Hospital Queue</span>
                    <span className="bg-blue-600 text-white px-2 py-1 rounded text-sm">
                      {getServiceQueueCount('hospital')} waiting
                    </span>
                  </div>
                  {currentlyServing.hospital ? (
                    <p className="text-sm text-green-600">
                      ▶️ Serving: {currentlyServing.hospital.serviceName} #{currentlyServing.hospital.queueNumber}
                    </p>
                  ) : (
                    <p className="text-sm text-gray-500">⏸️ No one being served</p>
                  )}
                </div>
                
                <div className="border border-purple-200 rounded-lg p-4">
                  <div className="flex justify-between items-center mb-2">
                    <span className="font-medium">💇 Barber Queue</span>
                    <span className="bg-purple-600 text-white px-2 py-1 rounded text-sm">
                      {getServiceQueueCount('barber')} waiting
                    </span>
                  </div>
                  {currentlyServing.barber ? (
                    <p className="text-sm text-green-600">
                      ▶️ Serving: {currentlyServing.barber.serviceName} #{currentlyServing.barber.queueNumber}
                    </p>
                  ) : (
                    <p className="text-sm text-gray-500">⏸️ No one being served</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}