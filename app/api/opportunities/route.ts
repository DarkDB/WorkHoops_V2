import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth/next'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'
import { resolveEntitlements } from '@/lib/entitlements'
import { trackFunnelEvent } from '@/lib/funnel-events'

export const dynamic = 'force-dynamic'

const opportunityCreateSchema = z.object({
  title: z.string().min(5, 'El título debe tener al menos 5 caracteres'),
  type: z.string().min(1, 'El tipo es requerido'),
  level: z.string().min(1, 'El nivel es requerido'),
  description: z.string().min(20, 'La descripción debe tener al menos 20 caracteres'),
  city: z.string().min(1, 'La ciudad es requerida'),
  country: z.string().default('España'),
  deadline: z.string().optional().or(z.literal('')),
  startDate: z.string().optional().or(z.literal('')),
  remunerationMin: z.string().optional().or(z.literal('')),
  remunerationMax: z.string().optional().or(z.literal('')),
  remunerationType: z.string().default('mensual'),
  contactEmail: z.string().email('Email de contacto inválido'),
  contactPhone: z.string().optional().or(z.literal('')),
  applicationUrl: z.string().url().optional().or(z.literal('')),
  benefits: z.string().optional().or(z.literal('')),
  featured: z.boolean().default(false)
})

function getPublicPositionSummary(tags: string | null): string | null {
  if (!tags) return null

  const positionTag = tags
    .split(',')
    .map((tag) => tag.trim())
    .find((tag) => tag.toLowerCase().startsWith('posición:'))

  return positionTag?.slice('posición:'.length).trim() || null
}

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    const searchParams = request.nextUrl.searchParams
    const page = Math.max(1, parseInt(searchParams.get('page') || '1'))
    const limit = 12
    const skip = (page - 1) * limit

    const where = {
      status: 'publicada' as const,
      publishedAt: { not: null },
    }
    const queryOptions = {
      where,
      orderBy: { publishedAt: 'desc' as const },
      skip,
      take: limit,
    }

    const opportunities = session?.user?.id
      ? await prisma.opportunity.findMany({
          ...queryOptions,
          include: {
            organization: {
              select: {
                name: true,
                verified: true,
              }
            },
            author: {
              select: {
                name: true,
              }
            },
            _count: {
              select: {
                applications: true,
                favorites: true,
              }
            }
          },
        })
      : (await prisma.opportunity.findMany({
          ...queryOptions,
          select: {
            id: true,
            slug: true,
            title: true,
            type: true,
            level: true,
            city: true,
            country: true,
            modality: true,
            publishedAt: true,
            benefits: true,
            tags: true,
          },
        })).map(({ benefits, tags, ...opportunity }) => ({
          ...opportunity,
          teaser: {
            hasAccommodation: benefits?.toLowerCase().includes('alojamiento') || false,
            hasCompensation: benefits?.toLowerCase().includes('gratificaci') || false,
            position: getPublicPositionSummary(tags),
          },
        }))

    const total = await prisma.opportunity.count({
      where,
    })

    return NextResponse.json({
      opportunities,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      }
    })

  } catch (error) {
    console.error('Error fetching opportunities:', error)
    return NextResponse.json(
      { message: 'Error fetching opportunities', error: error.message },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session || !session.user) {
      return NextResponse.json(
        { message: 'No autorizado. Debes iniciar sesión.' },
        { status: 401 }
      )
    }

    if (session.user.role !== 'club' && session.user.role !== 'agencia' && session.user.role !== 'admin') {
      return NextResponse.json(
        { message: 'Solo clubes y agencias pueden publicar oportunidades.' },
        { status: 403 }
      )
    }

    const body = await request.json()
    console.log('Received opportunity data:', JSON.stringify(body, null, 2))
    
    const validatedData = opportunityCreateSchema.parse(body)

    // Get user's plan type from database
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { planType: true }
    })

    const userPlanType = user?.planType || null
    const entitlements = resolveEntitlements(session.user.role, userPlanType)
    console.log('User plan type:', userPlanType, 'tier:', entitlements.tier)

    // Get user's current opportunities count
    const userOpportunities = await prisma.opportunity.count({
      where: {
        authorId: session.user.id,
        status: { in: ['borrador', 'publicada'] }
      }
    })

    console.log('User has', userOpportunities, 'opportunities, plan:', userPlanType)

    if (!entitlements.canPublishOpportunities) {
      return NextResponse.json(
        { message: 'Tu plan actual no permite publicar oportunidades.' },
        { status: 403 }
      )
    }

    if (userOpportunities >= entitlements.maxActiveOpportunities) {
      return NextResponse.json(
        {
          message: `Has alcanzado el límite de ${entitlements.maxActiveOpportunities} ofertas activas para tu plan.`
        },
        { status: 403 }
      )
    }

    // Get or create organization for the user
    let organization = await prisma.organization.findFirst({
      where: { ownerId: session.user.id }
    })

    if (!organization) {
      // Create a default organization
      const orgName = session.user.name || 'Mi Organización'
      organization = await prisma.organization.create({
        data: {
          name: orgName,
          slug: orgName.toLowerCase().replace(/[^a-z0-9]+/g, '-') + '-' + Date.now(),
          ownerId: session.user.id,
          description: 'Organización creada automáticamente'
        }
      })
    }

    // Mapeo de niveles del formulario a valores de Prisma
    const levelMap: Record<string, string> = {
      'acb': 'profesional',
      'primera_feb': 'profesional',
      'segunda_feb': 'semi_profesional',
      'tercera_feb': 'semi_profesional',
      'autonomica': 'semi_profesional',
      'provincial': 'amateur',
      'cantera': 'cantera',
      'amateur': 'amateur',
      'semipro': 'semi_profesional',
      'semi_pro': 'semi_profesional',
      'semi_profesional': 'semi_profesional',
      'profesional': 'profesional',
      'juvenil': 'cantera',
      'infantil': 'cantera',
    }
    
    console.log('Original level from form:', validatedData.level)
    const mappedLevel = levelMap[validatedData.level] || validatedData.level
    console.log('Mapped level for DB:', mappedLevel)
    
    if (!['amateur', 'semi_profesional', 'profesional', 'cantera'].includes(mappedLevel)) {
      console.error('Invalid mapped level:', mappedLevel, 'Original:', validatedData.level)
      return NextResponse.json(
        { 
          error: 'Nivel no válido',
          message: `El nivel "${validatedData.level}" no pudo ser mapeado correctamente.`
        },
        { status: 400 }
      )
    }

    const requiresReview = entitlements.requiresOpportunityReview

    // Create opportunity
    const opportunity = await prisma.opportunity.create({
      data: {
        title: validatedData.title,
        slug: validatedData.title.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
        type: validatedData.type as any,
        level: mappedLevel as any,
        description: validatedData.description,
        city: validatedData.city,
        country: validatedData.country,
        deadline: validatedData.deadline ? new Date(validatedData.deadline) : null,
        startDate: validatedData.startDate ? new Date(validatedData.startDate) : null,
        remunerationMin: validatedData.remunerationMin ? parseInt(validatedData.remunerationMin) : null,
        remunerationMax: validatedData.remunerationMax ? parseInt(validatedData.remunerationMax) : null,
        remunerationType: validatedData.remunerationType,
        contactEmail: validatedData.contactEmail,
        contactPhone: validatedData.contactPhone || null,
        applicationUrl: validatedData.applicationUrl || null,
        benefits: validatedData.benefits || null,
        status: (requiresReview ? 'borrador' : 'publicada') as any,
        publishedAt: requiresReview ? null : new Date(),
        authorId: session.user.id,
        organizationId: organization.id
      }
    })

    await trackFunnelEvent({
      eventName: 'opportunity_published',
      userId: session.user.id,
      role: session.user.role,
      metadata: { opportunityId: opportunity.id, status: opportunity.status }
    })

    return NextResponse.json({
      success: true,
      message: requiresReview
        ? 'Oportunidad creada. Está pendiente de revisión.'
        : 'Oportunidad publicada exitosamente.',
      opportunity
    }, { status: 201 })

  } catch (error) {
    if (error instanceof z.ZodError) {
      console.error('Validation errors:', error.errors)
      return NextResponse.json(
        { 
          message: 'Datos inválidos', 
          errors: error.errors,
          details: error.errors.map(e => `${e.path.join('.')}: ${e.message}`)
        },
        { status: 400 }
      )
    }

    console.error('Error creating opportunity:', error)
    return NextResponse.json(
      { message: 'Error al crear oportunidad', error: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
}
