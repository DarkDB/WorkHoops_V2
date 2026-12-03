import { NextRequest, NextResponse } from 'next/server'
import { rateLimitByIP } from '@/lib/rate-limit'
import { trackFunnelEvent } from '@/lib/funnel-events'
import { REF_COOKIE, REF_COOKIE_MAX_AGE_SECONDS, sanitizeRef } from '@/lib/referral'

export const dynamic = 'force-dynamic'

// Cuenta una visita que llega por un enlace con ?ref=. No guarda IP ni
// identifica a nadie; la cookie solo se pone si la persona acepto las opcionales.
export async function POST(request: NextRequest) {
  const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown'
  const limit = await rateLimitByIP(`ref:${ip}`, 20, 60 * 60 * 1000)
  if (!limit.success) {
    return NextResponse.json({ ok: false }, { status: 429 })
  }

  const body = await request.json().catch(() => null)
  const ref = sanitizeRef(body?.ref)
  if (!ref) {
    return NextResponse.json({ ok: false }, { status: 400 })
  }

  const path = typeof body?.path === 'string' && body.path.startsWith('/') ? body.path.slice(0, 120) : '/'
  const persist = body?.persist === true
  const alreadyCounted = request.cookies.get(REF_COOKIE)?.value === ref

  if (!alreadyCounted) {
    await trackFunnelEvent({ eventName: 'ref_landing', metadata: { ref, path } })
  }

  const response = NextResponse.json({ ok: true })
  if (persist) {
    response.cookies.set(REF_COOKIE, ref, {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      maxAge: REF_COOKIE_MAX_AGE_SECONDS,
      path: '/'
    })
  }
  return response
}
