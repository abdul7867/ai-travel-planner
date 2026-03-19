import mongoose from 'mongoose'
import { env } from './env'

export const connectDatabase = async (): Promise<void> => {
  try {
    await mongoose.connect(env.MONGODB_URI)
    
    console.log('✅ MongoDB connected successfully')
    console.log(`📍 Database: ${mongoose.connection.name}`)
    
    // WHY: Log connection state for debugging
    mongoose.connection.on('connected', () => {
      console.log('📡 Mongoose connected to MongoDB')
    })
    
    mongoose.connection.on('error', (err) => {
      console.error('❌ Mongoose connection error:', err)
    })
    
    mongoose.connection.on('disconnected', () => {
      console.log('📴 Mongoose disconnected from MongoDB')
    })
    
  } catch (error) {
    console.error('❌ MongoDB connection failed:', error)
    // WHY: Exit process if database connection fails
    // WHY: Better to crash than run without database
    process.exit(1)
  }
}

// WHY: Graceful shutdown - close database before app exits
process.on('SIGINT', async () => {
  await mongoose.connection.close()
  console.log('📴 MongoDB connection closed through app termination')
  process.exit(0)
})
