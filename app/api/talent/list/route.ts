import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export const dynamic = 'force-dynamic'

const PAGE_SIZE_DEFAULT = 12
const PAGE_SIZE_MAX = 24

const clampNumber = (value: string | null, min: number, max: number): number | null => {
  if (!value) return null
  const parsed = Number(value)
  if (Number.isNaN(parsed)) return null
  return Math.min(Math.max(parsed, min), max)
}

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    const isAuthenticated = !!session
    const searchParams = request.nextUrl.searchParams
    const role = searchParams.get('role') || 'all'
    const search = searchParams.get('search')
    const city = searchParams.get('city')
    const position = searchParams.get('position')
    const level = searchParams.get('level')
    const availabilityStatus = searchParams.get('availabilityStatus')
    const availableOnly = searchParams.get('availableOnly') === 'true'
    const minHeight = clampNumber(searchParams.get('minHeight'), 140, 240)
    const maxHeight = clampNumber(searchParams.get('maxHeight'), 140, 240)
    const minAge = clampNumber(searchParams.get('minAge'), 10, 60)
    const maxAge = clampNumber(searchParams.get('maxAge'), 10, 60)
    const pageSize = Math.round(clampNumber(searchParams.get('pageSize'), 6, PAGE_SIZE_MAX) ?? PAGE_SIZE_DEFAULT)
    const requestedPage = Math.max(1, Math.round(clampNumber(searchParams.get('page'), 1, 1000) ?? 1))

    const includePlayers = role === 'all' || role === 'jugador'
    const includeCoachesBase = role === 'all' || role === 'entrenador'
    const hasPlayerSpecificFilter = !!(position || minHeight || maxHeight || minAge || maxAge || availabilityStatus || availableOnly)
    const includeCoaches = includeCoachesBase && !hasPlayerSpecificFilter

    const adultCutoff = new Date()
    adultCutoff.setFullYear(adultCutoff.getFullYear() - 18)

    let allProfiles: any[] = []

    if (includePlayers) {
      const playerWhere: any = {
        isPublic: true,
        profileCompletionPercentage: { gte: 50 },
        role: 'jugador'
      }

      if (search) {
        playerWhere.OR = [
          { fullName: { contains: search, mode: 'insensitive' } },
          { city: { contains: search, mode: 'insensitive' } }
        ]
      }

      if (city) {
        playerWhere.city = { contains: city, mode: 'insensitive' }
      }

      if (position) {
        playerWhere.position = { contains: position, mode: 'insensitive' }
      }

      if (level) {
        playerWhere.currentLevel = { contains: level, mode: 'insensitive' }
      }

      if (availableOnly) {
        playerWhere.availabilityStatus = { in: ['AVAILABLE', 'OPEN_TO_OFFERS'] }
      } else if (availabilityStatus && ['AVAILABLE', 'OPEN_TO_OFFERS', 'NOT_AVAILABLE'].includes(availabilityStatus)) {
        playerWhere.availabilityStatus = availabilityStatus
      }

      if (minHeight || maxHeight) {
        playerWhere.height = {
          ...(minHeight ? { gte: minHeight } : {}),
          ...(maxHeight ? { lte: maxHeight } : {})
        }
      }

      if (minAge || maxAge) {
        const today = new Date()
        const birthDateFilter: { gte?: Date; lte?: Date } = {}

        if (maxAge) {
          const minBirthDate = new Date(today)
          minBirthDate.setFullYear(today.getFullYear() - maxAge)
          birthDateFilter.gte = minBirthDate
        }

        if (minAge) {
          const maxBirthDate = new Date(today)
          maxBirthDate.setFullYear(today.getFullYear() - minAge)
          birthDateFilter.lte = maxBirthDate
        }

        playerWhere.birthDate = birthDateFilter
      }

      // Sin sesion solo se listan mayores de edad con edad conocida: un
      // birthDate nulo no cumple el filtro, asi que tambien queda fuera.
      if (!isAuthenticated) {
        playerWhere.birthDate = {
          ...(playerWhere.birthDate ?? {}),
          lte: playerWhere.birthDate?.lte && playerWhere.birthDate.lte < adultCutoff
            ? playerWhere.birthDate.lte
            : adultCutoff
        }
      }

      const playerProfiles = await prisma.talentProfile.findMany({
        where: playerWhere,
        include: {
          user: {
            select: {
              id: true,
              image: true,
              planType: true
            }
          }
        },
        orderBy: { createdAt: 'desc' },
        take: 200
      })

      allProfiles.push(...playerProfiles.map((p) => ({
        id: p.id,
        fullName: p.fullName,
        role: 'jugador',
        city: p.city,
        country: p.country,
        position: p.position,
        height: p.height,
        weight: p.weight,
        bio: p.bio,
        verified: p.verified,
        availabilityStatus: p.availabilityStatus,
        availableFrom: p.availableFrom,
        birthDate: p.birthDate,
        currentLevel: p.currentLevel,
        createdAt: p.createdAt,
        profileCompletionPercentage: p.profileCompletionPercentage,
        user: p.user
      })))
    }

    if (includeCoaches) {
      const coachWhere: any = {
        isPublic: true,
        profileCompletionPercentage: { gte: 50 }
      }

      if (search) {
        coachWhere.OR = [
          { fullName: { contains: search, mode: 'insensitive' } },
          { city: { contains: search, mode: 'insensitive' } }
        ]
      }

      if (city) {
        coachWhere.city = { contains: city, mode: 'insensitive' }
      }

      if (level) {
        coachWhere.currentLevel = { contains: level, mode: 'insensitive' }
      }

      // Misma regla que con los jugadores: sin edad conocida o menor, no se muestra a anonimos.
      if (!isAuthenticated) {
        // Solo hay el anio de nacimiento: -19 garantiza que ya cumplio 18.
        coachWhere.birthYear = { lte: adultCutoff.getFullYear() - 1 }
      }

      const coachProfiles = await prisma.coachProfile.findMany({
        where: coachWhere,
        include: {
          user: {
            select: {
              id: true,
              image: true,
              planType: true,
              verified: true
            }
          }
        },
        orderBy: { createdAt: 'desc' },
        take: 200
      })

      allProfiles.push(...coachProfiles.map((c) => ({
        id: c.id,
        fullName: c.fullName,
        role: 'entrenador',
        city: c.city,
        country: null,
        position: c.currentLevel || null,
        height: null,
        weight: null,
        bio: c.bio,
        verified: c.user.verified,
        availabilityStatus: null,
        availableFrom: null,
        birthDate: c.birthYear ? new Date(`${c.birthYear}-01-01`) : null,
        currentLevel: c.currentLevel,
        createdAt: c.createdAt,
        profileCompletionPercentage: c.profileCompletionPercentage,
        user: c.user
      })))
    }

    allProfiles.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())

    const total = allProfiles.length
    const totalPages = Math.max(1, Math.ceil(total / pageSize))
    const page = Math.min(requestedPage, totalPages)

    // Sin sesion solo se ve la primera pagina; el resto queda tras el registro.
    const locked = !isAuthenticated && page > 1
    const start = (page - 1) * pageSize
    const pageProfiles = locked ? [] : allProfiles.slice(start, start + pageSize)

    return NextResponse.json({
      profiles: pageProfiles,
      total,
      page,
      pageSize,
      totalPages,
      locked
    })
  } catch (error) {
    console.error('Error fetching talent profiles:', error)
    return NextResponse.json({ message: 'Error interno del servidor' }, { status: 500 })
  }
}
