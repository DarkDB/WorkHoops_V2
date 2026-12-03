import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { verifyUnsubscribeToken } from '@/lib/email-unsubscribe'
import { SITE_URL } from '@/lib/site-url'

export const dynamic = 'force-dynamic'

async function disable(token: string | null) {
  const verified = verifyUnsubscribeToken(token)
  if (!verified) return false

  await prisma.emailPreference.upsert({
    where: { userId_category: { userId: verified.userId, category: verified.category } },
    update: { enabled: false },
    create: { userId: verified.userId, category: verified.category, enabled: false, frequency: 'immediate' }
  })
  return true
}

// Un GET nunca da de baja: los antivirus y las previsualizaciones de enlaces
// abren los correos y lo harian sin querer. Solo lleva a la pagina de confirmacion.
export async function GET(request: NextRequest) {
  const token = new URL(request.url).searchParams.get('t')
  const target = new URL(`${SITE_URL}/baja-correos`)
  if (token) target.searchParams.set('t', token)
  return NextResponse.redirect(target, 303)
}

// POST sirve a la baja con un clic de Gmail y Apple Mail (RFC 8058) y al boton
// de la pagina de confirmacion.
export async function POST(request: NextRequest) {
  const token = new URL(request.url).searchParams.get('t')

  try {
    const ok = await disable(token)
    // El boton de la pagina manda from=page; la baja con un clic de Gmail no.
    const form = await request.formData().catch(() => null)
    const fromPage = form?.get('from') === 'page'

    if (!ok) {
      return fromPage
        ? NextResponse.redirect(new URL(`${SITE_URL}/baja-correos?error=1`), 303)
        : NextResponse.json({ message: 'Enlace no válido' }, { status: 400 })
    }

    return fromPage
      ? NextResponse.redirect(new URL(`${SITE_URL}/baja-correos?hecho=1&t=${encodeURIComponent(token as string)}`), 303)
      : NextResponse.json({ ok: true })
  } catch (error) {
    console.error('Error unsubscribing from emails:', error)
    return NextResponse.json({ message: 'Error interno del servidor' }, { status: 500 })
  }
}
