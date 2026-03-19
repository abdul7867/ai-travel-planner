import app from './app'
import { env } from './shared/config/env'
import { connectDatabase } from './shared/config/database'
import { connectRedis, disconnectRedis } from './shared/config/redis'

// WHY: Async function to start server
const startServer = async () => {
  try {
    // Step 1: Connect to MongoDB
    await connectDatabase()
    
    // Step 2: Connect to Redis (optional in development)
    // WHY: In dev, uses MemoryStore. In production, uses Redis
    await connectRedis()
    
    // Step 3: Start Express server
    app.listen(env.PORT, () => {
      console.log('🚀 Server started successfully')
      console.log(`📡 Listening on port ${env.PORT}`)
      console.log(`🌍 Environment: ${env.NODE_ENV}`)
      console.log(`🔗 API: http://localhost:${env.PORT}/api`)
      console.log(`❤️  Health: http://localhost:${env.PORT}/health`)
    })
    
  } catch (error) {
    console.error('❌ Failed to start server:', error)
    process.exit(1)
    // WHY: Exit if server can't start (fail fast)
  }
}

// WHY: Graceful shutdown on SIGINT (Ctrl+C)
process.on('SIGINT', async () => {
  console.log('\n👋 Shutting down gracefully...')
  await disconnectRedis()
  process.exit(0)
})

// WHY: Start the server
startServer()
