import { Request, Response } from 'express'
import { asyncHandler } from '../../shared/utils/asyncHandler'
import { CustomError } from '../../shared/middleware/errorHandler'
import { registerSchema, loginSchema } from './auth.validation'
import { registerUser, loginUser } from './auth.service'
import { setTokenCookie, clearTokenCookie } from '../../shared/utils/cookie'

// WHY: Register controller
export const register = asyncHandler(async (req: Request, res: Response) => {
  // Step 1: Validate input
  const validatedData = registerSchema.parse(req.body)
  // WHY: parse() throws error if validation fails
  // WHY: asyncHandler catches the error and sends to error middleware

  // Step 2: Register user
  const result = await registerUser(validatedData)
  // WHY: Service handles business logic (separation of concerns)

  // Step 3: Set JWT as httpOnly cookie (NOT in response body!)
  // WHY: httpOnly cookie = JavaScript can never read the token
  // WHY: Prevents XSS attacks from stealing the JWT
  setTokenCookie(res, result.token)

  // Step 4: Return response (no token in body!)
  // WHY: Frontend reads response.data.data — wrap in `data` key
  res.status(201).json({
    success: true,
    message: 'User registered successfully',
    data: {
      user: result.user
    }
  })
})

// WHY: Login controller
export const login = asyncHandler(async (req: Request, res: Response) => {
  // Step 1: Validate input
  const validatedData = loginSchema.parse(req.body)

  // Step 2: Login user
  const result = await loginUser(validatedData)

  // Step 3: Set JWT as httpOnly cookie (NOT in response body!)
  setTokenCookie(res, result.token)

  // Step 4: Return response (no token in body!)
  // WHY: Frontend reads response.data.data — wrap in `data` key
  res.status(200).json({
    success: true,
    message: 'Login successful',
    data: {
      user: result.user
    }
  })
})

// WHY: Logout controller — clears the httpOnly cookie
export const logout = asyncHandler(async (_req: Request, res: Response) => {
  clearTokenCookie(res)

  res.status(200).json({
    success: true,
    message: 'Logged out successfully'
  })
})

// WHY: Get current user (protected route)
export const getMe = asyncHandler(async (req: Request, res: Response) => {
  // WHY: req.user is set by auth middleware
  if (!req.user) {
    throw new CustomError('Not authenticated', 401)
  }

  const User = (await import('./User.model')).default
  const user = await User.findById(req.user.id).select('-password')

  if (!user) {
    throw new CustomError('User not found', 404)
  }

  // WHY: Frontend reads response.data.data — use `data` key (not `user`)
  res.status(200).json({
    success: true,
    data: {
      id: user._id,
      name: user.name,
      email: user.email,
      plan: user.plan,
      usageCount: user.usageCount
    }
  })
})
