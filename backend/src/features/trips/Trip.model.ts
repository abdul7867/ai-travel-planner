import mongoose, { Schema, Document } from 'mongoose';

export interface ITrip extends Document {
  destination: string;
  days: number;
  userId: mongoose.Types.ObjectId;
  itinerary?: string;
  itinerarySummary?: string;
  embedding?: number[];
  aiGeneratedCount: number;
  lastAiGeneratedAt?: Date;
  status: 'draft' | 'active' | 'completed';
  createdAt: Date;
  updatedAt: Date;
  
  // Methods
  canGenerateAi(): { allowed: boolean; reason?: string };
}

const tripSchema = new Schema<ITrip>(
  {
    // Required fields (user provides)
    destination: {
      type: String,
      required: [true, 'Destination is required'],
      trim: true,
      minlength: [2, 'Destination must be at least 2 characters'],
      maxlength: [100, 'Destination must not exceed 100 characters'],
    },
    days: {
      type: Number,
      required: [true, 'Number of days is required'],
      min: [1, 'Trip must be at least 1 day'],
      max: [30, 'Trip cannot exceed 30 days'],
    },
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User ID is required'],
      // WHY: No index here - compound indexes below cover userId queries
    },

    // AI-generated fields (optional initially)
    itinerary: {
      type: String,
      required: false,
    },
    itinerarySummary: {
      type: String,
      required: false,
      maxlength: [500, 'Summary must not exceed 500 characters'],
    },
    embedding: {
      type: [Number],
      required: false,
      validate: {
        validator: function (arr: number[]) {
          // WHY: Supports both embedding providers:
          //   - HuggingFace (BAAI/bge-large-en-v1.5) = 1024 dimensions
          //   - OpenAI (text-embedding-ada-002) = 1536 dimensions
          // WHY: Must use same provider for ALL embeddings in the database
          const validDimensions = [1024, 1536]
          // Mongoose initializes empty arrays `[]` which have length 0, so we must allow that.
          return !arr || arr.length === 0 || validDimensions.includes(arr.length)
        },
        message: 'Embedding must be 1024 (HuggingFace) or 1536 (OpenAI) dimensions',
      },
    },

    // Rate limiting fields
    aiGeneratedCount: {
      type: Number,
      default: 0,
      min: [0, 'Count cannot be negative'],
      max: [5, 'Maximum 5 AI generations allowed'],
    },
    lastAiGeneratedAt: {
      type: Date,
      required: false,
    },

    // Status field
    status: {
      type: String,
      enum: {
        values: ['draft', 'active', 'completed'],
        message: 'Status must be draft, active, or completed',
      },
      default: 'draft',
    },
  },
  {
    timestamps: true, // Auto createdAt, updatedAt
  }
);

// ==========================================
// INDEXES FOR PERFORMANCE OPTIMIZATION
// ==========================================
// WHY: Indexes speed up queries but slow down writes
// RULE: Only index fields you FREQUENTLY query

// Index 1: User's trips (newest first)
// Query: Trip.find({ userId }).sort({ createdAt: -1 })
// Use case: "Get my trips" page
tripSchema.index({ userId: 1, createdAt: -1 });
// WHY: Compound index on userId + createdAt
// WHY: Covers both filtering AND sorting in one index

// Index 2: User's trips by status
// Query: Trip.find({ userId, status: 'active' })
// Use case: "Show my active trips only"
tripSchema.index({ userId: 1, status: 1 });
// WHY: When filtering user trips by status (common operation)

// Index 3: Public discovery (status + date)
// Query: Trip.find({ status: { $in: ['active', 'completed'] } }).sort({ createdAt: -1 })
// Use case: Discover page showing recent trips
tripSchema.index({ status: 1, createdAt: -1 });
// WHY: Public discovery filters by status and sorts by date

// Index 4: User's completed trips (longest first)
// Query: Trip.find({ userId, status: 'completed' }).sort({ days: -1 })
// Use case: Archive page showing longest trips first
tripSchema.index({ userId: 1, status: 1, days: -1 });
// WHY: Compound index on userId + status + days
// WHY: Covers filtering by user and status, plus sorting by trip duration
// WHY: Without this, MongoDB would scan all user's trips then sort in memory (slow!)

// NOTE: Vector search support
// Query: Trip.aggregate([{ $vectorSearch: { path: 'embedding' } }])
// Use case: Semantic search queries
// NOTE: Vector index created separately in MongoDB Atlas UI (trip_vector_index)
// WHY: Vector indexes are special - can't be defined in schema

// TOTAL: 4 compound indexes
// Tradeoff: Reads 100x faster, writes ~20% slower (acceptable!)

// Virtual for checking if trip has AI content
tripSchema.virtual('hasAiContent').get(function () {
  return !!this.itinerary && !!this.embedding;
});

// Method to check if AI generation is allowed
tripSchema.methods.canGenerateAi = function (): { allowed: boolean; reason?: string } {
  // Check hard limit (permanent)
  if (this.aiGeneratedCount >= 5) {
    return {
      allowed: false,
      reason: 'Maximum 5 AI generations reached for this trip',
    };
  }

  // Check cooldown (temporary)
  if (this.lastAiGeneratedAt) {
    const timeSinceLastGeneration = Date.now() - this.lastAiGeneratedAt.getTime();
    const cooldownMs = 60 * 1000; // 60 seconds

    if (timeSinceLastGeneration < cooldownMs) {
      const remainingSeconds = Math.ceil((cooldownMs - timeSinceLastGeneration) / 1000);
      return {
        allowed: false,
        reason: `Please wait ${remainingSeconds} seconds before generating again`,
      };
    }
  }

  return { allowed: true };
};

export const Trip = mongoose.model<ITrip>('Trip', tripSchema);
