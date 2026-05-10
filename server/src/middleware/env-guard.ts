import { Request, Response, NextFunction } from 'express';
import { configStatus } from '../config.js';

export function envGuard(req: Request, res: Response, next: NextFunction): void {
  if (configStatus.valid) {
    next();
    return;
  }

  const healthUrl = `${req.protocol}://${req.get('host')}/health`;
  res.status(503).json({
    error: 'Server misconfigured',
    message: 'Environment variables are missing or invalid. Check the health endpoint for details.',
    healthUrl,
  });
}
