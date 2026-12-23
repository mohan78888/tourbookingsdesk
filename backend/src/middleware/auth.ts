import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import env from '../config/env.js';
import { User } from '../models/User.js';

export interface JwtPayload {
  id: string;
  email?: string;
  role?: string;
  tv?: number;
}

export interface AuthRequest extends Request {
  user?: JwtPayload;
}

export const extractToken = (req: Request): string | null => {
  // 1. Check HttpOnly Cookie
  if ((req as any).cookies?.token) {
    return (req as any).cookies.token;
  }

  // 2. Parse from Cookie header if cookieParser is not present
  if (req.headers.cookie) {
    const match = req.headers.cookie.match(/(?:^|;\s*)token=([^;]+)/);
    if (match && match[1]) {
      return decodeURIComponent(match[1]);
    }
  }

  return null;
};

export const authMiddleware = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const token = extractToken(req);

    if (!token) {
      res.status(401).json({
        success: false,
        message: 'Access denied. No authentication token provided.',
      });
      return;
    }

    const decoded = jwt.verify(token, env.JWT_SECRET) as JwtPayload;

    const user = await User.findById(decoded.id).select('tokenVersion role').lean();
    if (!user) {
      res.status(401).json({
        success: false,
        message: 'Invalid or expired authentication token.',
      });
      return;
    }

    const tokenTv = decoded.tv ?? 0;
    const currentTv = user.tokenVersion ?? 0;
    if (tokenTv !== currentTv) {
      res.status(401).json({
        success: false,
        message: 'Session has been revoked. Please sign in again.',
      });
      return;
    }

    req.user = { ...decoded, role: user.role };
    next();
  } catch (error: any) {
    if (error?.name === 'JsonWebTokenError' || error?.name === 'TokenExpiredError' || error?.name === 'NotBeforeError') {
      res.status(401).json({
        success: false,
        message: 'Invalid or expired authentication token.',
      });
      return;
    }
    next(error);
  }
};

export const adminMiddleware = (req: AuthRequest, res: Response, next: NextFunction): void => {
  if (req.user?.role !== 'admin') {
    res.status(403).json({
      success: false,
      message: 'Access forbidden. Admin rights required.',
    });
    return;
  }
  next();
};
