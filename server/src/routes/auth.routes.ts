import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { z } from 'zod';
import { prisma } from '../config/prisma';
import { env } from '../config/env';
import { asyncHandler } from '../middleware/errorHandler';
import { validateBody } from '../middleware/validate';
import { requireAdmin, requireAuth, requireCustomer } from '../middleware/auth';
import {
  generateOtp,
  hashPassword,
  sha256,
  signAccessToken,
  signRefreshToken,
  timingSafeEqualHex,
  verifyPassword,
  verifyRefreshToken,
} from '../utils/crypto';
import { normalizeMobile } from '../utils/normalize';
import { badRequest, notFound, tooManyRequests, unauthorized } from '../utils/errors';
import { sendOtpSms } from '../services/sms.service';
import { logAudit } from '../services/audit.service';

const router = Router();

const REFRESH_COOKIE = 'gujappa_refresh_token';
const REFRESH_TTL_MS = 7 * 24 * 60 * 60 * 1000;

const adminLoginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 15,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, code: 'RATE_LIMITED', message: 'Too many login attempts. Please try again in 15 minutes.' },
});

const otpSendLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, code: 'RATE_LIMITED', message: 'Too many OTP requests. Please wait before retrying.' },
});

const otpVerifyLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, code: 'RATE_LIMITED', message: 'Too many verification attempts. Please try again later.' },
});

const customerBasicLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, code: 'RATE_LIMITED', message: 'Too many sign-in attempts. Please wait 15 minutes and try again.' },
});

function setRefreshCookie(res: import('express').Response, token: string) {
  res.cookie(REFRESH_COOKIE, token, {
    httpOnly: true,
    secure: env.COOKIE_SECURE,
    sameSite: env.NODE_ENV === 'production' ? 'none' : 'lax',
    maxAge: REFRESH_TTL_MS,
    path: '/api/auth',
  });
}

// ============================================================
// ADMIN AUTHENTICATION
// ============================================================

const adminLoginSchema = z.object({
  username: z.string().trim().min(2).max(64),
  password: z.string().min(4).max(128),
});

router.post(
  '/admin/login',
  adminLoginLimiter,
  validateBody(adminLoginSchema),
  asyncHandler(async (req, res) => {
    const { username, password } = req.body as z.infer<typeof adminLoginSchema>;

    const user = await prisma.user.findUnique({
      where: { username },
      include: {
        role: {
          include: {
            permissions: { include: { permission: true } },
          },
        },
        employee: { include: { branch: { select: { id: true, name: true, code: true } } } },
      },
    });

    if (!user || !user.isActive) {
      throw unauthorized('Invalid username or password', 'INVALID_CREDENTIALS');
    }

    const ok = await verifyPassword(password, user.passwordHash);
    if (!ok) {
      await logAudit({
        actorType: 'ADMIN',
        userId: user.id,
        action: 'ADMIN_LOGIN_FAILED',
        entityType: 'User',
        entityId: user.id,
        ipAddress: req.ip,
      });
      throw unauthorized('Invalid username or password', 'INVALID_CREDENTIALS');
    }

    const permissions = user.role.permissions.map((rp) => rp.permission.code);

    const session = await prisma.userSession.create({
      data: {
        actorType: 'ADMIN',
        userId: user.id,
        refreshTokenHash: sha256(`${user.id}:${Date.now()}:${Math.random()}`),
        ipAddress: req.ip,
        userAgent: req.get('user-agent') ?? null,
        expiresAt: new Date(Date.now() + REFRESH_TTL_MS),
      },
    });

    const refreshToken = signRefreshToken({
      sub: user.id,
      actorType: 'ADMIN',
      sid: session.id,
    });

    await prisma.userSession.update({
      where: { id: session.id },
      data: { refreshTokenHash: sha256(refreshToken) },
    });

    await prisma.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() },
    });

    const accessToken = signAccessToken({
      sub: user.id,
      actorType: 'ADMIN',
      role: user.role.name,
      permissions,
      username: user.username,
      branchId: user.employee?.branch?.id ?? null,
      branchCode: user.employee?.branch?.code ?? null,
    });

    setRefreshCookie(res, refreshToken);

    await logAudit({
      actorType: 'ADMIN',
      actorId: user.id,
      userId: user.id,
      action: 'ADMIN_LOGIN',
      entityType: 'User',
      entityId: user.id,
      ipAddress: req.ip,
    });

    res.json({
      success: true,
      accessToken,
      user: {
        id: user.id,
        username: user.username,
        fullName: user.fullName,
        email: user.email,
        role: user.role.name,
        roleDisplayName: user.role.displayName,
        permissions,
        branch: user.employee?.branch ?? null,
      },
    });
  })
);

router.get(
  '/admin/me',
  requireAdmin,
  asyncHandler(async (req, res) => {
    const user = await prisma.user.findUnique({
      where: { id: req.auth!.sub },
      include: {
        role: { include: { permissions: { include: { permission: true } } } },
        employee: { include: { branch: { select: { id: true, name: true, code: true } } } },
      },
    });
    if (!user || !user.isActive) {
      throw unauthorized('Account no longer active');
    }
    res.json({
      success: true,
      user: {
        id: user.id,
        username: user.username,
        fullName: user.fullName,
        email: user.email,
        role: user.role.name,
        roleDisplayName: user.role.displayName,
        permissions: user.role.permissions.map((rp) => rp.permission.code),
        branch: user.employee?.branch ?? null,
      },
    });
  })
);

const changePasswordSchema = z.object({
  currentPassword: z.string().min(4),
  newPassword: z.string().min(8).max(128),
});

router.post(
  '/admin/change-password',
  requireAdmin,
  validateBody(changePasswordSchema),
  asyncHandler(async (req, res) => {
    const { currentPassword, newPassword } = req.body as z.infer<typeof changePasswordSchema>;
    const user = await prisma.user.findUnique({ where: { id: req.auth!.sub } });
    if (!user) throw notFound('User not found');

    const ok = await verifyPassword(currentPassword, user.passwordHash);
    if (!ok) throw badRequest('Current password is incorrect', 'INVALID_CURRENT_PASSWORD');

    const passwordHash = await hashPassword(newPassword);
    await prisma.user.update({ where: { id: user.id }, data: { passwordHash } });
    await prisma.userSession.updateMany({
      where: { userId: user.id, revokedAt: null },
      data: { revokedAt: new Date() },
    });

    await logAudit({
      actorType: 'ADMIN',
      actorId: user.id,
      userId: user.id,
      action: 'ADMIN_PASSWORD_CHANGED',
      entityType: 'User',
      entityId: user.id,
      ipAddress: req.ip,
    });

    res.json({ success: true, message: 'Password updated. Please sign in again.' });
  })
);

// ============================================================
// CUSTOMER MOBILE OTP AUTHENTICATION
// ============================================================

const otpRequestSchema = z.object({
  mobile: z.string().trim().min(10).max(16),
});

router.post(
  '/customer/otp/send',
  otpSendLimiter,
  validateBody(otpRequestSchema),
  asyncHandler(async (req, res) => {
    const normalized = normalizeMobile((req.body as z.infer<typeof otpRequestSchema>).mobile);

    const customer = await prisma.customer.findUnique({
      where: { mobile: normalized },
      select: { id: true, fullName: true, mobile: true, isActive: true },
    });

    if (!customer || !customer.isActive) {
      throw notFound(
        'This mobile number is not registered with GUJAPPA. Please contact our team to register your vehicle profile.',
        'MOBILE_NOT_REGISTERED'
      );
    }

    // Enforce resend cooldown
    const latest = await prisma.otpVerification.findFirst({
      where: { mobile: normalized, purpose: 'CUSTOMER_LOGIN', invalidatedAt: null },
      orderBy: { createdAt: 'desc' },
    });

    if (latest) {
      const elapsedSec = (Date.now() - latest.createdAt.getTime()) / 1000;
      if (elapsedSec < env.OTP_RESEND_COOLDOWN_SECONDS) {
        const waitSec = Math.ceil(env.OTP_RESEND_COOLDOWN_SECONDS - elapsedSec);
        throw tooManyRequests(`Please wait ${waitSec} seconds before requesting another OTP.`, 'OTP_COOLDOWN');
      }
      // Invalidate any previous unverified OTPs for this number
      await prisma.otpVerification.updateMany({
        where: { mobile: normalized, verifiedAt: null, invalidatedAt: null },
        data: { invalidatedAt: new Date() },
      });
    }

    const otp = generateOtp();
    const expiresAt = new Date(Date.now() + env.OTP_EXPIRY_MINUTES * 60 * 1000);

    const otpRecord = await prisma.otpVerification.create({
      data: {
        mobile: normalized,
        otpHash: sha256(`${normalized}:${otp}`),
        purpose: 'CUSTOMER_LOGIN',
        maxAttempts: env.OTP_MAX_ATTEMPTS,
        ipAddress: req.ip,
        expiresAt,
      },
    });

    let smsResult;
    try {
      smsResult = await sendOtpSms(normalized, otp);
    } catch (err) {
      // Invalidate the unsent OTP so customer can immediately retry without hitting cooldown
      await prisma.otpVerification.update({
        where: { id: otpRecord.id },
        data: { invalidatedAt: new Date() },
      });
      throw err;
    }

    await logAudit({
      actorType: 'CUSTOMER',
      actorId: customer.id,
      action: 'CUSTOMER_OTP_SENT',
      entityType: 'Customer',
      entityId: customer.id,
      metadata: { provider: smsResult.provider },
      ipAddress: req.ip,
    });

    res.json({
      success: true,
      message: `OTP sent to ${normalized.replace(/(\+\d{2})\d{6}(\d{4})/, '$1******$2')}.`,
      expiresInSeconds: env.OTP_EXPIRY_MINUTES * 60,
      resendCooldownSeconds: env.OTP_RESEND_COOLDOWN_SECONDS,
      // STRICTLY development-only; undefined in production!
      ...(env.NODE_ENV !== 'production' && smsResult.devOtpPreview
        ? { devMockOtp: smsResult.devOtpPreview, devNotice: 'Development-only mock OTP (disabled in production).' }
        : {}),
    });
  })
);

const otpVerifySchema = z.object({
  mobile: z.string().trim().min(10).max(16),
  otp: z.string().trim().regex(/^\d{6}$/, 'OTP must be a 6-digit code'),
});

router.post(
  '/customer/otp/verify',
  otpVerifyLimiter,
  validateBody(otpVerifySchema),
  asyncHandler(async (req, res) => {
    const body = req.body as z.infer<typeof otpVerifySchema>;
    const normalized = normalizeMobile(body.mobile);

    const customer = await prisma.customer.findUnique({
      where: { mobile: normalized },
      select: { id: true, fullName: true, mobile: true, email: true, isActive: true },
    });
    if (!customer || !customer.isActive) {
      throw unauthorized('Mobile number is not registered.', 'MOBILE_NOT_REGISTERED');
    }

    const record = await prisma.otpVerification.findFirst({
      where: { mobile: normalized, purpose: 'CUSTOMER_LOGIN', verifiedAt: null, invalidatedAt: null },
      orderBy: { createdAt: 'desc' },
    });

    if (!record) {
      throw badRequest('No active OTP found. Please request a new OTP.', 'OTP_NOT_FOUND');
    }
    if (record.expiresAt.getTime() < Date.now()) {
      await prisma.otpVerification.update({
        where: { id: record.id },
        data: { invalidatedAt: new Date() },
      });
      throw badRequest('OTP has expired. Please request a new one.', 'OTP_EXPIRED');
    }
    if (record.attempts >= record.maxAttempts) {
      await prisma.otpVerification.update({
        where: { id: record.id },
        data: { invalidatedAt: new Date() },
      });
      throw tooManyRequests('Maximum verification attempts exceeded. Please request a new OTP.', 'OTP_MAX_ATTEMPTS');
    }

    const providedHash = sha256(`${normalized}:${body.otp}`);
    const match = timingSafeEqualHex(providedHash, record.otpHash);

    if (!match) {
      await prisma.otpVerification.update({
        where: { id: record.id },
        data: { attempts: { increment: 1 } },
      });
      const remaining = Math.max(0, record.maxAttempts - (record.attempts + 1));
      throw unauthorized(`Invalid OTP. ${remaining} attempt(s) remaining.`, 'OTP_INVALID');
    }

    await prisma.otpVerification.update({
      where: { id: record.id },
      data: { verifiedAt: new Date() },
    });

    const session = await prisma.userSession.create({
      data: {
        actorType: 'CUSTOMER',
        customerId: customer.id,
        refreshTokenHash: sha256(`${customer.id}:${Date.now()}:${Math.random()}`),
        ipAddress: req.ip,
        userAgent: req.get('user-agent') ?? null,
        expiresAt: new Date(Date.now() + REFRESH_TTL_MS),
      },
    });

    const refreshToken = signRefreshToken({
      sub: customer.id,
      actorType: 'CUSTOMER',
      sid: session.id,
    });

    await prisma.userSession.update({
      where: { id: session.id },
      data: { refreshTokenHash: sha256(refreshToken) },
    });

    const accessToken = signAccessToken({
      sub: customer.id,
      actorType: 'CUSTOMER',
      mobile: customer.mobile,
    });

    setRefreshCookie(res, refreshToken);

    await logAudit({
      actorType: 'CUSTOMER',
      actorId: customer.id,
      action: 'CUSTOMER_LOGIN',
      entityType: 'Customer',
      entityId: customer.id,
      ipAddress: req.ip,
    });

    res.json({
      success: true,
      accessToken,
      customer: {
        id: customer.id,
        fullName: customer.fullName,
        mobile: customer.mobile,
        email: customer.email,
      },
    });
  })
);

const customerBasicLoginSchema = z.object({
  fullName: z.string().trim().min(2).max(120),
  mobile: z.string().trim().min(10).max(16),
});

router.post(
  '/customer/login-basic',
  customerBasicLimiter,
  validateBody(customerBasicLoginSchema),
  asyncHandler(async (req, res) => {
    if (!env.ALLOW_CUSTOMER_NAME_MOBILE_LOGIN) {
      throw badRequest(
        'Name & Mobile sign-in is disabled. Please sign in with Mobile OTP.',
        'BASIC_LOGIN_DISABLED'
      );
    }

    const body = req.body as z.infer<typeof customerBasicLoginSchema>;
    const normalized = normalizeMobile(body.mobile);
    const submittedName = body.fullName.trim().replace(/\s+/g, ' ').toLowerCase();

    const customer = await prisma.customer.findUnique({
      where: { mobile: normalized },
      select: { id: true, fullName: true, mobile: true, email: true, isActive: true },
    });

    const storedName = customer?.fullName.trim().replace(/\s+/g, ' ').toLowerCase() ?? '';
    if (!customer || !customer.isActive || storedName !== submittedName) {
      // Uniform error avoids revealing whether mobile or name exists
      throw unauthorized(
        'Customer name and mobile number do not match a registered account.',
        'INVALID_CUSTOMER_CREDENTIALS'
      );
    }

    const session = await prisma.userSession.create({
      data: {
        actorType: 'CUSTOMER',
        customerId: customer.id,
        refreshTokenHash: sha256(`${customer.id}:${Date.now()}:${Math.random()}`),
        ipAddress: req.ip,
        userAgent: req.get('user-agent') ?? null,
        expiresAt: new Date(Date.now() + REFRESH_TTL_MS),
      },
    });

    const refreshToken = signRefreshToken({
      sub: customer.id,
      actorType: 'CUSTOMER',
      sid: session.id,
    });

    await prisma.userSession.update({
      where: { id: session.id },
      data: { refreshTokenHash: sha256(refreshToken) },
    });

    const accessToken = signAccessToken({
      sub: customer.id,
      actorType: 'CUSTOMER',
      mobile: customer.mobile,
    });

    setRefreshCookie(res, refreshToken);

    await logAudit({
      actorType: 'CUSTOMER',
      actorId: customer.id,
      action: 'CUSTOMER_LOGIN_BASIC',
      entityType: 'Customer',
      entityId: customer.id,
      ipAddress: req.ip,
    });

    res.json({
      success: true,
      accessToken,
      customer: {
        id: customer.id,
        fullName: customer.fullName,
        mobile: customer.mobile,
        email: customer.email,
      },
    });
  })
);

router.get(
  '/customer/me',
  requireCustomer,
  asyncHandler(async (req, res) => {
    const customer = await prisma.customer.findUnique({
      where: { id: req.auth!.sub },
      select: {
        id: true,
        customerCode: true,
        fullName: true,
        mobile: true,
        email: true,
        address: true,
        city: true,
        state: true,
        isActive: true,
      },
    });
    if (!customer || !customer.isActive) {
      throw unauthorized('Customer profile not active');
    }
    res.json({ success: true, customer });
  })
);

// ============================================================
// UNIFIED CURRENT SESSION (/api/auth/me)
// ============================================================

router.get(
  '/me',
  requireAuth,
  asyncHandler(async (req, res) => {
    if (req.auth!.actorType === 'ADMIN') {
      const user = await prisma.user.findUnique({
        where: { id: req.auth!.sub },
        include: {
          role: { include: { permissions: { include: { permission: true } } } },
          employee: { include: { branch: { select: { id: true, name: true, code: true } } } },
        },
      });
      if (!user || !user.isActive) throw unauthorized('Account no longer active');
      res.json({
        success: true,
        actorType: 'ADMIN',
        user: {
          id: user.id,
          username: user.username,
          fullName: user.fullName,
          email: user.email,
          role: user.role.name,
          roleDisplayName: user.role.displayName,
          permissions: user.role.permissions.map((rp) => rp.permission.code),
          branch: user.employee?.branch ?? null,
        },
      });
      return;
    }

    const customer = await prisma.customer.findUnique({
      where: { id: req.auth!.sub },
      select: {
        id: true,
        customerCode: true,
        fullName: true,
        mobile: true,
        email: true,
        address: true,
        city: true,
        state: true,
        isActive: true,
      },
    });
    if (!customer || !customer.isActive) throw unauthorized('Customer profile not active');
    res.json({
      success: true,
      actorType: 'CUSTOMER',
      customer,
    });
  })
);

// ============================================================
// SESSION REFRESH & LOGOUT
// ============================================================

router.post(
  '/refresh',
  asyncHandler(async (req, res) => {
    const rawRefresh = req.cookies?.[REFRESH_COOKIE] ?? req.body?.refreshToken;
    if (!rawRefresh || typeof rawRefresh !== 'string') {
      throw unauthorized('Refresh token missing', 'REFRESH_MISSING');
    }

    let payload;
    try {
      payload = verifyRefreshToken(rawRefresh);
    } catch {
      throw unauthorized('Invalid or expired refresh token', 'REFRESH_INVALID');
    }

    const session = await prisma.userSession.findUnique({ where: { id: payload.sid } });
    if (!session || session.revokedAt || session.expiresAt.getTime() < Date.now()) {
      throw unauthorized('Session revoked or expired', 'SESSION_EXPIRED');
    }
    if (!timingSafeEqualHex(sha256(rawRefresh), session.refreshTokenHash)) {
      throw unauthorized('Session token mismatch', 'SESSION_INVALID');
    }

    if (payload.actorType === 'ADMIN') {
      const user = await prisma.user.findUnique({
        where: { id: payload.sub },
        include: {
          role: { include: { permissions: { include: { permission: true } } } },
          employee: { include: { branch: { select: { id: true, code: true } } } },
        },
      });
      if (!user || !user.isActive) throw unauthorized('Account inactive');

      const accessToken = signAccessToken({
        sub: user.id,
        actorType: 'ADMIN',
        role: user.role.name,
        permissions: user.role.permissions.map((rp) => rp.permission.code),
        username: user.username,
        branchId: user.employee?.branch?.id ?? null,
        branchCode: user.employee?.branch?.code ?? null,
      });
      res.json({ success: true, accessToken, actorType: 'ADMIN' });
      return;
    }

    const customer = await prisma.customer.findUnique({ where: { id: payload.sub } });
    if (!customer || !customer.isActive) throw unauthorized('Customer inactive');

    const accessToken = signAccessToken({
      sub: customer.id,
      actorType: 'CUSTOMER',
      mobile: customer.mobile,
    });
    res.json({ success: true, accessToken, actorType: 'CUSTOMER' });
  })
);

router.post(
  '/logout',
  asyncHandler(async (req, res) => {
    const rawRefresh = req.cookies?.[REFRESH_COOKIE];
    if (rawRefresh && typeof rawRefresh === 'string') {
      await prisma.userSession.updateMany({
        where: { refreshTokenHash: sha256(rawRefresh) },
        data: { revokedAt: new Date() },
      });
    }
    res.clearCookie(REFRESH_COOKIE, { path: '/api/auth' });
    res.json({ success: true, message: 'Signed out successfully.' });
  })
);

export default router;
