import { Prisma, SessionActorType } from '@prisma/client';
import { prisma } from '../config/prisma';

export async function logAudit(params: {
  actorType: SessionActorType;
  actorId?: string | null;
  userId?: string | null;
  action: string;
  entityType: string;
  entityId?: string | null;
  metadata?: Prisma.InputJsonValue;
  ipAddress?: string | null;
}): Promise<void> {
  try {
    await prisma.auditLog.create({
      data: {
        actorType: params.actorType,
        actorId: params.actorId ?? null,
        userId: params.userId ?? null,
        action: params.action,
        entityType: params.entityType,
        entityId: params.entityId ?? null,
        metadata: params.metadata ?? Prisma.JsonNull,
        ipAddress: params.ipAddress ?? null,
      },
    });
  } catch (err) {
    // Do not crash business mutations if audit logging fails transiently
    console.error('[AuditLog] Failed to record audit event:', err);
  }
}
