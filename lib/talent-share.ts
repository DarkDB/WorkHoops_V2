import { cache } from 'react'
import { prisma } from '@/lib/prisma'

const ADULT_AGE = 18

export type ShareProfile = {
  id: string
  role: 'jugador' | 'entrenador'
  fullName: string
  city: string | null
  position: string | null
  currentLevel: string | null
  height: number | null
  verified: boolean
  /** Solo es true si la edad consta y es de 18 o mas. */
  adult: boolean
}

function ageFrom(birthDate: Date | null, birthYear: number | null): number | null {
  if (birthDate) {
    const now = new Date()
    let age = now.getFullYear() - birthDate.getFullYear()
    const m = now.getMonth() - birthDate.getMonth()
    if (m < 0 || (m === 0 && now.getDate() < birthDate.getDate())) age--
    return age
  }
  if (birthYear) return new Date().getFullYear() - birthYear
  return null
}

/**
 * Lo minimo que se publica fuera de la web (titulo, descripcion, imagen,
 * indexacion). Sin edad conocida se trata como menor: la privacidad es el
 * valor por defecto y la edad la decide el dato, no la suposicion.
 */
export const getShareProfile = cache(async (id: string): Promise<ShareProfile | null> => {
  const player = await prisma.talentProfile.findUnique({
    where: { id },
    select: {
      id: true, fullName: true, city: true, position: true, currentLevel: true,
      height: true, verified: true, isPublic: true, birthDate: true,
    },
  })
  if (player) {
    if (!player.isPublic) return null
    const age = ageFrom(player.birthDate, null)
    return {
      id: player.id, role: 'jugador', fullName: player.fullName, city: player.city,
      position: player.position, currentLevel: player.currentLevel, height: player.height,
      verified: player.verified, adult: age !== null && age >= ADULT_AGE,
    }
  }

  const coach = await prisma.coachProfile.findUnique({
    where: { id },
    select: {
      id: true, fullName: true, city: true, currentLevel: true, isPublic: true,
      birthYear: true, user: { select: { verified: true } },
    },
  })
  if (!coach || !coach.isPublic) return null
  const age = ageFrom(null, coach.birthYear)
  return {
    id: coach.id, role: 'entrenador', fullName: coach.fullName, city: coach.city,
    position: null, currentLevel: coach.currentLevel, height: null,
    verified: coach.user.verified, adult: age !== null && age >= ADULT_AGE,
  }
})
