 

// FILE 2: src/app/page.js
'use client'

import React, { useState, useEffect } from 'react';
import { Clock, Users, Plus, CheckCircle, XCircle, Phone, User, Calendar, Timer, Bell } from 'lucide-react';

export default function Home() {
  const [currentPage, setCurrentPage] = useState('dashboard');
  const [queues, setQueues] = useState([
    { id: 1, name: 'General Consultation', type: 'hospital', currentNumber: 5, totalWaiting: 12, estimatedTime: 25 },
    { id: 2, name: 'Emergency', type: 'hospital', currentNumber: 2, totalWaiting: 3, estimatedTime: 45 },
    { id: 3, name: 'Premium Cut', type: 'barber', currentNumber: 8, totalWaiting: 6, estimatedTime: 15 },
    { id: 4, name: 'Regular Cut', type: 'barber', currentNumber: 15, totalWaiting: 9, estimatedTime: 12 }
  ]);
  
  const [customers, setCustomers] = useState([
    { id: 1, name: 'John Doe', phone: '+1234567890', queueId: 1, ticketNumber: 6, status: 'waiting', joinTime: '10:30 AM', estimatedTime: '11:15 AM' },
    { id: 2, name: 'Jane Smith', phone: '+1234567891', queueId: 1, ticketNumber: 7, status: 'waiting', joinTime: '10:35 AM', estimatedTime: '11:30 AM' },
    { id: 3, name: 'Mike Johnson', phone: '+1234567892', queueId: 3, ticketNumber: 9, status: 'waiting', joinTime: '10:40 AM', estimatedTime: '11:00 AM' },
    { id: 4, name: 'Sarah Wilson', phone: '+1234567893', queueId: 2, ticketNumber: 3, status: 'serving', joinTime: '10:15 AM', estimatedTime: '10:45 AM' }
  ]);

  const [newCustomer, setNewCustomer] = useState({ name: '', phone: '', queueId: '' });
  const [notifications, setNotifications] = useState([]);

  // Auto-refresh queue status
  useEffect(() => {
    const interval = setInterval(() => {
      // Simulate real-time updates
      setQueues(prev => prev.map(queue => ({
        ...queue,
        estimatedTime: Math.max(5, queue.estimatedTime + Math.floor(Math.random() * 3) - 1)
      })));
    }, 30000);

    return () => clearInterval(interval);
  }, []);

  const addCustomerToQueue = () => {
    if (!newCustomer.name || !newCustomer.phone || !newCustomer.queueId) return;
    
    const selectedQueue = queues.find(q => q.id === parseInt(newCustomer.queueId));
    const newTicketNumber = selectedQueue.currentNumber + selectedQueue.totalWaiting + 1;
    const estimatedWaitTime = selectedQueue.totalWaiting * (selectedQueue.type === 'hospital' ? 15 : 10);
    const estimatedTime = new Date(Date.now() + estimatedWaitTime * 60000).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
    
    const customer = {
      id: Date.now(),
      name: newCustomer.name,
      phone: newCustomer.phone,
      queueId: parseInt(newCustomer.queueId),
      ticketNumber: newTicketNumber,
      status: 'waiting',
      joinTime: new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}),
      estimatedTime: estimatedTime
    };

    setCustomers(prev => [...prev, customer]);
    setQueues(prev => prev.map(queue => 
      queue.id === parseInt(newCustomer.queueId) 
        ? { ...queue, totalWaiting: queue.totalWaiting + 1 }
        : queue
    ));
    
    setNewCustomer({ name: '', phone: '', queueId: '' });
    addNotification(`${customer.name} added to queue. Ticket #${newTicketNumber}`);
  };

  const nextCustomer = (queueId) => {
    const queue = queues.find(q => q.id === queueId);
    const nextCustomer = customers.find(c => c.queueId === queueId && c.ticketNumber === queue.currentNumber + 1);
    
    if (nextCustomer) {
      setCustomers(prev => prev.map(customer => 
        customer.id === nextCustomer.id 
          ? { ...customer, status: 'serving' }
          : customer.queueId === queueId && customer.status === 'serving'
          ? { ...customer, status: 'completed' }
          : customer
      ));
      
      setQueues(prev => prev.map(q => 
        q.id === queueId 
          ? { ...q, currentNumber: q.currentNumber + 1, totalWaiting: Math.max(0, q.totalWaiting - 1) }
          : q
      ));
      
      addNotification(`Now serving: ${nextCustomer.name} - Ticket #${nextCustomer.ticketNumber}`);
    }
  };

  const removeCustomer = (customerId) => {
    const customer = customers.find(c => c.id === customerId);
    if (customer) {
      setCustomers(prev => prev.filter(c => c.id !== customerId));
      setQueues(prev => prev.map(queue => 
        queue.id === customer.queueId && customer.status === 'waiting'
          ? { ...queue, totalWaiting: queue.totalWaiting - 1 }
          : queue
      ));
      addNotification(`${customer.name} removed from queue`);
    }
  };

  const addNotification = (message) => {
    const notification = { id: Date.now(), message, time: new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) };
    setNotifications(prev => [notification, ...prev.slice(0, 4)]);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'waiting': return 'text-yellow-600 bg-yellow-100';
      case 'serving': return 'text-green-600 bg-green-100';
      case 'completed': return 'text-blue-600 bg-blue-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getQueueTypeColor = (type) => {
    return type === 'hospital' ? 'bg-red-50 border-red-200' : 'bg-blue-50 border-blue-200';
  };

  const renderDashboard = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-900">Queue Dashboard</h2>
        <div className="flex items-center space-x-2 text-sm text-gray-500">
          <Clock className="w-4 h-4" />
          <span>Last updated: {new Date().toLocaleTimeString()}</span>
        </div>
      </div>
      
      {/* Queue Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {queues.map(queue => (
          <div key={queue.id} className={`p-6 rounded-lg border-2 ${getQueueTypeColor(queue.type)}`}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-gray-900">{queue.name}</h3>
              <div className={`px-2 py-1 rounded-full text-xs font-medium ${queue.type === 'hospital' ? 'bg-red-100 text-red-800' : 'bg-blue-100 text-blue-800'}`}>
                {queue.type}
              </div>
            </div>
            
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Current Serving:</span>
                <span className="font-bold text-lg">#{queue.currentNumber}</span>
              </div>
              
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Waiting:</span>
                <span className="font-semibold text-orange-600">{queue.totalWaiting}</span>
              </div>
              
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Est. Wait:</span>
                <span className="font-semibold text-blue-600">{queue.estimatedTime}m</span>
              </div>
            </div>
            
            <button 
              onClick={() => nextCustomer(queue.id)}
              className="w-full mt-4 bg-green-600 hover:bg-green-700 text-white py-2 px-4 rounded-md text-sm font-medium transition-colors"
            >
              Next Customer
            </button>
          </div>
        ))}
      </div>

      {/* Recent Notifications */}
      <div className="bg-white p-6 rounded-lg shadow-sm border">
        <div className="flex items-center mb-4">
          <Bell className="w-5 h-5 text-gray-600 mr-2" />
          <h3 className="text-lg font-semibold text-gray-900">Recent Activity</h3>
        </div>
        
        <div className="space-y-2">
          {notifications.length > 0 ? notifications.map(notification => (
            <div key={notification.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-md">
              <span className="text-sm text-gray-700">{notification.message}</span>
              <span className="text-xs text-gray-500">{notification.time}</span>
            </div>
          )) : (
            <p className="text-gray-500 text-sm">No recent activity</p>
          )}
        </div>
      </div>
    </div>
  );

  const renderAddCustomer = () => (
    <div className="max-w-md mx-auto">
      <h2 className="text-2xl font-bold text-gray-900 mb-6">Add Customer to Queue</h2>
      
      <div className="bg-white p-6 rounded-lg shadow-sm border space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Customer Name</label>
          <div className="relative">
            <User className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
            <input
              type="text"
              value={newCustomer.name}
              onChange={(e) => setNewCustomer(prev => ({ ...prev, name: e.target.value }))}
              className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Enter full name"
            />
          </div>
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Phone Number</label>
          <div className="relative">
            <Phone className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
            <input
              type="tel"
              value={newCustomer.phone}
              onChange={(e) => setNewCustomer(prev => ({ ...prev, phone: e.target.value }))}
              className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="+1 (555) 000-0000"
            />
          </div>
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Select Queue</label>
          <select
            value={newCustomer.queueId}
            onChange={(e) => setNewCustomer(prev => ({ ...prev, queueId: e.target.value }))}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">Choose a queue...</option>
            {queues.map(queue => (
              <option key={queue.id} value={queue.id}>
                {queue.name} ({queue.type}) - {queue.totalWaiting} waiting
              </option>
            ))}
          </select>
        </div>
        
        <button
          onClick={addCustomerToQueue}
          disabled={!newCustomer.name || !newCustomer.phone || !newCustomer.queueId}
          className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white py-2 px-4 rounded-md font-medium transition-colors"
        >
          Add to Queue
        </button>
      </div>
    </div>
  );

  const renderCustomers = () => (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-gray-900">Customer Management</h2>
      
      <div className="bg-white rounded-lg shadow-sm border overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">All Customers</h3>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Customer</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Queue</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Ticket #</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Join Time</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Est. Time</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {customers.filter(customer => customer.status !== 'completed').map(customer => {
                const queue = queues.find(q => q.id === customer.queueId);
                return (
                  <tr key={customer.id}>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div>
                        <div className="text-sm font-medium text-gray-900">{customer.name}</div>
                        <div className="text-sm text-gray-500">{customer.phone}</div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{queue?.name}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-gray-900">#{customer.ticketNumber}</td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(customer.status)}`}>
                        {customer.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{customer.joinTime}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{customer.estimatedTime}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <button
                        onClick={() => removeCustomer(customer.id)}
                        className="text-red-600 hover:text-red-900 transition-colors"
                      >
                        Remove
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );

  const renderAnalytics = () => {
    const totalCustomersToday = customers.length;
    const completedCustomers = customers.filter(c => c.status === 'completed').length;
    const waitingCustomers = customers.filter(c => c.status === 'waiting').length;
    const servingCustomers = customers.filter(c => c.status === 'serving').length;
    
    return (
      <div className="space-y-6">
        <h2 className="text-2xl font-bold text-gray-900">Analytics & Reports</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-white p-6 rounded-lg shadow-sm border">
            <div className="flex items-center">
              <Users className="h-8 w-8 text-blue-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Customers Today</p>
                <p className="text-2xl font-bold text-gray-900">{totalCustomersToday}</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white p-6 rounded-lg shadow-sm border">
            <div className="flex items-center">
              <CheckCircle className="h-8 w-8 text-green-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Completed</p>
                <p className="text-2xl font-bold text-gray-900">{completedCustomers}</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white p-6 rounded-lg shadow-sm border">
            <div className="flex items-center">
              <Clock className="h-8 w-8 text-yellow-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Waiting</p>
                <p className="text-2xl font-bold text-gray-900">{waitingCustomers}</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white p-6 rounded-lg shadow-sm border">
            <div className="flex items-center">
              <Timer className="h-8 w-8 text-purple-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Currently Serving</p>
                <p className="text-2xl font-bold text-gray-900">{servingCustomers}</p>
              </div>
            </div>
          </div>
        </div>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white p-6 rounded-lg shadow-sm border">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Queue Performance</h3>
            <div className="space-y-4">
              {queues.map(queue => (
                <div key={queue.id} className="flex items-center justify-between">
                  <span className="text-sm font-medium text-gray-700">{queue.name}</span>
                  <div className="flex items-center space-x-4">
                    <span className="text-sm text-gray-600">Avg. Wait: {queue.estimatedTime}m</span>
                    <div className="w-24 bg-gray-200 rounded-full h-2">
                      <div 
                        className="bg-blue-600 h-2 rounded-full" 
                        style={{width: `${Math.min(100, (queue.totalWaiting / 15) * 100)}%`}}
                      ></div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
          
          <div className="bg-white p-6 rounded-lg shadow-sm border">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Completions</h3>
            <div className="space-y-3">
              {customers.filter(c => c.status === 'completed').slice(0, 5).map(customer => {
                const queue = queues.find(q => q.id === customer.queueId);
                return (
                  <div key={customer.id} className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-900">{customer.name}</p>
                      <p className="text-xs text-gray-500">{queue?.name}</p>
                    </div>
                    <span className="text-sm text-gray-600">#{customer.ticketNumber}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center">
              <Users className="h-8 w-8 text-blue-600 mr-3" />
              <h1 className="text-2xl font-bold text-gray-900">Smart Queue</h1>
            </div>
            
            <nav className="flex space-x-8">
              {[
                { id: 'dashboard', label: 'Dashboard', icon: Users },
                { id: 'add-customer', label: 'Add Customer', icon: Plus },
                { id: 'customers', label: 'Customers', icon: User },
                { id: 'analytics', label: 'Analytics', icon: Calendar }
              ].map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  onClick={() => setCurrentPage(id)}
                  className={`flex items-center px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                    currentPage === id 
                      ? 'bg-blue-100 text-blue-700' 
                      : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  <Icon className="w-4 h-4 mr-2" />
                  {label}
                </button>
              ))}
            </nav>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {currentPage === 'dashboard' && renderDashboard()}
        {currentPage === 'add-customer' && renderAddCustomer()}
        {currentPage === 'customers' && renderCustomers()}
        {currentPage === 'analytics' && renderAnalytics()}
      </main>
    </div>
  );
}

// FILE 3: src/app/globals.css (Keep the existing Tailwind imports, just add this to the top)
 