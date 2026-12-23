import { Express, Request, Response, NextFunction } from 'express';
import helmet from 'helmet';
import cors from 'cors';
import express from 'express';
import mongoSanitize from 'express-mongo-sanitize';
import env from '../config/env.js';
import { apiLimiter } from './rateLimiter.js';

export const configureSecurityMiddleware = (app: Express): void => {
  // Disable x-powered-by header
  app.disable('x-powered-by');

  // Configure CORS with strict origin validation - MUST BE BEFORE BODY PARSING FOR PREFLIGHT
  const allowedOrigins: string[] = [
    'https://tourbookingsdesk.com',
    'https://www.tourbookingsdesk.com',
  ];

  if (env.NODE_ENV === 'development') {
    allowedOrigins.push(
      'http://localhost:3000',
      'http://localhost:3001',
      'http://localhost:3002',
      'http://localhost:5000',
      'http://localhost:5173',
      'http://127.0.0.1:3000',
      'http://127.0.0.1:3001',
      'http://127.0.0.1:5000',
      'http://127.0.0.1:5173'
    );
  }

  if (env.FRONTEND_URL) {
    const customUrls = env.FRONTEND_URL.split(',').map((u) => u.trim().replace(/\/+$/, ''));
    for (const u of customUrls) {
      if (u && !allowedOrigins.includes(u)) {
        allowedOrigins.push(u);
      }
    }
  }

  const isAllowedOrigin = (origin: string): boolean => {
    if (allowedOrigins.includes(origin)) return true;

    try {
      const parsed = new URL(origin);
      if (
        parsed.protocol === 'https:' &&
        (parsed.hostname === 'tourbookingsdesk.com' ||
          parsed.hostname.endsWith('.tourbookingsdesk.com'))
      ) {
        return true;
      }
    } catch {
      return false;
    }

    if (
      env.NODE_ENV === 'development' &&
      (origin.startsWith('http://localhost:') ||
        origin.startsWith('http://127.0.0.1:') ||
        origin.startsWith('http://192.168.') ||
        origin.startsWith('http://10.') ||
        origin.startsWith('http://172.'))
    ) {
      return true;
    }

    return false;
  };

  app.use(
    cors({
      origin: (origin, callback) => {
        // Allow requests with no origin (e.g. mobile apps, curl, server-to-server)
        if (!origin) return callback(null, true);

        if (isAllowedOrigin(origin)) return callback(null, true);

        // Block all other unauthorized origins
        return callback(new Error('Blocked by CORS policy: Origin not allowed'), false);
      },
      credentials: true,
      methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
      allowedHeaders: [
        'Content-Type',
        'X-Requested-With',
        'Accept',
        'Idempotency-Key',
        'idempotency-key',
        'X-Idempotency-Key',
        'x-idempotency-key',
      ],
      optionsSuccessStatus: 200,
    })
  );

  // CSRF protection: verify Origin/Referer on state-mutating requests carrying the auth cookie
  app.use((req: Request, res: Response, next: NextFunction) => {
    if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) return next();

    const hasAuthCookie = Boolean(req.headers.cookie && /(?:^|;\s*)token=/.test(req.headers.cookie));
    if (!hasAuthCookie) return next();

    const originHeader = req.headers.origin;
    let requestOrigin = typeof originHeader === 'string' ? originHeader : '';
    if (!requestOrigin && typeof req.headers.referer === 'string') {
      try {
        requestOrigin = new URL(req.headers.referer).origin;
      } catch {
        requestOrigin = '';
      }
    }

    if (!requestOrigin || !isAllowedOrigin(requestOrigin)) {
      res.status(403).json({
        success: false,
        message: 'Blocked by CSRF protection: Invalid request origin.',
      });
      return;
    }

    next();
  });

  // Payload body parsing with secure limit (500kb)
  app.use(express.json({ limit: '500kb' }));
  app.use(express.urlencoded({ extended: true, limit: '500kb' }));

  // Safe Mongo Sanitization for Express 5 (sanitizes req.body and req.params without mutating req.query getter)
  app.use((req: Request, _res: Response, next: NextFunction) => {
    if (req.body && typeof req.body === 'object') {
      mongoSanitize.sanitize(req.body);
    }
    if (req.params && typeof req.params === 'object') {
      mongoSanitize.sanitize(req.params);
    }
    next();
  });

  // Configure Secure HTTP Headers via Helmet (strict CSP for JSON API backend)
  app.use(
    helmet({
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'none'"],
          frameAncestors: ["'none'"],
        },
      },
      crossOriginResourcePolicy: { policy: 'cross-origin' },
    })
  );

  // Rate limiting for general API requests
  app.use('/api', apiLimiter);
};

