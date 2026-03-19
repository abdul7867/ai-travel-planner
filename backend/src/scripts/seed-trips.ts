// Database Seed Script — Hybrid Strategy (Phase 1: Pre-Launch Seeding)
// WHY: Populates the database with trips for popular destinations
// WHY: So the "Discover" page isn't empty when real users arrive
// WHY: Uses HuggingFace (FREE) for both text generation and embeddings
//
// USAGE: npx ts-node -r tsconfig-paths/register src/scripts/seed-trips.ts
// OPTIONS:
//   --count=10    Number of destinations to seed (default: all 50)
//   --dry-run     Preview what would be seeded without actually doing it

import mongoose from 'mongoose'
import { env } from '../shared/config/env'
import { connectDatabase } from '../shared/config/database'
import { Trip } from '../features/trips/Trip.model'
import User from '../features/auth/User.model'
import { generateItinerary, generateSummary } from '../shared/services/itinerary.service'
import { generateEmbedding } from '../shared/services/embedding/embedding.service'
import logger from '../shared/utils/logger'

// ==========================================
// TOP 50 POPULAR DESTINATIONS
// ==========================================
// WHY: These are the most-searched travel destinations globally
// WHY: Seeding these ensures the Discover page has great content on Day 1

interface SeedDestination {
  destination: string
  days: number
  tags: string[] // WHY: Helps with search and categorization later
}

const SEED_DESTINATIONS: SeedDestination[] = [
  // Europe
  { destination: 'Paris, France', days: 5, tags: ['romantic', 'art', 'culture', 'europe'] },
  { destination: 'Rome, Italy', days: 4, tags: ['history', 'food', 'culture', 'europe'] },
  { destination: 'Barcelona, Spain', days: 4, tags: ['beach', 'architecture', 'nightlife', 'europe'] },
  { destination: 'London, England', days: 5, tags: ['history', 'culture', 'shopping', 'europe'] },
  { destination: 'Amsterdam, Netherlands', days: 3, tags: ['culture', 'canals', 'art', 'europe'] },
  { destination: 'Santorini, Greece', days: 4, tags: ['romantic', 'beach', 'island', 'europe'] },
  { destination: 'Prague, Czech Republic', days: 3, tags: ['history', 'budget', 'culture', 'europe'] },
  { destination: 'Istanbul, Turkey', days: 4, tags: ['culture', 'history', 'food', 'europe'] },
  { destination: 'Reykjavik, Iceland', days: 5, tags: ['nature', 'adventure', 'northern-lights', 'europe'] },
  { destination: 'Swiss Alps, Switzerland', days: 5, tags: ['nature', 'hiking', 'luxury', 'europe'] },

  // Asia
  { destination: 'Tokyo, Japan', days: 5, tags: ['culture', 'food', 'technology', 'asia'] },
  { destination: 'Bali, Indonesia', days: 7, tags: ['beach', 'spiritual', 'nature', 'asia'] },
  { destination: 'Bangkok, Thailand', days: 4, tags: ['food', 'temples', 'budget', 'asia'] },
  { destination: 'Kyoto, Japan', days: 3, tags: ['temples', 'culture', 'traditional', 'asia'] },
  { destination: 'Seoul, South Korea', days: 4, tags: ['food', 'technology', 'culture', 'asia'] },
  { destination: 'Singapore', days: 3, tags: ['food', 'modern', 'shopping', 'asia'] },
  { destination: 'Hanoi, Vietnam', days: 4, tags: ['food', 'history', 'budget', 'asia'] },
  { destination: 'Jaipur, India', days: 4, tags: ['history', 'culture', 'colorful', 'asia'] },
  { destination: 'Maldives', days: 5, tags: ['beach', 'luxury', 'romantic', 'asia'] },
  { destination: 'Chiang Mai, Thailand', days: 4, tags: ['temples', 'nature', 'budget', 'asia'] },

  // Americas
  { destination: 'New York City, USA', days: 5, tags: ['culture', 'food', 'shopping', 'america'] },
  { destination: 'Machu Picchu, Peru', days: 4, tags: ['history', 'adventure', 'hiking', 'america'] },
  { destination: 'Rio de Janeiro, Brazil', days: 5, tags: ['beach', 'culture', 'carnival', 'america'] },
  { destination: 'Mexico City, Mexico', days: 4, tags: ['food', 'history', 'culture', 'america'] },
  { destination: 'Buenos Aires, Argentina', days: 4, tags: ['culture', 'food', 'tango', 'america'] },
  { destination: 'San Francisco, USA', days: 3, tags: ['technology', 'food', 'nature', 'america'] },
  { destination: 'Havana, Cuba', days: 4, tags: ['culture', 'history', 'music', 'america'] },
  { destination: 'Cartagena, Colombia', days: 3, tags: ['beach', 'history', 'colorful', 'america'] },
  { destination: 'Banff, Canada', days: 4, tags: ['nature', 'hiking', 'mountains', 'america'] },
  { destination: 'Patagonia, Argentina', days: 7, tags: ['nature', 'adventure', 'hiking', 'america'] },

  // Africa & Middle East
  { destination: 'Marrakech, Morocco', days: 4, tags: ['culture', 'food', 'shopping', 'africa'] },
  { destination: 'Cape Town, South Africa', days: 5, tags: ['nature', 'wine', 'beach', 'africa'] },
  { destination: 'Dubai, UAE', days: 4, tags: ['luxury', 'shopping', 'modern', 'middle-east'] },
  { destination: 'Cairo, Egypt', days: 4, tags: ['history', 'pyramids', 'culture', 'africa'] },
  { destination: 'Serengeti, Tanzania', days: 5, tags: ['safari', 'nature', 'wildlife', 'africa'] },

  // Oceania
  { destination: 'Sydney, Australia', days: 4, tags: ['beach', 'culture', 'nature', 'oceania'] },
  { destination: 'Queenstown, New Zealand', days: 4, tags: ['adventure', 'nature', 'extreme-sports', 'oceania'] },
  { destination: 'Great Barrier Reef, Australia', days: 3, tags: ['diving', 'nature', 'beach', 'oceania'] },

  // Special Interest
  { destination: 'Northern Lights in Norway', days: 5, tags: ['nature', 'winter', 'northern-lights', 'adventure'] },
  { destination: 'Amalfi Coast, Italy', days: 4, tags: ['romantic', 'beach', 'food', 'europe'] },
  { destination: 'Petra, Jordan', days: 3, tags: ['history', 'adventure', 'ancient', 'middle-east'] },
  { destination: 'Galapagos Islands, Ecuador', days: 5, tags: ['nature', 'wildlife', 'unique', 'america'] },
  { destination: 'Lisbon, Portugal', days: 3, tags: ['food', 'culture', 'budget', 'europe'] },
  { destination: 'Dubrovnik, Croatia', days: 3, tags: ['history', 'beach', 'culture', 'europe'] },
  { destination: 'Cusco, Peru', days: 4, tags: ['history', 'culture', 'altitude', 'america'] },
  { destination: 'Zanzibar, Tanzania', days: 4, tags: ['beach', 'culture', 'spices', 'africa'] },
  { destination: 'Provence, France', days: 5, tags: ['wine', 'nature', 'lavender', 'europe'] },
  { destination: 'Cinque Terre, Italy', days: 3, tags: ['hiking', 'colorful', 'beach', 'europe'] },
  { destination: 'Kruger National Park, South Africa', days: 4, tags: ['safari', 'nature', 'wildlife', 'africa'] },
  { destination: 'Siem Reap, Cambodia', days: 3, tags: ['temples', 'history', 'budget', 'asia'] },
]

// ==========================================
// SEED SCRIPT LOGIC
// ==========================================

// WHY: We need a "system" user to own seeded trips
// WHY: These trips appear as public/discoverable trips, not tied to a real user
const SYSTEM_USER_EMAIL = 'system@ai-travel-planner.com'
const SYSTEM_USER_NAME = 'Travel AI'

/**
 * Get or create the system user for seeded trips
 */
async function getOrCreateSystemUser(): Promise<string> {
  let user = await User.findOne({ email: SYSTEM_USER_EMAIL })

  if (!user) {
    user = await User.create({
      name: SYSTEM_USER_NAME,
      email: SYSTEM_USER_EMAIL,
      password: `system-${Date.now()}-${Math.random()}`, // WHY: Random password, never used for login
    })
    logger.info(`👤 Created system user: ${SYSTEM_USER_EMAIL}`)
  }

  return user._id.toString()
}

/**
 * Check if a destination has already been seeded
 */
async function isAlreadySeeded(destination: string, systemUserId: string): Promise<boolean> {
  const existing = await Trip.findOne({
    destination,
    userId: systemUserId,
    status: { $in: ['active', 'completed'] },
  })
  return !!existing
}

/**
 * Seed a single destination into the database
 */
async function seedDestination(
  dest: SeedDestination,
  systemUserId: string,
  index: number,
  total: number
): Promise<boolean> {
  const label = `[${index + 1}/${total}]`

  // Skip if already seeded
  if (await isAlreadySeeded(dest.destination, systemUserId)) {
    logger.info(`${label} ⏭️  Skipping ${dest.destination} (already seeded)`)
    return false
  }

  logger.info(`${label} 🌍 Seeding: ${dest.destination} (${dest.days} days)...`)

  try {
    // Step 1: Generate the itinerary text
    logger.info(`${label}   📝 Generating itinerary...`)
    const { itinerary } = await generateItinerary(dest.destination, dest.days)

    // Step 2: Generate the summary
    logger.info(`${label}   📋 Generating summary...`)
    const summary = await generateSummary(dest.destination, dest.days, itinerary)

    // Step 3: Generate the embedding vector
    logger.info(`${label}   🧮 Generating embedding...`)
    const embeddingText = `${dest.destination} ${dest.days} days. ${summary}`
    const embedding = await generateEmbedding(embeddingText)

    // Step 4: Save to database
    const trip = new Trip({
      destination: dest.destination,
      days: dest.days,
      userId: systemUserId,
      itinerary,
      itinerarySummary: summary,
      embedding,
      status: 'active', // WHY: Must be 'active' to appear in public discovery
      aiGeneratedCount: 1,
      lastAiGeneratedAt: new Date(),
    })

    await trip.save()

    logger.info(`${label} ✅ Seeded: ${dest.destination} (${itinerary.length} chars)`)

    // WHY: Wait 2 seconds between API calls to respect HuggingFace rate limits
    await new Promise((resolve) => setTimeout(resolve, 2000))

    return true
  } catch (error: any) {
    logger.error(`${label} ❌ Failed to seed ${dest.destination}: ${error.message}`)

    // WHY: Wait 10 seconds after an error (model might be loading)
    await new Promise((resolve) => setTimeout(resolve, 10000))

    return false
  }
}

/**
 * Main seed function
 */
async function runSeed() {
  // Parse CLI arguments
  const args = process.argv.slice(2)
  const countArg = args.find((a) => a.startsWith('--count='))
  const maxCount = countArg ? parseInt(countArg.split('=')[1], 10) : SEED_DESTINATIONS.length
  const isDryRun = args.includes('--dry-run')

  const destinations = SEED_DESTINATIONS.slice(0, maxCount)

  console.log('\n🌱 ============================================')
  console.log('   AI TRAVEL PLANNER — DATABASE SEEDER')
  console.log('   ============================================')
  console.log(`   Destinations: ${destinations.length}`)
  console.log(`   Provider: HuggingFace (FREE)`)
  console.log(`   Mode: ${isDryRun ? '🔍 DRY RUN (no writes)' : '💾 LIVE (writing to DB)'}`)
  console.log('   ============================================\n')

  if (isDryRun) {
    console.log('📋 Destinations that would be seeded:')
    destinations.forEach((d, i) => {
      console.log(`   ${i + 1}. ${d.destination} (${d.days} days) — [${d.tags.join(', ')}]`)
    })
    console.log('\n✅ Dry run complete. Run without --dry-run to actually seed.\n')
    process.exit(0)
  }

  // Connect to database
  await connectDatabase()

  // Get or create system user
  const systemUserId = await getOrCreateSystemUser()

  // Seed destinations
  let seeded = 0
  let skipped = 0
  let failed = 0

  for (let i = 0; i < destinations.length; i++) {
    const result = await seedDestination(destinations[i], systemUserId, i, destinations.length)
    if (result) {
      seeded++
    } else {
      // Check if it was skipped (already existed) or failed
      const wasSkipped = await isAlreadySeeded(destinations[i].destination, systemUserId)
      if (wasSkipped) {
        skipped++
      } else {
        failed++
      }
    }
  }

  // Final report
  console.log('\n🏁 ============================================')
  console.log('   SEED COMPLETE')
  console.log('   ============================================')
  console.log(`   ✅ Seeded:  ${seeded}`)
  console.log(`   ⏭️  Skipped: ${skipped} (already existed)`)
  console.log(`   ❌ Failed:  ${failed}`)
  console.log(`   📊 Total in DB: ${await Trip.countDocuments({ userId: systemUserId })}`)
  console.log('   ============================================\n')

  // Disconnect
  await mongoose.disconnect()
  process.exit(0)
}

// Run the seed
runSeed().catch((error) => {
  console.error('💥 Seed script crashed:', error)
  process.exit(1)
})
