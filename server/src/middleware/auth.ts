import type { NextFunction, Request, Response } from 'express';
import { verifyAccessToken, AccessTokenPayload } from '../utils/crypto';
import { forbidden, unauthorized } from '../utils/errors';

declare global {
  namespace Express {
    interface Request {
      auth?: AccessTokenPayload;
    }
  }
}

function extractBearerToken(req: Request): string | null {
  const header = req.headers.authorization;
  if (header && header.startsWith('Bearer ')) {
    return header.slice(7).trim();
  }
  const cookieToken = req.cookies?.gujappa_access_token;
  if (typeof cookieToken === 'string' && cookieToken.length > 0) {
    return cookieToken;
  }
  return null;
}

export function requireAuth(req: Request, _res: Response, next: NextFunction): void {
  const token = extractBearerToken(req);
  if (!token) {
    next(unauthorized('Authentication required', 'AUTH_REQUIRED'));
    return;
  }
  try {
    req.auth = verifyAccessToken(token);
    next();
  } catch {
    next(unauthorized('Invalid or expired session token', 'TOKEN_INVALID'));
  }
}

export function requireAdmin(req: Request, _res: Response, next: NextFunction): void {
  const token = extractBearerToken(req);
  if (!token) {
    next(unauthorized('Admin authentication required', 'ADMIN_AUTH_REQUIRED'));
    return;
  }
  try {
    const payload = verifyAccessToken(token);
    if (payload.actorType !== 'ADMIN') {
      next(forbidden('Admin access required', 'ADMIN_ONLY'));
      return;
    }
    req.auth = payload;
    next();
  } catch {
    next(unauthorized('Invalid or expired session token', 'TOKEN_INVALID'));
  }
}

export function requirePermission(permissionCode: string) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.auth || req.auth.actorType !== 'ADMIN') {
      next(unauthorized('Admin authentication required'));
      return;
    }
    if (req.auth.role === 'SUPER_ADMIN') {
      next();
      return;
    }
    const perms = req.auth.permissions ?? [];
    if (perms.includes('*') || perms.includes(permissionCode)) {
      next();
      return;
    }
    next(forbidden(`Missing permission: ${permissionCode}`, 'PERMISSION_DENIED'));
  };
}

export function requireCustomer(req: Request, _res: Response, next: NextFunction): void {
  const token = extractBearerToken(req);
  if (!token) {
    next(unauthorized('Customer login required', 'CUSTOMER_AUTH_REQUIRED'));
    return;
  }
  try {
    const payload = verifyAccessToken(token);
    if (payload.actorType !== 'CUSTOMER') {
      next(forbidden('Customer portal access required', 'CUSTOMER_ONLY'));
      return;
    }
    req.auth = payload;
    next();
  } catch {
    next(unauthorized('Invalid or expired session token', 'TOKEN_INVALID'));
  }
}
