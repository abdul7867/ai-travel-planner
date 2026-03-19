import { Response } from 'express'
import { env } from '../config/env'

// WHY: Cookie name for JWT token
const TOKEN_COOKIE_NAME = 'token'

// WHY: Parse JWT_EXPIRES_IN (e.g. '7d') into milliseconds for cookie maxAge
function parseExpiresIn(expiresIn: string): number {
    const match = expiresIn.match(/^(\d+)([dhms])$/)
    if (!match) return 7 * 24 * 60 * 60 * 1000 // Default 7 days

    const value = parseInt(match[1], 10)
    const unit = match[2]

    switch (unit) {
        case 'd': return value * 24 * 60 * 60 * 1000
        case 'h': return value * 60 * 60 * 1000
        case 'm': return value * 60 * 1000
        case 's': return value * 1000
        default: return 7 * 24 * 60 * 60 * 1000
    }
}

/**
 * Set JWT token as an httpOnly cookie
 * WHY: httpOnly = JavaScript CANNOT access the cookie (prevents XSS token theft)
 * WHY: secure = cookie only sent over HTTPS (prevents MITM attacks)
 * WHY: sameSite = 'strict' prevents CSRF attacks
 * WHY: maxAge syncs cookie expiration with JWT expiration
 */
export const setTokenCookie = (res: Response, token: string): void => {
    const maxAge = parseExpiresIn(env.JWT_EXPIRES_IN)
    const isProduction = env.NODE_ENV === 'production'

    res.cookie(TOKEN_COOKIE_NAME, token, {
        httpOnly: true,          // WHY: JS cannot read this cookie — blocks XSS
        secure: isProduction,    // WHY: HTTPS only in production (localhost uses HTTP)
        sameSite: isProduction ? 'strict' : 'lax', // WHY: CSRF protection
        maxAge,                  // WHY: Auto-expire cookie when JWT expires
        path: '/',               // WHY: Cookie available on all routes
    })
}

/**
 * Clear the JWT cookie (for logout)
 */
export const clearTokenCookie = (res: Response): void => {
    const isProduction = env.NODE_ENV === 'production'

    res.clearCookie(TOKEN_COOKIE_NAME, {
        httpOnly: true,
        secure: isProduction,
        sameSite: isProduction ? 'strict' : 'lax',
        path: '/',
    })
}

export { TOKEN_COOKIE_NAME }
