import jwt, { SignOptions } from 'jsonwebtoken'
import { env } from '../../shared/config/env'
import User from './User.model'
import { RegisterInput, LoginInput } from './auth.types'

// WHY: Generate JWT token
// WHY: Token contains user ID (payload)
// Payload = data stored in token (user ID)
// Secret key to sign token (prevents tampering)
// Token expires after 7 days (security)
export const generateToken = (userId: string): string => {
  return jwt.sign(
    { userId },
    env.JWT_SECRET,
    { expiresIn: env.JWT_EXPIRES_IN } as SignOptions
  );
}

// WHY: Register new user logic
export const registerUser = async (input: RegisterInput) => {
  const { name, email, password } = input
  
  // Check if user already exists
  const existingUser = await User.findOne({ email })
  
  if (existingUser) {
    throw new Error('Email already registered')
  }
  
  // Create new user
  const user = await User.create({
    name,
    email,
    password
    // WHY: Password gets hashed automatically (pre-save hook)
  })
  
  // Generate token
  const token = generateToken(user._id.toString())
  
  return {
    token,
    user: {
      id: user._id.toString(),
      name: user.name,
      email: user.email,
      plan: user.plan
    }
  }
}

// WHY: Login user logic
export const loginUser = async (input: LoginInput) => {
  const { email, password } = input
  
  // Find user and explicitly select password
  const user = await User.findOne({ email }).select('+password')
  // WHY: select('+password') needed because password has select: false
  
  if (!user) {
    throw new Error('Invalid email or password')
    // WHY: Generic message (don't tell attacker if email exists)
  }
  
  // Check password
  const isPasswordCorrect = await user.comparePassword(password)
  // WHY: Uses bcrypt.compare (from User model method)
  
  if (!isPasswordCorrect) {
    throw new Error('Invalid email or password')
  }
  
  // Generate token
  const token = generateToken(user._id.toString())
  
  return {
    token,
    user: {
      id: user._id.toString(),
      name: user.name,
      email: user.email,
      plan: user.plan
    }
  }
}
