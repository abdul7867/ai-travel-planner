// Database Performance Monitoring Script
// WHY: Check if indexes are being used, identify slow queries

import mongoose from 'mongoose';
import { Trip } from '../../features/trips/Trip.model';
import User from '../../features/auth/User.model';
import { connectDatabase } from '../config/database';

/**
 * Check which indexes exist on a collection
 */
export const listIndexes = async (modelName: string, model: any) => {
  console.log(`\n📊 Indexes for ${modelName}:`);
  console.log('━'.repeat(60));
  
  const indexes = await model.collection.getIndexes();
  
  Object.entries(indexes).forEach(([name, fields]: [string, any]) => {
    console.log(`✓ ${name}`);
    console.log(`  Fields: ${JSON.stringify(fields.key)}`);
    if (fields.unique) console.log(`  Type: UNIQUE`);
  });
};

/**
 * Explain a query to see if it uses indexes
 */
export const explainQuery = async (queryName: string, query: any) => {
  console.log(`\n🔍 Query Analysis: ${queryName}`);
  console.log('━'.repeat(60));
  
  const explanation = await query.explain('executionStats');
  const stats = explanation.executionStats;
  
  console.log(`Execution Time: ${stats.executionTimeMillis}ms`);
  console.log(`Documents Examined: ${stats.totalDocsExamined}`);
  console.log(`Documents Returned: ${stats.nReturned}`);
  console.log(`Index Used: ${stats.executionStages.indexName || 'NO INDEX (FULL SCAN!)'}`);
  
  // Performance warning
  if (stats.totalDocsExamined > stats.nReturned * 10) {
    console.log(`⚠️  WARNING: Examined ${stats.totalDocsExamined} docs but only returned ${stats.nReturned}`);
    console.log(`⚠️  This query is scanning too many documents - needs better index!`);
  } else {
    console.log(`✅ Query is efficient (good index usage)`);
  }
  
  return stats;
};

/**
 * Run performance analysis on common queries
 */
export const analyzePerformance = async () => {
  try {
    await connectDatabase();
    
    console.log('\n🚀 Database Performance Analysis');
    console.log('═'.repeat(60));
    
    // List all indexes
    await listIndexes('User', User);
    await listIndexes('Trip', Trip);
    
    // Check if collections have data
    const userCount = await User.countDocuments();
    const tripCount = await Trip.countDocuments();
    
    console.log(`\n📈 Collection Sizes:`);
    console.log(`Users: ${userCount}`);
    console.log(`Trips: ${tripCount}`);
    
    if (tripCount === 0) {
      console.log('\n⚠️  No trips in database - skipping query analysis');
      console.log('💡 Create some trips first to test query performance');
      return;
    }
    
    // Analyze common queries
    console.log('\n\n🎯 Common Query Performance:');
    console.log('═'.repeat(60));
    
    // Query 1: Get user's trips
    const sampleTrip = await Trip.findOne();
    if (sampleTrip) {
      await explainQuery(
        'Get User Trips (userId + sort by date)',
        Trip.find({ userId: sampleTrip.userId }).sort({ createdAt: -1 })
      );
    }
    
    // Query 2: Get active trips
    await explainQuery(
      'Get Active Trips (status filter)',
      Trip.find({ status: 'active' })
    );
    
    // Query 3: User login
    const sampleUser = await User.findOne();
    if (sampleUser) {
      await explainQuery(
        'User Login (email lookup)',
        User.findOne({ email: sampleUser.email })
      );
    }
    
    // Query 4: User trips by status
    if (sampleTrip) {
      await explainQuery(
        'User Trips Filtered by Status',
        Trip.find({ userId: sampleTrip.userId, status: 'draft' })
      );
    }
    
    console.log('\n\n✅ Performance analysis complete!');
    console.log('\n💡 Tips:');
    console.log('  - Queries using indexes should examine ~same docs as returned');
    console.log('  - Queries without indexes examine ALL documents (slow!)');
    console.log('  - Add indexes for frequently queried fields');
    console.log('  - Too many indexes slow down writes\n');
    
  } catch (error) {
    console.error('❌ Error analyzing performance:', error);
  } finally {
    await mongoose.connection.close();
  }
};

/**
 * Get slow query recommendations
 */
export const getSlowQueryRecommendations = () => {
  console.log('\n📋 Slow Query Prevention Checklist:');
  console.log('═'.repeat(60));
  
  const recommendations = [
    {
      query: 'Trip.find({ userId })',
      index: '{ userId: 1, createdAt: -1 }',
      status: '✅ Indexed',
    },
    {
      query: 'Trip.find({ userId, status })',
      index: '{ userId: 1, status: 1 }',
      status: '✅ Indexed',
    },
    {
      query: 'Trip.find({ status }).sort({ createdAt })',
      index: '{ status: 1, createdAt: -1 }',
      status: '✅ Indexed',
    },
    {
      query: 'User.findOne({ email })',
      index: '{ email: 1 } (unique)',
      status: '✅ Indexed',
    },
    {
      query: 'Trip.aggregate($vectorSearch)',
      index: 'trip_vector_index (Atlas)',
      status: '✅ Created in Atlas UI',
    },
  ];
  
  recommendations.forEach((rec, i) => {
    console.log(`\n${i + 1}. ${rec.query}`);
    console.log(`   Index: ${rec.index}`);
    console.log(`   Status: ${rec.status}`);
  });
  
  console.log('\n');
};

// Run if called directly
if (require.main === module) {
  analyzePerformance()
    .then(() => process.exit(0))
    .catch((error) => {
      console.error(error);
      process.exit(1);
    });
}

export default {
  listIndexes,
  explainQuery,
  analyzePerformance,
  getSlowQueryRecommendations,
};
