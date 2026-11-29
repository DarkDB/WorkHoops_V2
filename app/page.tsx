import Link from 'next/link'
import Image from 'next/image'
import { ArrowRight, Search, Target, Users, Shield, CheckCircle, Star, Award, MapPin, Ruler, Building2, UserPlus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Navbar } from '@/components/shared/Navbar'
import { OpportunityCard } from '@/components/shared/OpportunityCard'
import { prisma } from '@/lib/prisma'
import { getSiteStats } from '@/lib/site-stats'
import { getHomeTalent } from '@/lib/home-talent'
import { getOpportunityTypeLabel, getOpportunityTypeColor, formatRelativeTime } from '@/lib/utils'
export const revalidate = 300

async function getHomeData() {
  try {
    const [featuredOpportunities, stats, talent] = await Promise.all([
      prisma.opportunity.findMany({
        where: {
          status: 'publicada',
          publishedAt: { not: null },
          // Solo ofertas realmente abiertas: sin fecha limite o con fecha limite futura
          OR: [
            { deadline: null },
            { deadline: { gte: new Date() } },
          ],
        },
        take: 6,
        orderBy: [
          { publishedAt: 'desc' }
        ],
        include: {
          organization: {
            select: {
              name: true,
              logo: true,
              verified: true,
            },
          },
        },
      }),
      getSiteStats(),
      getHomeTalent(6),
    ])

    return {
      featuredOpportunities,
      stats,
      talent,
    }
  } catch (error) {
    console.error('Error fetching home data:', error)
    return {
      featuredOpportunities: [],
      stats: null,
      talent: { profiles: [], total: 0 },
    }
  }
}

const POSITION_LABELS: Record<string, string> = {
  base: 'Base',
  escolta: 'Escolta',
  alero: 'Alero',
  ala_pivot: 'Ala-pívot',
  'ala-pivot': 'Ala-pívot',
  pivot: 'Pívot',
}

function positionLabel(position: string | null): string | null {
  if (!position) return null
  return POSITION_LABELS[position.toLowerCase()] || position
}

const AVAILABILITY_LABELS: Record<string, string> = {
  AVAILABLE: 'Disponible',
  OPEN_TO_OFFERS: 'Abierto a ofertas',
}

// Una metrica por debajo de este valor resta credibilidad en vez de sumarla,
// asi que no se muestra hasta que el numero real la alcanza.
const MIN_STAT_TO_DISPLAY = 10

export default async function HomePage() {
  const { featuredOpportunities, stats, talent } = await getHomeData()

  const statCards = stats
    ? [
        { value: stats.opportunities, label: 'Oportunidades publicadas' },
        { value: stats.users, label: 'Usuarios registrados' },
        { value: stats.organizations, label: 'Clubes verificados' },
        { value: stats.profiles, label: 'Perfiles de talento' },
      ].filter((card) => card.value >= MIN_STAT_TO_DISPLAY)
    : []

  // Summer banner: visible only in July (6) and August (7) — getMonth() is 0-indexed
  const currentMonth = new Date().getMonth()
  const showSummerBanner = currentMonth === 6 || currentMonth === 7

  const visibleOpportunities = featuredOpportunities.slice(0, 2)
  const lockedOpportunities = featuredOpportunities.slice(2, 6)

  return (
    <div className="min-h-screen">
      {/* Summer urgency banner */}
      {showSummerBanner && (
        <div
          className="w-full py-3 px-4 flex flex-col sm:flex-row items-center justify-center gap-3 text-white text-sm font-medium"
          style={{ backgroundColor: '#c2410c' }}
        >
          <span>🔥 Mercado de verano activo — Registrate gratis y que los clubes te encuentren</span>
          <Link href="/auth/register">
            <Button
              size="sm"
              className="bg-white text-orange-700 hover:bg-orange-50 font-semibold px-4"
            >
              Unirme ahora →
            </Button>
          </Link>
        </div>
      )}

      <Navbar />

      {/* Hero Section */}
      <section className="relative py-20 lg:py-32 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-gray-50 to-orange-50">
          <div className="absolute inset-0 bg-grid-pattern opacity-5"></div>
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-8">
              <div className="space-y-4">
                <div className="inline-flex items-center space-x-2 bg-orange-100 text-orange-800 px-3 py-1 rounded-full text-sm font-medium">
                  <Star className="w-4 h-4" />
                  <span>
                    {talent.total >= MIN_STAT_TO_DISPLAY
                      ? `${talent.total} perfiles disponibles · España y LATAM`
                      : 'España y LATAM · Gratis para jugadores'}
                  </span>
                </div>

                <h1 className="text-4xl lg:text-6xl font-black text-workhoops-primary leading-tight">
                  El talento del{' '}
                  <span className="text-workhoops-accent">baloncesto</span>{' '}
                  español, en un solo sitio.
                </h1>

                <p className="text-lg lg:text-xl text-gray-600 max-w-2xl leading-relaxed">
                  Los clubes filtran por posición, categoría y provincia, y contactan directo.
                  Los jugadores y entrenadores crean su perfil gratis y dejan que los encuentren.
                  Sin intermediarios, sin agentes.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-4">
                <Link href="/talento/perfiles">
                  <Button size="lg" className="px-8 py-4 text-lg">
                    <Search className="w-5 h-5 mr-2" />
                    Ver talento disponible
                    <ArrowRight className="w-5 h-5 ml-2" />
                  </Button>
                </Link>

                <Link href="/auth/register">
                  <Button size="lg" variant="outline" className="px-8 py-4 text-lg border-2">
                    Crear mi perfil gratis →
                  </Button>
                </Link>
              </div>

              <div className="flex flex-wrap items-center gap-6 text-sm text-gray-500">
                <div className="flex items-center space-x-2">
                  <CheckCircle className="w-4 h-4 text-green-500" />
                  <span>Gratis para jugadores</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Shield className="w-4 h-4 text-blue-500" />
                  <span>Ofertas verificadas</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Star className="w-4 h-4 text-orange-500" />
                  <span>Primera oferta gratis para clubes</span>
                </div>
              </div>
            </div>

            <div className="relative">
              <div className="relative rounded-2xl overflow-hidden shadow-2xl image-zoom">
                <Image
                  src="/images/hero-basketball.svg"
                  alt="Jugadores de baloncesto en acción"
                  width={1200}
                  height={900}
                  priority
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="w-full h-[400px] lg:h-[500px] object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent"></div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Dos caminos: club y talento */}
      <section className="py-12 bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-2 gap-6">
            <div className="rounded-2xl border-2 border-workhoops-accent/30 bg-orange-50 p-8">
              <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center mb-4 shadow-sm">
                <Building2 className="w-6 h-6 text-workhoops-accent" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Soy club o agencia</h2>
              <p className="text-gray-600 mb-6">
                Mira quién está disponible, filtra por posición, categoría y provincia, y
                contacta sin intermediarios. Publicar tu primera oferta es gratis.
              </p>
              <div className="flex flex-col sm:flex-row gap-3">
                <Link href="/talento/perfiles">
                  <Button className="w-full sm:w-auto px-6">Ver talento disponible</Button>
                </Link>
                <Link href="/publicar">
                  <Button variant="outline" className="w-full sm:w-auto px-6 bg-white">
                    Publicar una oferta
                  </Button>
                </Link>
              </div>
            </div>

            <div className="rounded-2xl border-2 border-gray-200 bg-gray-50 p-8">
              <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center mb-4 shadow-sm">
                <UserPlus className="w-6 h-6 text-workhoops-primary" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Soy jugador o entrenador</h2>
              <p className="text-gray-600 mb-6">
                Crea tu perfil gratis con tu posición, tu nivel y tu vídeo. Es lo que ve un club
                cuando busca a alguien como tú, y te avisamos de cada oferta que encaje.
              </p>
              <div className="flex flex-col sm:flex-row gap-3">
                <Link href="/auth/register">
                  <Button className="w-full sm:w-auto px-6">Crear mi perfil gratis</Button>
                </Link>
                <Link href="/oportunidades">
                  <Button variant="outline" className="w-full sm:w-auto px-6 bg-white">
                    Ver ofertas
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Talento disponible — el inventario real de la plataforma */}
      {talent.profiles.length > 0 && (
        <section className="py-16 bg-gray-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col sm:flex-row sm:justify-between sm:items-end gap-4 mb-10">
              <div>
                <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-3">
                  Talento disponible ahora
                </h2>
                <p className="text-lg text-gray-600">
                  Jugadores y entrenadores con el perfil al día, listos para que un club los contacte
                </p>
              </div>
              <Link href="/talento/perfiles">
                <Button variant="outline" className="whitespace-nowrap">
                  {talent.total > talent.profiles.length
                    ? `Ver los ${talent.total} perfiles`
                    : 'Ver todos los perfiles'}
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </Link>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 fade-in-stagger">
              {talent.profiles.map((profile) => (
                <Link key={profile.id} href={`/talento/perfiles/${profile.id}`} className="block">
                  <Card className="h-full hover:shadow-lg transition-shadow">
                    <CardContent className="p-6">
                      <div className="flex items-center space-x-3 mb-4">
                        <div className="w-12 h-12 bg-gradient-to-br from-workhoops-accent to-orange-600 rounded-full flex items-center justify-center text-white text-lg font-bold flex-shrink-0">
                          {profile.fullName.charAt(0).toUpperCase()}
                        </div>
                        <div className="min-w-0">
                          <h3 className="font-semibold text-gray-900 flex items-center gap-1 truncate">
                            <span className="truncate">{profile.fullName}</span>
                            {profile.verified && <CheckCircle className="w-4 h-4 text-blue-600 flex-shrink-0" />}
                          </h3>
                          <div className="flex flex-wrap items-center gap-2 mt-1">
                            <Badge variant="outline" className="text-xs">
                              {profile.role === 'jugador' ? 'Jugador' : 'Entrenador'}
                            </Badge>
                            {profile.availabilityStatus && AVAILABILITY_LABELS[profile.availabilityStatus] && (
                              <Badge className="text-xs bg-green-100 text-green-800 hover:bg-green-100">
                                {AVAILABILITY_LABELS[profile.availabilityStatus]}
                              </Badge>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="space-y-1 text-sm text-gray-600">
                        {positionLabel(profile.position) && (
                          <p><strong>Posición:</strong> {positionLabel(profile.position)}</p>
                        )}
                        {profile.currentLevel && (
                          <p><strong>Nivel:</strong> {profile.currentLevel}</p>
                        )}
                      </div>

                      <div className="flex items-center gap-4 text-sm text-gray-500 mt-4">
                        {profile.city && (
                          <span className="flex items-center">
                            <MapPin className="w-4 h-4 mr-1" />
                            {profile.city}
                          </span>
                        )}
                        {profile.height && (
                          <span className="flex items-center">
                            <Ruler className="w-4 h-4 mr-1" />
                            {profile.height} cm
                          </span>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {statCards.length >= 2 && (
      <section className="py-16 bg-gradient-to-br from-workhoops-accent to-orange-600">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl lg:text-4xl font-bold text-white mb-4">
              La comunidad crece cada día
            </h2>
            <p className="text-lg text-orange-100 max-w-2xl mx-auto">
              Jugadores, clubes y oportunidades publicadas en una sola plataforma
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 fade-in-stagger">
            {statCards.map((card) => (
              <div key={card.label} className="bg-white/10 backdrop-blur-sm rounded-xl p-6 text-center card-hover">
                <div className="text-4xl lg:text-5xl font-black text-white mb-2">
                  {card.value.toLocaleString('es-ES')}
                </div>
                <div className="text-orange-100 font-medium">{card.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>
      )}

      {/* Featured Opportunities */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center mb-12">
            <div>
              <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-4">
                Oportunidades destacadas
              </h2>
              <p className="text-lg text-gray-600">
                Ofertas abiertas ahora mismo, revisadas una a una
              </p>
            </div>
            <Link href="/oportunidades">
              <Button variant="outline" className="hidden sm:flex button-press">
                Ver todas
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </Link>
          </div>

          {featuredOpportunities.length === 0 ? (
            <div className="bg-white border border-gray-200 rounded-xl p-10 text-center">
              <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Target className="w-6 h-6 text-workhoops-accent" />
              </div>
              <p className="text-xl font-bold text-gray-900 mb-2">
                Ahora mismo no hay ofertas abiertas
              </p>
              <p className="text-gray-600 mb-6 max-w-xl mx-auto">
                Los clubes publican a lo largo de toda la temporada. Crea tu perfil y te avisamos
                en cuanto se abra una que encaje contigo.
              </p>
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <Link href="/auth/register">
                  <Button className="px-6">Avisadme de nuevas ofertas</Button>
                </Link>
                <Link href="/publicar">
                  <Button variant="outline" className="px-6">Soy un club, quiero publicar</Button>
                </Link>
              </div>
            </div>
          ) : (
          <div className="relative">
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 fade-in-stagger">
              {/* First 2 cards — always visible */}
              {visibleOpportunities.map((opportunity) => (
                <OpportunityCard key={opportunity.id} opportunity={opportunity} />
              ))}

              {/* Cards 3–6 — blurred */}
              {lockedOpportunities.map((opportunity) => (
                <div
                  key={opportunity.id}
                  style={{
                    filter: 'blur(4px)',
                    pointerEvents: 'none',
                    userSelect: 'none',
                  }}
                >
                  <OpportunityCard opportunity={opportunity} />
                </div>
              ))}
            </div>

            {/* Content gate overlay — covers the blurred cards */}
            {lockedOpportunities.length > 0 && (
              <div
                className="absolute bottom-0 left-0 right-0 flex flex-col items-center justify-center gap-4 rounded-xl px-6 py-10"
                style={{
                  background: 'rgba(255,255,255,0.85)',
                  zIndex: 10,
                  // Height proportional to locked cards rows
                  height: lockedOpportunities.length > 3 ? '55%' : '50%',
                }}
              >
                <div className="flex flex-col items-center gap-3">
                  <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center">
                    <Users className="w-6 h-6 text-workhoops-accent" />
                  </div>
                  <p className="text-xl font-bold text-gray-900 text-center">
                    {lockedOpportunities.length} ofertas más esperando
                  </p>
                  <p className="text-sm text-gray-500 text-center">
                    Gratis para jugadores · Sin tarjeta de crédito
                  </p>
                  <Link href="/auth/register">
                    <Button className="bg-workhoops-accent hover:bg-orange-700 text-white px-8 py-3 text-base font-semibold">
                      Ver todas las ofertas →
                    </Button>
                  </Link>
                  {stats && stats.profiles >= MIN_STAT_TO_DISPLAY && (
                    <p className="text-xs text-gray-400">
                      Ya hay {stats.profiles.toLocaleString('es-ES')} perfiles de talento en WorkHoops
                    </p>
                  )}
                </div>
              </div>
            )}
          </div>
          )}

          <div className="text-center mt-8 sm:hidden">
            <Link href="/oportunidades">
              <Button>
                Ver todas las oportunidades
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* How it Works */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-4">
              Cómo funciona WorkHoops
            </h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              En tres pasos ayudamos a clubes y talento a encontrarse
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="w-16 h-16 bg-orange-100 rounded-xl flex items-center justify-center mx-auto mb-4">
                <Search className="w-8 h-8 text-workhoops-accent" />
              </div>
              <h3 className="text-xl font-semibold mb-2">1. Descubre</h3>
              <p className="text-gray-600">
                Explora oportunidades publicadas por clubes y perfiles disponibles para scouting.
              </p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 bg-orange-100 rounded-xl flex items-center justify-center mx-auto mb-4">
                <Target className="w-8 h-8 text-workhoops-accent" />
              </div>
              <h3 className="text-xl font-semibold mb-2">2. Aplica</h3>
              <p className="text-gray-600">
                Los jugadores pueden aplicar o dejar que los clubes contacten desde su perfil.
              </p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 bg-orange-100 rounded-xl flex items-center justify-center mx-auto mb-4">
                <Award className="w-8 h-8 text-workhoops-accent" />
              </div>
              <h3 className="text-xl font-semibold mb-2">3. Conecta</h3>
              <p className="text-gray-600">
                Gestiona el contacto entre club y talento sin salir de WorkHoops.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 bg-workhoops-accent">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl lg:text-4xl font-bold text-white mb-4">
            Un club buscando y un jugador disponible. Aquí se encuentran.
          </h2>
          <p className="text-xl text-orange-100 mb-8 max-w-2xl mx-auto">
            Gratis para jugadores y entrenadores. La primera oferta de tu club, también.
          </p>
          <div className="space-y-4 sm:space-y-0 sm:space-x-4 sm:flex sm:justify-center">
            <Link href="/auth/register">
              <Button size="lg" className="bg-white text-workhoops-accent hover:bg-gray-100 px-8 py-4 button-press">
                Crear mi perfil gratis
              </Button>
            </Link>
            <Link href="/auth/register?rol=club">
              <Button size="lg" variant="outline" className="border-white text-white hover:bg-white hover:text-workhoops-accent px-8 py-4 button-press">
                Soy un club, quiero fichar
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}
