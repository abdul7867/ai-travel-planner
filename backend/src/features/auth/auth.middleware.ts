import { Request, Response, NextFunction } from 'express'
import jwt from 'jsonwebtoken'
import { env } from '../../shared/config/env'
import { AuthenticationError } from '../../shared/utils/errors'
import { TOKEN_COOKIE_NAME } from '../../shared/utils/cookie'

interface JwtPayload {
  userId: string
}

// WHY: Middleware to verify JWT token
// WHY: Reads token from httpOnly cookie FIRST (secure)
// WHY: Falls back to Authorization header (for API clients like Postman/Swagger)
export const authMiddleware = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    let token: string | undefined

    // Step 1: Try to get token from httpOnly cookie (primary — secure)
    // WHY: Browser automatically sends cookies — JS never touches the token
    if (req.cookies && req.cookies[TOKEN_COOKIE_NAME]) {
      token = req.cookies[TOKEN_COOKIE_NAME]
    }

    // Step 2: Fallback to Authorization header (for API clients, Swagger, Postman)
    // WHY: API clients don't use cookies — they use Bearer tokens
    if (!token) {
      const authHeader = req.headers.authorization

      if (authHeader && authHeader.startsWith('Bearer ')) {
        token = authHeader.split(' ')[1]
        // WHY: "Bearer <token>" → split to get just the token
      }
    }

    if (!token) {
      return next(new AuthenticationError('No token provided'))
      // WHY: 401 = Unauthorized (not authenticated)
    }

    // Step 3: Verify token
    const decoded = jwt.verify(token, env.JWT_SECRET) as JwtPayload
    // WHY: verify() checks signature and expiration
    // WHY: Throws error if token is invalid or expired

    // Step 4: Attach user to request
    req.user = {
      id: decoded.userId,
      email: '' // Email can be fetched from DB if needed
    }
    // WHY: Controller can access req.user to get current user

    next()
    // WHY: Pass control to next middleware/controller

  } catch (error: any) {
    if (error.name === 'JsonWebTokenError') {
      return next(new AuthenticationError('Invalid token'))
    }

    if (error.name === 'TokenExpiredError') {
      return next(new AuthenticationError('Token expired'))
    }

    next(error)
  }
}

// Export alias for common naming convention
export const protect = authMiddleware
