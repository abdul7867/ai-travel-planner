import { Request, Response, NextFunction } from 'express'

// WHY: Wrapper to catch async errors automatically
// WHY: No need to write try/catch in every controller

type AsyncFunction = (
  req: Request,
  res: Response,
  next: NextFunction
) => Promise<any>

export const asyncHandler = (fn: AsyncFunction) => {
  return (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve(fn(req, res, next)).catch(next)
    // WHY: If async function throws, pass error to error handler
    // WHY: next(error) sends to errorHandler middleware
  }
}
