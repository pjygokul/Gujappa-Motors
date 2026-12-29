import { Router } from 'express';
import { prisma } from '../config/prisma';
import { env } from '../config/env';
import { asyncHandler } from '../middleware/errorHandler';

const router = Router();

router.get(
  '/health',
  asyncHandler(async (_req, res) => {
    let dbStatus: 'ok' | 'unreachable' = 'ok';
    try {
      await prisma.$queryRaw`SELECT 1`;
    } catch {
      dbStatus = 'unreachable';
    }
    const isHealthy = dbStatus === 'ok';
    res.status(isHealthy ? 200 : 503).json({
      success: isHealthy,
      status: isHealthy ? 'ok' : 'degraded',
      service: 'gujappa-platform-api',
      environment: env.NODE_ENV,
      database: dbStatus,
      timestamp: new Date().toISOString(),
    });
  })
);

router.get(
  '/branches',
  asyncHandler(async (_req, res) => {
    const branches = await prisma.branch.findMany({
      where: { isActive: true },
      include: { vertical: true },
      orderBy: { vertical: { sortOrder: 'asc' } },
    });
    res.json({ success: true, data: branches });
  })
);

router.get(
  '/verticals',
  asyncHandler(async (_req, res) => {
    const verticals = await prisma.businessVertical.findMany({
      where: { isActive: true },
      include: {
        branches: { where: { isActive: true } },
        services: { where: { isActive: true }, orderBy: { category: 'asc' } },
      },
      orderBy: { sortOrder: 'asc' },
    });
    res.json({ success: true, data: verticals });
  })
);

export default router;
