import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

export interface AuthRequest extends Request {
  user?: {
    userId: string;
    role: 'user' | 'admin';
  };
}

export function authenticateToken(
  req: AuthRequest,
  res: Response,
  next: NextFunction
) {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        message: 'Ogiltig eller saknad Authorization-header',
      });
    }

    const token = authHeader.split(' ')[1];

    if (!token) {
      return res.status(401).json({
        message: 'Token saknas',
      });
    }

    const secret = process.env.JWT_SECRET;

    if (!secret) {
      return res.status(500).json({
        message: 'JWT hemlighet saknas',
      });
    }

    const decoded = jwt.verify(token, secret);

    if (
      typeof decoded === 'string' ||
      typeof decoded.userId !== 'string' ||
      (decoded.role !== 'user' && decoded.role !== 'admin')
    ) {
      return res.status(401).json({
        message: 'ogiltig token',
      });
    }

    req.user = {
      userId: decoded.userId,
      role: decoded.role,
    };

    next();
  } catch (error) {
    return res.status(401).json({
      message: 'ogiltig eller utgången token',
    });
  }
}

export function authorizeAdmin(
  req: AuthRequest,
  res: Response,
  next: NextFunction
) {
  if (!req.user) {
    return res.status(401).json({
      message: 'Du måste vara inloggad',
    });
  }

  if (req.user.role !== 'admin') {
    return res.status(403).json({
      message: 'Du har inte behörighet att utföra denna åtgärd',
    });
  }
  next();
}
