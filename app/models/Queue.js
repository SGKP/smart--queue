import mongoose from 'mongoose'

const QueueSchema = new mongoose.Schema({
  userId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    required: true 
  },
  serviceType: { 
    type: String, 
    enum: ['hospital', 'barber'], 
    required: true 
  },
  serviceName: { type: String, required: true },
  queueNumber: { type: Number, required: true },
  status: { 
    type: String, 
    enum: ['waiting', 'serving', 'completed', 'cancelled'], 
    default: 'waiting' 
  },
  estimatedWaitTime: { type: Number, default: 0 },
  joinedAt: { type: Date, default: Date.now },
  servedAt: Date,
  completedAt: Date
})

export default mongoose.models.Queue || mongoose.model('Queue', QueueSchema)