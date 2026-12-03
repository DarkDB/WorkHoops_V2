import type { Metadata } from 'next'
import { notFound, redirect } from 'next/navigation'
import { getServerSession } from 'next-auth/next'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { Navbar } from '@/components/shared/Navbar'
import { ProfileViewTracker } from '@/components/public-profile/ProfileViewTracker'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { 
  ArrowLeft,
  MapPin,
  Calendar,
  Ruler,
  Weight,
  CheckCircle,
  Youtube,
  Instagram,
  Mail,
  Activity,
  Target,
  Globe,
  Briefcase,
  Award,
  TrendingUp,
  Video
} from 'lucide-react'
import Link from 'next/link'
import ContactButton from './ContactButton'
import ClubRecruitmentActions from '@/components/talent/ClubRecruitmentActions'
import { formatLocation, toValidDate } from '@/lib/utils'
import { getShareProfile } from '@/lib/talent-share'
import { SITE_URL } from '@/lib/site-url'
import { positionLabel } from '@/components/talent/TalentBill'
import { euPassportLabel, relocationPreferenceLabel } from '@/lib/recruiting-preferences'

interface PageProps {
  params: {
    id: string
  }
}


export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const profile = await getShareProfile(params.id)
  if (!profile) return { title: 'Ficha no disponible | WorkHoops', robots: { index: false, follow: false } }

  const url = `${SITE_URL}/talento/perfiles/${profile.id}`

  // Menores o edad sin constar: ni nombre, ni imagen, ni indexacion.
  if (!profile.adult) {
    return {
      title: 'Ficha de talento | WorkHoops',
      description: 'Ficha de talento en WorkHoops, el escaparate del baloncesto español.',
      robots: { index: false, follow: false },
      openGraph: { title: 'Ficha de talento | WorkHoops', url },
      twitter: { card: 'summary_large_image', title: 'Ficha de talento | WorkHoops' },
    }
  }

  const role = profile.role === 'jugador' ? positionLabel(profile.position) || 'Jugador' : 'Entrenador'
  const parts = [role, profile.height ? `${profile.height} cm` : null, profile.city, profile.currentLevel].filter(Boolean)
  const title = `${profile.fullName} · ${parts.slice(0, 3).join(' · ')} | WorkHoops`
  const description = `Ficha de ${profile.fullName} en WorkHoops: ${parts.join(', ')}. Mira su perfil completo y contacta.`
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { title, description, url, type: 'profile' },
    twitter: { card: 'summary_large_image', title, description },
  }
}

export default async function TalentProfileDetailPage({ params }: PageProps) {
  const session = await getServerSession(authOptions)
  
  // Try to find in TalentProfile first (players)
  const talentProfile = await prisma.talentProfile.findUnique({
    where: { id: params.id },
    include: {
      user: {
        select: {
          id: true,
          email: true,
          image: true
        }
      },
      playerSkills: true
    }
  })

  // If not found, try CoachProfile
  const coachProfile = !talentProfile ? await prisma.coachProfile.findUnique({
    where: { id: params.id },
    include: {
      user: {
        select: {
          id: true,
          email: true,
          image: true
        }
      }
    }
  }) : null

  // If neither found or not public, return 404
  if (!talentProfile && !coachProfile) {
    notFound()
  }

  if (talentProfile && !talentProfile.isPublic) {
    notFound()
  }

  if (coachProfile && !coachProfile.isPublic) {
    notFound()
  }

  // Determine which profile to use
  const profile = talentProfile || coachProfile
  const isCoach = !!coachProfile
  const profileCountry = talentProfile?.country ?? null
  const isClubOrAgencyViewer = session?.user?.role === 'club' || session?.user?.role === 'agencia'
  
  if (!profile) {
    notFound()
  }

  const clubShortlistItem = isClubOrAgencyViewer && !isCoach
    ? await prisma.talentShortlist.findUnique({
        where: {
          clubUserId_talentProfileId: {
            clubUserId: session.user.id,
            talentProfileId: profile.id
          }
        },
        select: {
          status: true
        }
      })
    : null

  const calculateAge = (birthDate?: Date | null, birthYear?: number | null) => {
    if (birthDate) {
      const today = new Date()
      const birth = new Date(birthDate)
      let age = today.getFullYear() - birth.getFullYear()
      const monthDiff = today.getMonth() - birth.getMonth()
      if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
        age--
      }
      return age
    }
    if (birthYear) {
      return new Date().getFullYear() - birthYear
    }
    return null
  }

  const getRoleLabel = (role: string) => {
    const labels: Record<string, string> = {
      jugador: 'Jugador',
      entrenador: 'Entrenador',
      staff: 'Staff Técnico'
    }
    return labels[role] || role
  }

  const getAvailabilityBadge = (status?: string | null) => {
    if (status === 'AVAILABLE') {
      return <Badge className="bg-paper-deep text-ink">Disponible</Badge>
    }
    if (status === 'OPEN_TO_OFFERS') {
      return <Badge className="bg-paper-deep text-official">Abierto a ofertas</Badge>
    }
    if (status === 'NOT_AVAILABLE') {
      return <Badge className="bg-paper-deep text-ink">No disponible</Badge>
    }
    return null
  }

  const formatAvailableFrom = (date?: Date | null) => {
    const validDate = toValidDate(date ?? null)
    return validDate ? validDate.toLocaleDateString('es-ES') : null
  }

  const getPositionLabel = (position: string | null) => {
    if (!position) return null
    const labels: Record<string, string> = {
      base: 'Base',
      Base: 'Base',
      escolta: 'Escolta',
      Escolta: 'Escolta',
      alero: 'Alero',
      Alero: 'Alero',
      'ala-pivot': 'Ala-Pívot',
      'Ala-pívot': 'Ala-Pívot',
      pivot: 'Pívot',
      Pívot: 'Pívot'
    }
    return labels[position] || position
  }

  const getSkillLabel = (skill: string) => {
    const labels: Record<string, string> = {
      threePointShot: 'Tiro exterior',
      midRangeShot: 'Tiro media distancia',
      finishing: 'Finalización',
      ballHandling: 'Manejo de balón',
      playmaking: 'Visión de juego',
      offBallMovement: 'Juego sin balón',
      individualDefense: 'Defensa individual',
      teamDefense: 'Defensa en equipo',
      offensiveRebound: 'Rebote ofensivo',
      defensiveRebound: 'Rebote defensivo',
      speed: 'Velocidad',
      athleticism: 'Capacidad atlética',
      endurance: 'Resistencia',
      leadership: 'Liderazgo',
      decisionMaking: 'Toma de decisiones'
    }
    return labels[skill] || skill
  }

  const getSkillColor = (value: number) => {
    if (value >= 4) return 'bg-ink'
    if (value >= 3) return 'bg-official'
    return 'bg-ink-soft'
  }

  const getCoachSkillLabel = (skill: string) => {
    const labels: Record<string, string> = {
      trainingPlanning: 'Planificación de entrenamientos',
      individualDevelopment: 'Desarrollo individual',
      offensiveTactics: 'Táctica ofensiva',
      defensiveTactics: 'Táctica defensiva',
      groupManagement: 'Gestión de grupo',
      scoutingAnalysis: 'Análisis y scouting',
      staffManagement: 'Gestión de staff',
      communication: 'Comunicación',
      tacticalAdaptability: 'Adaptabilidad táctica',
      digitalTools: 'Herramientas digitales',
      physicalPreparation: 'Preparación física',
      youthDevelopment: 'Desarrollo juvenil',
      leadership: 'Liderazgo',
      teamwork: 'Trabajo en equipo',
      conflictResolution: 'Resolución de conflictos',
      organization: 'Organización',
      adaptability: 'Adaptabilidad',
      innovation: 'Innovación'
    }
    return labels[skill] || skill
  }

  // Parse JSON fields safely
  const parseJsonField = (field: string | null): string[] => {
    if (!field) return []
    try {
      const parsed = JSON.parse(field)
      return Array.isArray(parsed) ? parsed : []
    } catch {
      return []
    }
  }

  const playingStyles = parseJsonField(profile.playingStyle)
  const languages = isCoach 
    ? parseJsonField((profile as any).languages) 
    : parseJsonField((profile as any).languages)
  const photoUrls = isCoach 
    ? parseJsonField((profile as any).photoUrls) 
    : parseJsonField((profile as any).photoUrls)
  const categoriesCoached = isCoach 
    ? parseJsonField((profile as any).categoriesCoached) 
    : []
  
  // Calculate age
  const age = isCoach 
    ? calculateAge(null, (profile as any).birthYear)
    : calculateAge((profile as any).birthDate, null)

  return (
    <div className="min-h-screen bg-paper-deep">
      <ProfileViewTracker profileUserId={profile.user.id} profileType={isCoach ? 'entrenador' : 'jugador'} />
      <Navbar />
      
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Back Button */}
        <div className="mb-6">
          <Link href="/talento/perfiles">
            <Button variant="ghost" size="sm">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Volver a perfiles
            </Button>
          </Link>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Main Profile */}
          <div className="lg:col-span-2 space-y-6">
            {/* Header Card */}
            <Card>
              <CardHeader>
                <div className="flex items-center space-x-4">
                  <div className="w-20 h-20 bg-hot flex items-center justify-center text-paper text-3xl font-bold">
                    {profile.fullName.charAt(0).toUpperCase()}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-1">
                      <h1 className="text-2xl font-bold text-ink">
                        {profile.fullName}
                      </h1>
                      {profile.verified && (
                        <Badge className="bg-paper-deep text-official">
                          <CheckCircle className="w-3 h-3 mr-1" />
                          Verificado
                        </Badge>
                      )}
                    </div>
                    <div className="flex items-center space-x-2">
                      <Badge variant="outline" className="mb-2">
                        {getRoleLabel(isCoach ? 'entrenador' : (profile as any).role)}
                      </Badge>
                      {!isCoach && getAvailabilityBadge((profile as any).availabilityStatus)}
                      {(profile as any).currentLevel && (
                        <Badge className="bg-paper-deep text-hot-deep mb-2">
                          {(profile as any).currentLevel}
                        </Badge>
                      )}
                    </div>
                    {!isCoach && (profile as any).position && (
                      <p className="text-sm text-ink-soft">
                        {getPositionLabel((profile as any).position)}
                        {(profile as any).secondaryPosition && (profile as any).secondaryPosition !== 'none' && (
                          <span> / {getPositionLabel((profile as any).secondaryPosition)}</span>
                        )}
                      </p>
                    )}
                    {!isCoach && (profile as any).availableFrom && (
                      <p className="text-xs text-ink-soft">
                        Disponible desde: {formatAvailableFrom((profile as any).availableFrom)}
                      </p>
                    )}
                    {isCoach && (profile as any).roleExperience && (
                      <p className="text-sm text-ink-soft">
                        {(profile as any).roleExperience}
                      </p>
                    )}
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                {/* Datos básicos */}
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-6">
                  <div className="flex items-center text-ink">
                    <MapPin className="w-5 h-5 mr-2 text-ink-soft" />
                    <span>{formatLocation(profile.city, isCoach ? null : profileCountry)}</span>
                  </div>
                  {age && (
                    <div className="flex items-center text-ink">
                      <Calendar className="w-5 h-5 mr-2 text-ink-soft" />
                      <span>{age} años</span>
                    </div>
                  )}
                  {!isCoach && (profile as any).height && (
                    <div className="flex items-center text-ink">
                      <Ruler className="w-5 h-5 mr-2 text-ink-soft" />
                      <span>{(profile as any).height} cm</span>
                    </div>
                  )}
                  {!isCoach && (profile as any).weight && (
                    <div className="flex items-center text-ink">
                      <Weight className="w-5 h-5 mr-2 text-ink-soft" />
                      <span>{(profile as any).weight} kg</span>
                    </div>
                  )}
                  {!isCoach && (profile as any).wingspan && (
                    <div className="flex items-center text-ink">
                      <Activity className="w-5 h-5 mr-2 text-ink-soft" />
                      <span className="text-sm">Envergadura: {(profile as any).wingspan} cm</span>
                    </div>
                  )}
                  {!isCoach && (profile as any).dominantHand && (
                    <div className="flex items-center text-ink">
                      <TrendingUp className="w-5 h-5 mr-2 text-ink-soft" />
                      <span className="text-sm">Mano: {(profile as any).dominantHand}</span>
                    </div>
                  )}
                  {isCoach && (profile as any).totalExperience && (
                    <div className="flex items-center text-ink">
                      <Briefcase className="w-5 h-5 mr-2 text-ink-soft" />
                      <span>{(profile as any).totalExperience} años de experiencia</span>
                    </div>
                  )}
                  {isCoach && (profile as any).federativeLicense && (
                    <div className="flex items-center text-ink">
                      <Award className="w-5 h-5 mr-2 text-ink-soft" />
                      <span>{(profile as any).federativeLicense}</span>
                    </div>
                  )}
                </div>

                {profile.bio && (
                  <div>
                    <h3 className="font-semibold text-ink mb-2">Sobre mí</h3>
                    <p className="text-ink-soft whitespace-pre-wrap">{profile.bio}</p>
                  </div>
                )}
              </CardContent>
            </Card>

            {!isCoach && (() => {
              const playerProfile = profile as typeof talentProfile
              const passport = euPassportLabel(playerProfile?.euPassportStatus)
              const relocation = relocationPreferenceLabel(playerProfile?.relocationPreference)
              const hasPreferences = Boolean(
                playerProfile?.nationality ||
                (passport && playerProfile.euPassportStatus !== 'NOT_PROVIDED') ||
                playerProfile?.targetCountries.length ||
                (relocation && playerProfile.relocationPreference !== 'NOT_PROVIDED') ||
                playerProfile?.isStudent !== null
              )

              if (!hasPreferences || !playerProfile) return null

              return (
                <Card>
                  <CardHeader><CardTitle>Preferencias para encontrar equipo</CardTitle></CardHeader>
                  <CardContent className="space-y-3 text-sm text-ink">
                    {playerProfile.nationality && <p><span className="font-medium">Nacionalidad:</span> {playerProfile.nationality}</p>}
                    {passport && playerProfile.euPassportStatus !== 'NOT_PROVIDED' && <p><span className="font-medium">Pasaporte UE:</span> {passport}</p>}
                    {playerProfile.targetCountries.length > 0 && <p><span className="font-medium">Países de interés:</span> {playerProfile.targetCountries.join(', ')}</p>}
                    {relocation && playerProfile.relocationPreference !== 'NOT_PROVIDED' && <p><span className="font-medium">Movilidad:</span> {relocation}</p>}
                    {playerProfile.isStudent !== null && <p><span className="font-medium">Estudia actualmente:</span> {playerProfile.isStudent ? 'Sí' : 'No'}</p>}
                  </CardContent>
                </Card>
              )
            })()}

            {/* Player Skills */}
            {!isCoach && (profile as any).role === 'jugador' && (profile as any).playerSkills && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Activity className="w-5 h-5 mr-2 text-workhoops-accent" />
                    Habilidades
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {/* Offensive Skills */}
                    <div>
                      <h4 className="text-sm font-semibold text-ink mb-3">Ofensivas</h4>
                      <div className="space-y-2">
                        {['threePointShot', 'midRangeShot', 'finishing', 'ballHandling', 'playmaking', 'offBallMovement'].map((skill) => {
                          const playerSkills = (profile as any).playerSkills
                          const value = playerSkills[skill] as number
                          return (
                            <div key={skill} className="flex items-center justify-between">
                              <span className="text-sm text-ink-soft">{getSkillLabel(skill)}</span>
                              <div className="flex items-center space-x-2">
                                <Progress value={value * 20} className="w-24 h-2" />
                                <span className="text-sm font-medium text-ink w-8">{value}/5</span>
                              </div>
                            </div>
                          )
                        })}
                      </div>
                    </div>

                    {/* Defensive Skills */}
                    <div>
                      <h4 className="text-sm font-semibold text-ink mb-3">Defensivas</h4>
                      <div className="space-y-2">
                        {['individualDefense', 'teamDefense', 'offensiveRebound', 'defensiveRebound'].map((skill) => {
                          const playerSkills = (profile as any).playerSkills
                          const value = playerSkills[skill] as number
                          return (
                            <div key={skill} className="flex items-center justify-between">
                              <span className="text-sm text-ink-soft">{getSkillLabel(skill)}</span>
                              <div className="flex items-center space-x-2">
                                <Progress value={value * 20} className="w-24 h-2" />
                                <span className="text-sm font-medium text-ink w-8">{value}/5</span>
                              </div>
                            </div>
                          )
                        })}
                      </div>
                    </div>

                    {/* Physical & Mental */}
                    <div>
                      <h4 className="text-sm font-semibold text-ink mb-3">Físico y Mental</h4>
                      <div className="space-y-2">
                        {['speed', 'athleticism', 'endurance', 'leadership', 'decisionMaking'].map((skill) => {
                          const playerSkills = (profile as any).playerSkills
                          const value = playerSkills[skill] as number
                          return (
                            <div key={skill} className="flex items-center justify-between">
                              <span className="text-sm text-ink-soft">{getSkillLabel(skill)}</span>
                              <div className="flex items-center space-x-2">
                                <Progress value={value * 20} className="w-24 h-2" />
                                <span className="text-sm font-medium text-ink w-8">{value}/5</span>
                              </div>
                            </div>
                          )
                        })}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Coach Skills */}
            {isCoach && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Activity className="w-5 h-5 mr-2 text-workhoops-accent" />
                    Habilidades Técnicas
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {/* Technical Skills */}
                    <div>
                      <h4 className="text-sm font-semibold text-ink mb-3">Habilidades Técnicas</h4>
                      <div className="space-y-2">
                        {['trainingPlanning', 'individualDevelopment', 'offensiveTactics', 'defensiveTactics', 'groupManagement', 'scoutingAnalysis'].map((skill) => {
                          const value = (profile as any)[skill] as number
                          return (
                            <div key={skill} className="flex items-center justify-between">
                              <span className="text-sm text-ink-soft">{getCoachSkillLabel(skill)}</span>
                              <div className="flex items-center space-x-2">
                                <Progress value={value * 20} className="w-24 h-2" />
                                <span className="text-sm font-medium text-ink w-8">{value}/5</span>
                              </div>
                            </div>
                          )
                        })}
                      </div>
                    </div>

                    {/* Communication & Management */}
                    <div>
                      <h4 className="text-sm font-semibold text-ink mb-3">Comunicación y Gestión</h4>
                      <div className="space-y-2">
                        {['communication', 'staffManagement', 'tacticalAdaptability', 'digitalTools', 'physicalPreparation', 'youthDevelopment'].map((skill) => {
                          const value = (profile as any)[skill] as number
                          return (
                            <div key={skill} className="flex items-center justify-between">
                              <span className="text-sm text-ink-soft">{getCoachSkillLabel(skill)}</span>
                              <div className="flex items-center space-x-2">
                                <Progress value={value * 20} className="w-24 h-2" />
                                <span className="text-sm font-medium text-ink w-8">{value}/5</span>
                              </div>
                            </div>
                          )
                        })}
                      </div>
                    </div>

                    {/* Soft Skills */}
                    <div>
                      <h4 className="text-sm font-semibold text-ink mb-3">Competencias Personales</h4>
                      <div className="space-y-2">
                        {['leadership', 'teamwork', 'conflictResolution', 'organization', 'adaptability', 'innovation'].map((skill) => {
                          const value = (profile as any)[skill] as number
                          return (
                            <div key={skill} className="flex items-center justify-between">
                              <span className="text-sm text-ink-soft">{getCoachSkillLabel(skill)}</span>
                              <div className="flex items-center space-x-2">
                                <Progress value={value * 20} className="w-24 h-2" />
                                <span className="text-sm font-medium text-ink w-8">{value}/5</span>
                              </div>
                            </div>
                          )
                        })}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Career Info */}
            {((!isCoach && ((profile as any).lastTeam || (profile as any).currentCategory || (profile as any).currentGoal)) || 
              (isCoach && ((profile as any).currentClub || (profile as any).previousClubs || (profile as any).achievements || (profile as any).currentGoal))) && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Briefcase className="w-5 h-5 mr-2 text-workhoops-accent" />
                    {isCoach ? 'Experiencia Profesional' : 'Trayectoria'}
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {!isCoach && (profile as any).lastTeam && (
                    <div>
                      <p className="text-sm font-medium text-ink">Último equipo</p>
                      <p className="text-ink">{(profile as any).lastTeam}</p>
                    </div>
                  )}
                  {!isCoach && (profile as any).currentCategory && (
                    <div>
                      <p className="text-sm font-medium text-ink">Categoría actual</p>
                      <p className="text-ink">{(profile as any).currentCategory}</p>
                    </div>
                  )}
                  {isCoach && (profile as any).currentClub && (
                    <div>
                      <p className="text-sm font-medium text-ink">Club actual</p>
                      <p className="text-ink">{(profile as any).currentClub}</p>
                    </div>
                  )}
                  {isCoach && (profile as any).previousClubs && (
                    <div>
                      <p className="text-sm font-medium text-ink">Clubes anteriores</p>
                      <p className="text-ink whitespace-pre-wrap">{(profile as any).previousClubs}</p>
                    </div>
                  )}
                  {isCoach && categoriesCoached.length > 0 && (
                    <div>
                      <p className="text-sm font-medium text-ink mb-2">Categorías entrenadas</p>
                      <div className="flex flex-wrap gap-2">
                        {categoriesCoached.map((cat: string) => (
                          <Badge key={cat} variant="outline" className="bg-paper-deep">
                            {cat}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}
                  {isCoach && (profile as any).achievements && (
                    <div>
                      <p className="text-sm font-medium text-ink">Logros destacados</p>
                      <p className="text-ink whitespace-pre-wrap">{(profile as any).achievements}</p>
                    </div>
                  )}
                  {(profile as any).currentGoal && (
                    <div>
                      <p className="text-sm font-medium text-ink">Objetivo actual</p>
                      <p className="text-ink">{(profile as any).currentGoal}</p>
                    </div>
                  )}
                  {!isCoach && (profile as any).internationalExperience && (
                    <div className="pt-2">
                      <Badge className="bg-paper-deep text-ink">
                        <Award className="w-3 h-3 mr-1" />
                        Experiencia internacional
                      </Badge>
                    </div>
                  )}
                  {isCoach && (profile as any).internationalExp && (
                    <div>
                      <Badge className="bg-paper-deep text-ink mb-2">
                        <Award className="w-3 h-3 mr-1" />
                        Experiencia internacional
                      </Badge>
                      {(profile as any).internationalExpDesc && (
                        <p className="text-sm text-ink-soft mt-2">{(profile as any).internationalExpDesc}</p>
                      )}
                    </div>
                  )}
                  {isCoach && (profile as any).nationalTeamExp && (
                    <div>
                      <Badge className="bg-paper-deep text-official">
                        <Award className="w-3 h-3 mr-1" />
                        Experiencia en selecciones nacionales
                      </Badge>
                    </div>
                  )}
                  {!isCoach && (profile as any).hasLicense && (
                    <div>
                      <Badge className="bg-paper-deep text-official">
                        <CheckCircle className="w-3 h-3 mr-1" />
                        Licencia federativa
                      </Badge>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}

            {/* Playing Style & Additional Info */}
            {(playingStyles.length > 0 || languages.length > 0) && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Target className="w-5 h-5 mr-2 text-workhoops-accent" />
                    Estilo y Preferencias
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {playingStyles.length > 0 && (
                    <div>
                      <p className="text-sm font-medium text-ink mb-2">Estilo de juego</p>
                      <div className="flex flex-wrap gap-2">
                        {playingStyles.map((style: string) => (
                          <Badge key={style} variant="outline" className="bg-paper-deep">
                            {style}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}
                  {languages.length > 0 && (
                    <div>
                      <p className="text-sm font-medium text-ink mb-2">Idiomas</p>
                      <div className="flex flex-wrap gap-2">
                        {languages.map((lang: string) => (
                          <Badge key={lang} variant="outline">
                            <Globe className="w-3 h-3 mr-1" />
                            {lang}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}
                  {!isCoach && (profile as any).weeklyCommitment && (
                    <div>
                      <p className="text-sm font-medium text-ink">Disponibilidad semanal</p>
                      <p className="text-ink">{(profile as any).weeklyCommitment} horas/semana</p>
                    </div>
                  )}
                  {!isCoach && (profile as any).willingToTravel && (
                    <div>
                      <Badge className="bg-paper-deep text-official">
                        <MapPin className="w-3 h-3 mr-1" />
                        Disponible para viajar
                      </Badge>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}

            {/* Videos & Media */}
            {((!isCoach && ((profile as any).videoUrl || (profile as any).fullGameUrl || photoUrls.length > 0)) ||
              (isCoach && ((profile as any).videoUrl || (profile as any).presentationsUrl || photoUrls.length > 0))) && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Video className="w-5 h-5 mr-2 text-workhoops-accent" />
                    Videos y Multimedia
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {(profile as any).videoUrl && (
                    <div>
                      <p className="text-sm font-medium text-ink mb-2">
                        {isCoach ? 'Video de presentación' : 'Video de highlights'}
                      </p>
                      <a 
                        href={(profile as any).videoUrl} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="flex items-center text-workhoops-accent hover:underline"
                      >
                        <Youtube className="w-5 h-5 mr-2" />
                        {isCoach ? 'Ver video de presentación' : 'Ver video destacado'}
                      </a>
                    </div>
                  )}
                  {!isCoach && (profile as any).fullGameUrl && (
                    <div>
                      <p className="text-sm font-medium text-ink mb-2">Partido completo</p>
                      <a 
                        href={(profile as any).fullGameUrl} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="flex items-center text-workhoops-accent hover:underline"
                      >
                        <Youtube className="w-5 h-5 mr-2" />
                        Ver partido completo
                      </a>
                    </div>
                  )}
                  {isCoach && (profile as any).presentationsUrl && (
                    <div>
                      <p className="text-sm font-medium text-ink mb-2">Presentaciones y material</p>
                      <a 
                        href={(profile as any).presentationsUrl} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="flex items-center text-workhoops-accent hover:underline"
                      >
                        <Video className="w-5 h-5 mr-2" />
                        Ver presentaciones
                      </a>
                    </div>
                  )}
                  {(profile as any).socialUrl && (
                    <div>
                      <p className="text-sm font-medium text-ink mb-2">Redes sociales</p>
                      <a 
                        href={(profile as any).socialUrl} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="flex items-center text-workhoops-accent hover:underline"
                      >
                        <Instagram className="w-5 h-5 mr-2" />
                        Ver perfil social
                      </a>
                    </div>
                  )}
                  {photoUrls.length > 0 && (
                    <div>
                      <p className="text-sm font-medium text-ink mb-2">Galería de fotos</p>
                      <div className="grid grid-cols-3 gap-2">
                        {photoUrls.slice(0, 6).map((url: string, idx: number) => (
                          <img 
                            key={idx}
                            src={url}
                            alt={`Foto ${idx + 1}`}
                            className="w-full h-24 object-cover border border-ink"
                          />
                        ))}
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}

          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Información de contacto</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-ink-soft mb-4">
                  ¿Interesado en este perfil? Contacta directamente
                </p>
                {isClubOrAgencyViewer && !isCoach && (
                  <ClubRecruitmentActions
                    profileId={profile.id}
                    profileName={profile.fullName}
                    initialShortlisted={!!clubShortlistItem}
                    initialPipelineStatus={clubShortlistItem?.status || null}
                  />
                )}
                <ContactButton 
                  profileId={profile.id}
                  profileUserId={profile.user.id}
                  profileName={profile.fullName}
                  isLoggedIn={!!session}
                  userRole={session?.user?.role}
                  isOwnProfile={session?.user?.id === profile.user.id}
                />
              </CardContent>
            </Card>

            <Card className="bg-paper-deep">
              <CardHeader>
                <CardTitle className="text-lg">¿Buscas talento?</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-ink-soft mb-4">
                  Explora más perfiles de jugadores y entrenadores
                </p>
                <Link href="/talento/perfiles">
                  <Button variant="outline" className="w-full">
                    Ver más perfiles
                  </Button>
                </Link>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Compartir perfil</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-xs text-ink-soft mb-2">
                  Perfil creado el {toValidDate(profile.createdAt)?.toLocaleDateString('es-ES') || 'Fecha no disponible'}
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
