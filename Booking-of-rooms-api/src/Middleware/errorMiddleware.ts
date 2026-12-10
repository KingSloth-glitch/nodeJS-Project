import { Request, Response, NextFunction } from 'express';

export function errorHandler(
  error: Error,
  _req: Request,
  res: Response,
  _next: NextFunction
) {
  console.error('Server error:', error);

  if (res.headersSent) {
    return;
  }

  return res.status(500).json({
    message: 'Internt serverfel',
  });
}
