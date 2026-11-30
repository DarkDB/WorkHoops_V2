import Link from 'next/link'
import { ArrowRight, MapPin, Ruler, Building2, UserPlus, BadgeCheck } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Navbar } from '@/components/shared/Navbar'
import { OpportunityCard } from '@/components/shared/OpportunityCard'
import { prisma } from '@/lib/prisma'
import { getSiteStats } from '@/lib/site-stats'
import { getHomeTalent, type HomeTalent } from '@/lib/home-talent'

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
        orderBy: [{ publishedAt: 'desc' }],
        include: {
          organization: {
            select: { name: true, logo: true, verified: true },
          },
        },
      }),
      getSiteStats(),
      getHomeTalent(6),
    ])

    return { featuredOpportunities, stats, talent }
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

// Las rejillas se dimensionan por el contenido que hay, no por el que cabria.
// Tres columnas con dos tarjetas dejan un hueco que parece un fallo de carga.
function cardGridCols(count: number): string {
  if (count <= 1) return 'grid-cols-1 max-w-xl mx-auto'
  if (count === 2) return 'grid-cols-1 sm:grid-cols-2 max-w-4xl mx-auto'
  return 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'
}

function statGridCols(count: number): string {
  if (count <= 2) return 'grid-cols-2'
  if (count === 3) return 'grid-cols-3'
  return 'grid-cols-2 md:grid-cols-4'
}

function SectionHeading({
  title,
  description,
  actionHref,
  actionLabel,
}: {
  title: string
  description: string
  actionHref?: string
  actionLabel?: string
}) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between mb-10">
      <div className="max-w-[55ch]">
        <h2 className="text-3xl lg:text-4xl font-bold tracking-tight text-workhoops-primary">
          {title}
        </h2>
        <p className="mt-3 text-lg text-gray-600">{description}</p>
      </div>
      {actionHref && actionLabel && (
        <Link
          href={actionHref}
          className="shrink-0 inline-flex items-center gap-2 text-sm font-semibold text-workhoops-primary hover:text-workhoops-accent transition-colors"
        >
          {actionLabel}
          <ArrowRight className="w-4 h-4" />
        </Link>
      )}
    </div>
  )
}

function TalentMeta({ profile }: { profile: HomeTalent }) {
  const items = [
    profile.city,
    profile.currentLevel,
    profile.role === 'jugador' ? positionLabel(profile.position) : null,
  ].filter(Boolean) as string[]

  return (
    <dl className="mt-5 space-y-2 text-sm">
      {items.map((item, index) => (
        <div key={`${item}-${index}`} className="flex items-center gap-2 text-gray-600">
          {index === 0 ? (
            <MapPin className="w-4 h-4 shrink-0 text-gray-400" />
          ) : (
            <span className="w-4 shrink-0" aria-hidden />
          )}
          <span className="truncate">{item}</span>
        </div>
      ))}
      {profile.role === 'jugador' && profile.height && (
        <div className="flex items-center gap-2 text-gray-600">
          <Ruler className="w-4 h-4 shrink-0 text-gray-400" />
          <span>{profile.height} cm</span>
        </div>
      )}
    </dl>
  )
}

function TalentCard({ profile }: { profile: HomeTalent }) {
  const available =
    profile.availabilityStatus && AVAILABILITY_LABELS[profile.availabilityStatus]

  return (
    <Link
      href={`/talento/perfiles/${profile.id}`}
      className="group flex h-full flex-col rounded-2xl border border-gray-200 bg-white p-6 transition-colors hover:border-workhoops-accent focus-visible:border-workhoops-accent"
    >
      <div className="flex items-start gap-4">
        <span
          aria-hidden
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-workhoops-primary text-base font-semibold text-white"
        >
          {profile.fullName.charAt(0).toUpperCase()}
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="flex items-center gap-1.5 font-semibold text-workhoops-primary">
            <span className="truncate">{profile.fullName}</span>
            {profile.verified && (
              <BadgeCheck className="w-4 h-4 shrink-0 text-workhoops-accent" aria-label="Perfil verificado" />
            )}
          </h3>
          <p className="mt-0.5 text-sm text-gray-500">
            {profile.role === 'jugador' ? 'Jugador' : 'Entrenador'}
          </p>
        </div>
      </div>

      <div className="pb-6">
        <TalentMeta profile={profile} />
      </div>

      <div className="mt-auto flex items-center justify-between border-t border-gray-100 pt-4">
        {available ? (
          <span className="inline-flex items-center gap-1.5 text-sm font-medium text-emerald-700">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" aria-hidden />
            {available}
          </span>
        ) : (
          <span className="text-sm text-gray-400">Perfil completo</span>
        )}
        <span className="text-sm font-medium text-gray-400 transition-colors group-hover:text-workhoops-accent">
          Ver perfil →
        </span>
      </div>
    </Link>
  )
}

export default async function HomePage() {
  const { featuredOpportunities, stats, talent } = await getHomeData()

  const statCards = stats
    ? [
        { value: stats.profiles, label: 'Perfiles de talento' },
        { value: stats.opportunities, label: 'Oportunidades publicadas' },
        { value: stats.users, label: 'Usuarios registrados' },
        { value: stats.organizations, label: 'Clubes verificados' },
      ].filter((card) => card.value >= MIN_STAT_TO_DISPLAY)
    : []

  // Summer banner: visible only in July (6) and August (7) — getMonth() is 0-indexed
  const currentMonth = new Date().getMonth()
  const showSummerBanner = currentMonth === 6 || currentMonth === 7

  const heroTalent = talent.profiles.slice(0, 3)
  const visibleOpportunities = featuredOpportunities.slice(0, 2)
  const lockedOpportunities = featuredOpportunities.slice(2, 6)

  return (
    <div className="min-h-screen bg-white">
      {showSummerBanner && (
        <div className="w-full bg-workhoops-primary px-4 py-3 text-sm text-white">
          <div className="mx-auto flex max-w-7xl flex-col items-center justify-center gap-3 sm:flex-row">
            <span>Mercado de verano activo. Crea tu perfil gratis y que los clubes te encuentren.</span>
            <Link
              href="/auth/register"
              className="font-semibold text-workhoops-accent hover:underline"
            >
              Unirme ahora →
            </Link>
          </div>
        </div>
      )}

      <Navbar />

      {/* Hero */}
      <section className="border-b border-gray-200 bg-workhoops-ui">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
          <div className={heroTalent.length > 0 ? 'grid items-center gap-12 lg:grid-cols-[1.1fr_1fr]' : ''}>
            <div>
              <h1 className="max-w-[16ch] text-4xl font-black leading-[1.05] tracking-tight text-workhoops-primary lg:text-6xl">
                El talento del{' '}
                <span className="text-workhoops-accent">baloncesto</span> español, en un solo sitio.
              </h1>

              <p className="mt-6 max-w-[60ch] text-lg leading-relaxed text-gray-600">
                Los clubes filtran por posición, categoría y provincia, y contactan directo.
                Los jugadores y entrenadores crean su perfil gratis y dejan que los encuentren.
                Sin intermediarios y sin agentes.
              </p>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Link href="/talento/perfiles">
                  <Button size="lg" className="w-full px-8 py-6 text-base sm:w-auto">
                    Ver talento disponible
                    <ArrowRight className="ml-2 h-5 w-5" />
                  </Button>
                </Link>
                <Link href="/auth/register">
                  <Button
                    size="lg"
                    variant="outline"
                    className="w-full border-2 px-8 py-6 text-base sm:w-auto"
                  >
                    Crear mi perfil gratis
                  </Button>
                </Link>
              </div>

              <p className="mt-6 text-sm text-gray-500">
                Gratis para jugadores y entrenadores · La primera oferta de tu club, también
              </p>
            </div>

            {heroTalent.length > 0 && (
              <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
                <p className="text-sm font-semibold uppercase tracking-wide text-gray-500">
                  Últimos perfiles disponibles
                </p>
                <ul className="mt-5 divide-y divide-gray-100">
                  {heroTalent.map((profile) => (
                    <li key={profile.id} className="flex items-center gap-4 py-4 first:pt-0 last:pb-0">
                      <span
                        aria-hidden
                        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-workhoops-primary text-sm font-semibold text-white"
                      >
                        {profile.fullName.charAt(0).toUpperCase()}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-medium text-workhoops-primary">
                          {profile.fullName}
                        </p>
                        <p className="truncate text-sm text-gray-500">
                          {[
                            profile.role === 'jugador' ? positionLabel(profile.position) || 'Jugador' : 'Entrenador',
                            profile.city,
                          ]
                            .filter(Boolean)
                            .join(' · ')}
                        </p>
                      </div>
                      {profile.availabilityStatus &&
                        AVAILABILITY_LABELS[profile.availabilityStatus] && (
                          <span
                            className="h-2 w-2 shrink-0 rounded-full bg-emerald-500"
                            aria-label={AVAILABILITY_LABELS[profile.availabilityStatus]}
                          />
                        )}
                    </li>
                  ))}
                </ul>
                <Link
                  href="/talento/perfiles"
                  className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-workhoops-accent hover:underline"
                >
                  {talent.total > heroTalent.length
                    ? `Ver los ${talent.total} perfiles`
                    : 'Ver todos los perfiles'}
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Evidencia: los numeros acompañan, no gritan */}
      {statCards.length >= 2 && (
        <section className="border-b border-gray-200 bg-white">
          <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
            <dl className={`grid gap-6 ${statGridCols(statCards.length)}`}>
              {statCards.map((card) => (
                <div key={card.label}>
                  <dt className="sr-only">{card.label}</dt>
                  <dd className="text-3xl font-bold tracking-tight text-workhoops-primary lg:text-4xl">
                    {card.value.toLocaleString('es-ES')}
                  </dd>
                  <p className="mt-1 text-sm text-gray-500">{card.label}</p>
                </div>
              ))}
            </dl>
          </div>
        </section>
      )}

      {/* Talento disponible: el inventario real de la plataforma */}
      {talent.profiles.length > 0 && (
        <section className="bg-workhoops-ui py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <SectionHeading
              title="Talento disponible ahora"
              description="Jugadores y entrenadores con el perfil al día, listos para que un club los contacte."
              actionHref="/talento/perfiles"
              actionLabel={
                talent.total > talent.profiles.length
                  ? `Ver los ${talent.total} perfiles`
                  : 'Ver todos los perfiles'
              }
            />

            <div className={`grid gap-6 ${cardGridCols(talent.profiles.length)}`}>
              {talent.profiles.map((profile) => (
                <TalentCard key={profile.id} profile={profile} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Dos caminos */}
      <section className="py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-6 md:grid-cols-2">
            <div className="flex flex-col rounded-2xl bg-workhoops-primary p-8 text-white lg:p-10">
              <Building2 className="h-7 w-7 text-workhoops-accent" />
              <h2 className="mt-5 text-2xl font-bold tracking-tight">Soy club o agencia</h2>
              <p className="mt-3 flex-1 text-gray-300">
                Mira quién está disponible, filtra por posición, categoría y provincia, y
                contacta sin intermediarios. Publicar tu primera oferta es gratis.
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Link href="/talento/perfiles">
                  <Button className="w-full px-6 sm:w-auto">Ver talento disponible</Button>
                </Link>
                <Link href="/publicar">
                  <Button
                    variant="outline"
                    className="w-full border-gray-600 bg-transparent px-6 text-white hover:bg-white hover:text-workhoops-primary sm:w-auto"
                  >
                    Publicar una oferta
                  </Button>
                </Link>
              </div>
            </div>

            <div className="flex flex-col rounded-2xl border border-gray-200 p-8 lg:p-10">
              <UserPlus className="h-7 w-7 text-workhoops-accent" />
              <h2 className="mt-5 text-2xl font-bold tracking-tight text-workhoops-primary">
                Soy jugador o entrenador
              </h2>
              <p className="mt-3 flex-1 text-gray-600">
                Crea tu perfil gratis con tu posición, tu nivel y tu vídeo. Es lo que ve un club
                cuando busca a alguien como tú, y te avisamos de cada oferta que encaje.
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Link href="/auth/register">
                  <Button className="w-full px-6 sm:w-auto">Crear mi perfil gratis</Button>
                </Link>
                <Link href="/oportunidades">
                  <Button variant="outline" className="w-full px-6 sm:w-auto">
                    Ver ofertas
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Ofertas abiertas */}
      <section className="border-t border-gray-200 bg-workhoops-ui py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            title="Ofertas abiertas"
            description="Las que están vivas ahora mismo, revisadas una a una."
            actionHref="/oportunidades"
            actionLabel="Ver todas las ofertas"
          />

          {featuredOpportunities.length === 0 ? (
            <div className="rounded-2xl border border-gray-200 bg-white px-6 py-14 text-center">
              <p className="text-xl font-bold text-workhoops-primary">
                Ahora mismo no hay ofertas abiertas
              </p>
              <p className="mx-auto mt-3 max-w-[55ch] text-gray-600">
                Los clubes publican a lo largo de toda la temporada. Crea tu perfil y te avisamos
                en cuanto se abra una que encaje contigo.
              </p>
              <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
                <Link href="/auth/register">
                  <Button className="w-full px-6 sm:w-auto">Avisadme de nuevas ofertas</Button>
                </Link>
                <Link href="/publicar">
                  <Button variant="outline" className="w-full px-6 sm:w-auto">
                    Soy un club, quiero publicar
                  </Button>
                </Link>
              </div>
            </div>
          ) : (
            <div className="relative">
              <div className={`grid items-stretch gap-6 ${cardGridCols(featuredOpportunities.length)}`}>
                {visibleOpportunities.map((opportunity) => (
                  <div key={opportunity.id} className="h-full [&>*]:h-full">
                    <OpportunityCard opportunity={opportunity} />
                  </div>
                ))}

                {lockedOpportunities.map((opportunity) => (
                  <div
                    key={opportunity.id}
                    aria-hidden
                    className="h-full select-none blur-[4px] [&>*]:h-full"
                    style={{ pointerEvents: 'none' }}
                  >
                    <OpportunityCard opportunity={opportunity} />
                  </div>
                ))}
              </div>

              {lockedOpportunities.length > 0 && (
                <div className="absolute inset-x-0 bottom-0 flex h-1/2 flex-col items-center justify-center gap-3 rounded-2xl bg-white/90 px-6 py-10">
                  <p className="text-center text-xl font-bold text-workhoops-primary">
                    {lockedOpportunities.length} ofertas más esperando
                  </p>
                  <p className="text-center text-sm text-gray-500">
                    Gratis para jugadores · Sin tarjeta de crédito
                  </p>
                  <Link href="/auth/register">
                    <Button className="px-8">Ver todas las ofertas</Button>
                  </Link>
                  {stats && stats.profiles >= MIN_STAT_TO_DISPLAY && (
                    <p className="text-xs text-gray-400">
                      Ya hay {stats.profiles.toLocaleString('es-ES')} perfiles de talento en WorkHoops
                    </p>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      {/* Cómo funciona */}
      <section className="py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            title="Cómo funciona"
            description="Tres pasos para que un club y un jugador acaben hablando."
          />

          <ol className="grid gap-px overflow-hidden rounded-2xl border border-gray-200 bg-gray-200 md:grid-cols-3">
            {[
              {
                title: 'Descubre',
                body: 'El club explora perfiles disponibles y el talento explora ofertas abiertas.',
              },
              {
                title: 'Contacta',
                body: 'El jugador aplica a la oferta o el club escribe directamente desde el perfil.',
              },
              {
                title: 'Cierra',
                body: 'La conversación sigue en WorkHoops hasta que hay acuerdo. Sin comisiones.',
              },
            ].map((step, index) => (
              <li key={step.title} className="bg-white p-8">
                <span className="text-sm font-semibold text-workhoops-accent">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <h3 className="mt-3 text-xl font-semibold text-workhoops-primary">{step.title}</h3>
                <p className="mt-2 text-gray-600">{step.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Cierre */}
      <section className="bg-workhoops-accent py-20">
        <div className="mx-auto max-w-7xl px-4 text-center sm:px-6 lg:px-8">
          <h2 className="mx-auto max-w-[20ch] text-3xl font-bold tracking-tight text-white lg:text-4xl">
            Un club buscando y un jugador disponible. Aquí se encuentran.
          </h2>
          <p className="mx-auto mt-4 max-w-[55ch] text-lg text-orange-50">
            Gratis para jugadores y entrenadores. La primera oferta de tu club, también.
          </p>
          <div className="mt-10 flex flex-col justify-center gap-3 sm:flex-row">
            <Link href="/auth/register">
              <Button
                size="lg"
                className="w-full bg-white px-8 py-6 text-base text-workhoops-primary hover:bg-orange-50 sm:w-auto"
              >
                Crear mi perfil gratis
              </Button>
            </Link>
            <Link href="/auth/register?rol=club">
              <Button
                size="lg"
                variant="outline"
                className="w-full border-2 border-white bg-transparent px-8 py-6 text-base text-white hover:bg-white hover:text-workhoops-primary sm:w-auto"
              >
                Soy un club, quiero fichar
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}
