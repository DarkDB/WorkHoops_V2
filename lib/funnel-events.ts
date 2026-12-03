import { prisma } from '@/lib/prisma'
import logger from '@/lib/logger'
import { cookies } from 'next/headers'
import { REF_COOKIE, sanitizeRef } from '@/lib/referral'

type FunnelEventName =
  | 'profile_created'
  | 'availability_enabled'
  | 'talent_shortlisted'
  | 'talent_contacted'
  | 'invitation_sent'
  | 'application_sent'
  | 'ref_landing'
  | 'user_registered'
  | 'opportunity_published'

// Etiqueta de campana recordada en la cookie (solo existe si la persona acepto
// las cookies opcionales). Fuera de una peticion no hay cookies: se ignora.
function readRefCookie(): string | null {
  try {
    return sanitizeRef(cookies().get(REF_COOKIE)?.value)
  } catch {
    return null
  }
}

interface TrackFunnelEventParams {
  eventName: FunnelEventName
  userId?: string | null
  role?: string | null
  metadata?: Record<string, unknown>
}

export async function trackFunnelEvent({
  eventName,
  userId,
  role,
  metadata
}: TrackFunnelEventParams) {
  try {
    const ref = readRefCookie()
    const fullMetadata = ref && !(metadata && 'ref' in metadata) ? { ...metadata, ref } : metadata

    await (prisma as any).funnelEvent.create({
      data: {
        eventName,
        userId: userId || null,
        role: role || null,
        metadata: fullMetadata ? JSON.stringify(fullMetadata) : null
      }
    })
  } catch (error) {
    logger.error({ err: error, eventName }, '[FUNNEL] Failed to track event')
  }
}
