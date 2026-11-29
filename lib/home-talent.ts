import { prisma } from '@/lib/prisma'

export type HomeTalent = {
  id: string
  fullName: string
  role: 'jugador' | 'entrenador'
  city: string | null
  position: string | null
  currentLevel: string | null
  height: number | null
  availabilityStatus: string | null
  verified: boolean
  createdAt: Date
}

// Mismos criterios que /api/talent/list: solo perfiles publicos y con al menos
// la mitad del perfil relleno. Lo que se ve en la home es lo mismo que un club
// encontraria al entrar en /talento/perfiles.
const PUBLIC_FILTER = {
  isPublic: true,
  profileCompletionPercentage: { gte: 50 },
}

export async function getHomeTalent(limit = 6): Promise<{ profiles: HomeTalent[]; total: number }> {
  try {
    const [players, coaches, playersTotal, coachesTotal] = await Promise.all([
      prisma.talentProfile.findMany({
        where: { ...PUBLIC_FILTER, role: 'jugador' },
        select: {
          id: true,
          fullName: true,
          city: true,
          position: true,
          currentLevel: true,
          height: true,
          availabilityStatus: true,
          verified: true,
          createdAt: true,
        },
        orderBy: { createdAt: 'desc' },
        take: limit,
      }),
      prisma.coachProfile.findMany({
        where: PUBLIC_FILTER,
        select: {
          id: true,
          fullName: true,
          city: true,
          currentLevel: true,
          verified: true,
          createdAt: true,
        },
        orderBy: { createdAt: 'desc' },
        take: limit,
      }),
      prisma.talentProfile.count({ where: { ...PUBLIC_FILTER, role: 'jugador' } }),
      prisma.coachProfile.count({ where: PUBLIC_FILTER }),
    ])

    const profiles: HomeTalent[] = [
      ...players.map((p) => ({
        id: p.id,
        fullName: p.fullName,
        role: 'jugador' as const,
        city: p.city,
        position: p.position,
        currentLevel: p.currentLevel,
        height: p.height,
        availabilityStatus: p.availabilityStatus as string | null,
        verified: p.verified,
        createdAt: p.createdAt,
      })),
      ...coaches.map((c) => ({
        id: c.id,
        fullName: c.fullName,
        role: 'entrenador' as const,
        city: c.city,
        position: null,
        currentLevel: c.currentLevel,
        height: null,
        availabilityStatus: null,
        verified: c.verified,
        createdAt: c.createdAt,
      })),
    ]
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
      .slice(0, limit)

    return { profiles, total: playersTotal + coachesTotal }
  } catch (error) {
    console.error('Error fetching home talent:', error)
    return { profiles: [], total: 0 }
  }
}
