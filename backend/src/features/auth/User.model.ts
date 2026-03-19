import mongoose, { Schema, Document } from 'mongoose'
import bcrypt from 'bcryptjs'

export interface IUser extends Document {
  name: string
  email: string
  password: string
  plan: 'free' | 'premium' | 'enterprise'
  usageCount: number
  createdAt: Date
  updatedAt: Date
  comparePassword(candidatePassword: string): Promise<boolean>
}

const userSchema = new Schema<IUser>({
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true,
    minlength: [2, 'Name must be at least 2 characters'],
    maxlength: [50, 'Name cannot exceed 50 characters']
  },
  
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    lowercase: true,
    trim: true,
    match: [
      /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
      'Please provide a valid email address'
    ]
    // WHY: Email regex validates format
  },
  
  password: {
    type: String,
    required: [true, 'Password is required'],
    minlength: [6, 'Password must be at least 6 characters'],
    select: false
    // WHY: select: false = don't return password in queries by default
    // WHY: Must explicitly request: User.findOne().select('+password')
  },
  
  plan: {
    type: String,
    enum: {
      values: ['free', 'premium', 'enterprise'],
      message: '{VALUE} is not a valid plan'
    },
    default: 'free'
  },
  
  usageCount: {
    type: Number,
    default: 0
    // WHY: Track total AI generations for this user
    // WHY: Used for analytics and plan limits
  }
  
}, {
  timestamps: true
  // WHY: Auto-creates createdAt and updatedAt
})

// WHY: Hash password before saving to database
// WHY: Never store plain text passwords (security)
userSchema.pre('save', async function(next) {
  // WHY: Only hash if password is new or modified
  if (!this.isModified('password')) {
    return next()
  }
  
  try {
    const salt = await bcrypt.genSalt(10)
    // WHY: Salt = random string added to password before hashing
    // WHY: 10 rounds = balance between security and performance
    
    this.password = await bcrypt.hash(this.password, salt)
    // WHY: Hash the password with the salt
    
    next()
  } catch (error: any) {
    next(error)
  }
})

// WHY: Method to compare plain password with hashed password
userSchema.methods.comparePassword = async function(
  candidatePassword: string
): Promise<boolean> {
  return bcrypt.compare(candidatePassword, this.password)
  // WHY: bcrypt.compare handles the hashing and comparison
  // WHY: Returns true if passwords match, false otherwise
}

// ==========================================
// INDEXES FOR PERFORMANCE OPTIMIZATION
// ==========================================

// Index 1: Email (unique + fast login)
// Query: User.findOne({ email: 'user@example.com' })
// Use case: Login, registration duplicate check
userSchema.index({ email: 1 }, { unique: true });
// WHY: Unique constraint prevents duplicate emails
// WHY: Critical for login queries (happens on EVERY request with JWT)
// WHY: Without this, login would scan ALL users (disaster at scale!)

// Index 2: Plan type (for analytics)
// Query: User.find({ plan: 'premium' })
// Use case: Admin dashboard, plan statistics
userSchema.index({ plan: 1 });
// WHY: If you query users by plan type frequently
// WHY: Optional - remove if you never filter by plan

// TOTAL: 2 single-field indexes
// Tradeoff: Email index is CRITICAL (100x faster login)
// Tradeoff: Plan index is optional (nice-to-have for admin queries)

export default mongoose.model<IUser>('User', userSchema)
