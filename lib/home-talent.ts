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
}

type Candidate = HomeTalent & {
  createdAt: Date
  bio: string | null
  birthDate: Date | null
}

// Mismos criterios que /api/talent/list: solo perfiles publicos y con al menos
// la mitad del perfil relleno.
const PUBLIC_FILTER = {
  isPublic: true,
  profileCompletionPercentage: { gte: 50 },
}

const MIN_AGE_FOR_HOMEPAGE = 18

function ageFrom(date: Date | null): number | null {
  if (!date) return null
  const diff = Date.now() - date.getTime()
  return Math.floor(diff / (365.25 * 24 * 60 * 60 * 1000))
}

function hasFullName(name: string): boolean {
  return name.trim().split(/\s+/).filter(Boolean).length >= 2
}

// La home es el escaparate: un club juzga la plataforma entera por estas seis
// tarjetas. El orden por fecha subia lo ultimo registrado, apodos incluidos.
function showcaseScore(c: Candidate): number {
  let score = 0
  if (c.verified) score += 4
  if ((c.bio || '').trim().length >= 80) score += 2
  if (hasFullName(c.fullName)) score += 2
  if (c.currentLevel) score += 1
  if (c.city) score += 1
  if (c.role === 'jugador' && c.height) score += 1
  return score
}

// Un perfil solo sale en portada si se sostiene solo: nombre real y algo que
// contar. Sigue estando en /talento/perfiles, que es el listado completo.
function meetsShowcaseBar(c: Candidate): boolean {
  if (!hasFullName(c.fullName)) return false
  if (!c.currentLevel) return false

  // Fuera los menores: su ficha lleva ciudad, altura y peso, y la portada es
  // la pagina mas expuesta del sitio.
  const age = ageFrom(c.birthDate)
  if (c.role === 'jugador' && (age === null || age < MIN_AGE_FOR_HOMEPAGE)) return false

  return true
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
          bio: true,
          birthDate: true,
        },
        orderBy: { createdAt: 'desc' },
        take: 100,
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
          bio: true,
        },
        orderBy: { createdAt: 'desc' },
        take: 100,
      }),
      prisma.talentProfile.count({ where: { ...PUBLIC_FILTER, role: 'jugador' } }),
      prisma.coachProfile.count({ where: PUBLIC_FILTER }),
    ])

    const candidates: Candidate[] = [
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
        bio: p.bio,
        birthDate: p.birthDate,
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
        bio: c.bio,
        birthDate: null,
      })),
    ]

    const profiles = candidates
      .filter(meetsShowcaseBar)
      .sort((a, b) => {
        const diff = showcaseScore(b) - showcaseScore(a)
        return diff !== 0 ? diff : b.createdAt.getTime() - a.createdAt.getTime()
      })
      .slice(0, limit)
      .map(({ createdAt, bio, birthDate, ...profile }) => profile)

    return { profiles, total: playersTotal + coachesTotal }
  } catch (error) {
    console.error('Error fetching home talent:', error)
    return { profiles: [], total: 0 }
  }
}
