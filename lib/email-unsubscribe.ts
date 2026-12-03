import { createHmac, timingSafeEqual } from 'node:crypto'
import { SITE_URL } from '@/lib/site-url'

// Categorias que se pueden dejar con un solo clic desde el propio correo.
// Los correos de cuenta (codigos, pagos, candidaturas) no entran aqui.
export const UNSUBSCRIBABLE_CATEGORIES = {
  talent_nudges: 'los recordatorios de invitaciones de clubes',
  club_nudges: 'los recordatorios de tareas pendientes del club',
  club_digest: 'el resumen semanal del club',
  onboarding: 'los correos de primeros pasos'
} as const

export type UnsubscribableCategory = keyof typeof UNSUBSCRIBABLE_CATEGORIES

export function isUnsubscribableCategory(value: string): value is UnsubscribableCategory {
  return Object.prototype.hasOwnProperty.call(UNSUBSCRIBABLE_CATEGORIES, value)
}

function sign(payload: string): string | null {
  const secret = process.env.NEXTAUTH_SECRET
  if (!secret) return null
  return createHmac('sha256', secret).update(`unsubscribe:${payload}`).digest('base64url')
}

// El enlace no caduca: darse de baja siempre debe funcionar.
export function createUnsubscribeToken(userId: string, category: UnsubscribableCategory): string | null {
  const payload = Buffer.from(`${userId}|${category}`).toString('base64url')
  const signature = sign(payload)
  return signature ? `${payload}.${signature}` : null
}

export function verifyUnsubscribeToken(token: string | null | undefined): { userId: string; category: UnsubscribableCategory } | null {
  if (!token) return null

  const [payload, signature, ...rest] = token.split('.')
  if (!payload || !signature || rest.length > 0) return null

  const expected = sign(payload)
  if (!expected) return null

  const received = Buffer.from(signature)
  const wanted = Buffer.from(expected)
  if (received.length !== wanted.length || !timingSafeEqual(received, wanted)) return null

  const [userId, category, ...extra] = Buffer.from(payload, 'base64url').toString('utf8').split('|')
  if (!userId || !category || extra.length > 0 || !isUnsubscribableCategory(category)) return null

  return { userId, category }
}

export interface UnsubscribeLinks {
  // Pagina con boton de confirmar: la que ve una persona al pulsar el pie.
  pageUrl: string
  // Destino de la baja con un clic (RFC 8058) que usan Gmail y Apple Mail.
  oneClickUrl: string
}

export function getUnsubscribeLinks(userId: string, category: UnsubscribableCategory): UnsubscribeLinks | null {
  const token = createUnsubscribeToken(userId, category)
  if (!token) return null

  const encoded = encodeURIComponent(token)
  return {
    pageUrl: `${SITE_URL}/baja-correos?t=${encoded}`,
    oneClickUrl: `${SITE_URL}/api/email/unsubscribe?t=${encoded}`
  }
}

export function unsubscribeHeaders(links?: UnsubscribeLinks | null): Record<string, string> | undefined {
  if (!links) return undefined
  return {
    'List-Unsubscribe': `<${links.oneClickUrl}>`,
    'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click'
  }
}
