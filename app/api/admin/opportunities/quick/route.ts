import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { revalidatePath } from 'next/cache'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { SITE_URL } from '@/lib/site-url'
import {
  composeDescription,
  computeDeadline,
  pickUniqueSlug,
  quickOfferSchema
} from '@/lib/quick-offer'

export const dynamic = 'force-dynamic'

// POST /api/admin/opportunities/quick
// Convierte el anuncio que un club ha publicado en sus redes en una oferta
// publicada, con fecha de caducidad (30 dias por defecto).
export async function POST(request: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Authentication required' }, { status: 401 })
  }
  if (session.user.role !== 'admin') {
    return NextResponse.json({ error: 'Admin access required' }, { status: 403 })
  }

  const body = await request.json().catch(() => null)
  const parsed = quickOfferSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Datos invalidos', details: parsed.error.errors.map((e) => `${e.path.join('.')}: ${e.message}`) },
      { status: 400 }
    )
  }
  const input = parsed.data

  const contactEmail = input.contactEmail || session.user.email
  if (!contactEmail) {
    return NextResponse.json({ error: 'Falta un email de contacto' }, { status: 400 })
  }

  const slug = await pickUniqueSlug(`${input.title} ${input.city}`, async (candidate) =>
    !!(await prisma.opportunity.findUnique({ where: { slug: candidate }, select: { id: true } }))
  )

  const now = new Date()
  const opportunity = await prisma.opportunity.create({
    data: {
      title: input.title,
      slug,
      description: composeDescription(input),
      type: input.type,
      level: input.level,
      status: 'publicada',
      city: input.city,
      country: 'España',
      contactEmail,
      applicationUrl: input.sourceUrl || null,
      tags: 'fuente:redes',
      deadline: computeDeadline(now, input.validDays),
      publishedAt: now,
      authorId: session.user.id
    },
    select: { id: true, slug: true, deadline: true }
  })

  revalidatePath('/oportunidades')

  return NextResponse.json(
    { success: true, id: opportunity.id, deadline: opportunity.deadline, url: `${SITE_URL}/oportunidades/${opportunity.slug}` },
    { status: 201 }
  )
}
