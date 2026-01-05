import { Request, Response, NextFunction } from 'express';

/**
 * Simplified authentication middleware
 * Uses x-user-id header as specified in requirements
 * In production, this would validate JWT tokens or session
 */
export interface AuthenticatedRequest extends Request {
  userId?: string;
}

export const authMiddleware = (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): void => {
  const userId = req.headers['x-user-id'] as string;

  if (!userId) {
    res.status(401).json({ error: 'Unauthorized: x-user-id header required' });
    return;
  }

  // Validate UUID format (basic validation)
  const uuidRegex =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  if (!uuidRegex.test(userId)) {
    res.status(400).json({ error: 'Invalid user ID format' });
    return;
  }

  req.userId = userId;
  next();
};

