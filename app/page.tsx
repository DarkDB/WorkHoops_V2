import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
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
          OR: [{ deadline: null }, { deadline: { gte: new Date() } }],
        },
        take: 6,
        orderBy: [{ publishedAt: 'desc' }],
        include: {
          organization: { select: { name: true, logo: true, verified: true } },
        },
      }),
      getSiteStats(),
      getHomeTalent(6),
    ])

    return { featuredOpportunities, stats, talent }
  } catch (error) {
    console.error('Error fetching home data:', error)
    return { featuredOpportunities: [], stats: null, talent: { profiles: [], total: 0 } }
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

// Una metrica por debajo de este valor resta credibilidad en vez de sumarla.
const MIN_STAT_TO_DISPLAY = 10

// Las rejillas se dimensionan por el contenido que hay, no por el que cabria.
function cardGridCols(count: number): string {
  if (count <= 1) return 'grid-cols-1 max-w-xl mx-auto'
  if (count === 2) return 'grid-cols-1 sm:grid-cols-2 max-w-4xl mx-auto'
  return 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'
}

/** La banda de seccion: el rotulo del cartel, tinta plana de borde a borde. */
function Band({
  children,
  tone = 'ink',
  href,
  action,
}: {
  children: React.ReactNode
  tone?: 'ink' | 'red' | 'blue'
  href?: string
  action?: string
}) {
  const tones = {
    ink: 'bg-ink text-paper',
    red: 'bg-hot text-paper',
    blue: 'bg-official text-paper',
  }

  return (
    <div className={`${tones[tone]} wh-ink-pull flex items-center justify-between gap-4 px-4 py-2.5 sm:px-6`}>
      <h2 className="wh-band text-base sm:text-lg">{children}</h2>
      {href && action && (
        <Link
          href={href}
          className="wh-band shrink-0 text-xs underline decoration-2 underline-offset-4 hover:no-underline sm:text-sm"
        >
          {action}
        </Link>
      )}
    </div>
  )
}

/** La ficha-cartel: cada perfil es su propio cartel pequeño, con direccion propia. */
function TalentBill({ profile }: { profile: HomeTalent }) {
  const available = profile.availabilityStatus && AVAILABILITY_LABELS[profile.availabilityStatus]
  const role = profile.role === 'jugador' ? 'Jugador' : 'Entrenador'
  const rows = [
    ['Puesto', profile.role === 'jugador' ? positionLabel(profile.position) || '—' : 'Entrenador'],
    ['Nivel', profile.currentLevel || '—'],
    ['Dónde', profile.city || '—'],
    ...(profile.role === 'jugador' && profile.height ? [['Altura', `${profile.height} cm`]] : []),
  ] as [string, string][]

  return (
    <Link
      href={`/talento/perfiles/${profile.id}`}
      className="group flex h-full flex-col border-2 border-ink bg-paper transition-colors hover:bg-paper-deep"
    >
      <div className="flex items-baseline justify-between gap-3 border-b-2 border-ink px-4 pb-2 pt-3">
        <span className="wh-band text-xs text-ink-soft">{role}</span>
        {profile.verified && (
          <span className="wh-band bg-official px-1.5 py-0.5 text-[10px] text-paper">Verificado</span>
        )}
      </div>

      <div className="px-4 pt-4">
        <h3 className="wh-display text-3xl text-ink sm:text-4xl">{profile.fullName}</h3>
      </div>

      <dl className="wh-figures mt-4 flex-1 px-4 text-sm">
        {rows.map(([label, value]) => (
          <div key={label} className="flex items-baseline justify-between gap-3 border-t border-ink/15 py-1.5">
            <dt className="wh-band text-[11px] text-ink-soft">{label}</dt>
            <dd className="truncate text-right font-medium text-ink">{value}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-4 flex items-center justify-between border-t-2 border-ink px-4 py-2.5">
        {available ? (
          <span className="wh-band text-xs text-hot">{available}</span>
        ) : (
          <span className="wh-band text-xs text-ink-soft">Ficha completa</span>
        )}
        <span className="wh-band text-xs text-ink underline decoration-2 underline-offset-4 group-hover:decoration-hot">
          Ver ficha
        </span>
      </div>
    </Link>
  )
}

export default async function HomePage() {
  const { featuredOpportunities, stats, talent } = await getHomeData()

  const statCards = stats
    ? [
        { value: stats.profiles, label: 'Fichas de talento' },
        { value: stats.opportunities, label: 'Ofertas publicadas' },
        { value: stats.users, label: 'Registrados' },
        { value: stats.organizations, label: 'Clubes verificados' },
      ].filter((card) => card.value >= MIN_STAT_TO_DISPLAY)
    : []

  const visibleOpportunities = featuredOpportunities.slice(0, 3)

  return (
    <div className="min-h-screen bg-paper">
      <Navbar />

      {/* El cartel: la hoja a sangre, sin costura de heroe */}
      <section className="border-b-4 border-ink">
        <div className="mx-auto max-w-7xl px-4 pb-8 pt-8 sm:px-6 lg:px-8 lg:pb-12 lg:pt-12">
          <h1 className="wh-display text-[13vw] leading-[0.86] text-ink sm:text-[9vw] lg:text-[7rem]">
            Baloncesto español.
            <br />
            <span className="text-hot">Quién está libre.</span>
          </h1>

          <div className="mt-6">
            <p className="max-w-[54ch] text-lg leading-relaxed text-ink-soft">
              El tablón del baloncesto que no sale en televisión: Tercera FEB, autonómicas y
              cantera. Los clubes miran quién está disponible sin registrarse.
            </p>

            <div className="mt-6 flex flex-col sm:flex-row">
              <Link
                id="cta-principal"
                href="/talento/perfiles"
                className="wh-band inline-flex items-center justify-center gap-2 border-2 border-hot bg-hot px-7 py-4 text-base text-paper transition-colors hover:bg-hot-deep hover:border-hot-deep"
              >
                Ver quién está libre
                <ArrowRight className="h-5 w-5" />
              </Link>
              <Link
                href="/auth/register"
                className="wh-band inline-flex items-center justify-center border-2 border-ink bg-paper px-7 py-4 text-base text-ink transition-colors hover:bg-ink hover:text-paper sm:border-l-0"
              >
                Crear mi ficha
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* La cartelera: lo que de verdad hay */}
      {talent.profiles.length > 0 && (
        <section className="border-b-4 border-ink">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="-mx-4 sm:-mx-6 lg:-mx-8">
              <Band
                tone="ink"
                href="/talento/perfiles"
                action={
                  talent.total > talent.profiles.length
                    ? `Las ${talent.total} fichas →`
                    : 'Todas las fichas →'
                }
              >
                Talento disponible
              </Band>
            </div>

            <div className={`grid gap-4 py-10 ${cardGridCols(talent.profiles.length)}`}>
              {talent.profiles.map((profile) => (
                <TalentBill key={profile.id} profile={profile} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Las cifras, en registro de datos */}
      {statCards.length >= 2 && (
        <section className="border-b-4 border-ink bg-paper-deep">
          <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
            <dl className="wh-figures grid grid-cols-2 gap-x-6 gap-y-6 sm:grid-cols-4">
              {statCards.map((card) => (
                <div key={card.label} className="border-l-4 border-ink pl-4">
                  <dd className="wh-display text-5xl text-ink lg:text-6xl">
                    {card.value.toLocaleString('es-ES')}
                  </dd>
                  <dt className="wh-band mt-1 text-xs text-ink-soft">{card.label}</dt>
                </div>
              ))}
            </dl>
          </div>
        </section>
      )}

      {/* Dos caminos */}
      <section className="border-b-4 border-ink">
        <div className="grid lg:grid-cols-2">
          <div className="flex flex-col border-b-4 border-ink bg-official px-6 py-12 text-paper lg:border-b-0 lg:border-r-4 lg:px-12 lg:py-16">
            <p className="wh-band text-xs text-paper/70">Para el club</p>
            <h2 className="wh-display mt-3 text-5xl lg:text-6xl">Fichas, no promesas</h2>
            <p className="mt-5 max-w-[48ch] flex-1 text-lg leading-relaxed text-paper/85">
              Entra y mira quién está disponible por puesto, categoría y provincia. No hace falta
              cuenta para mirar. Publicar tu primera oferta es gratis y puedes escribirla antes de
              registrarte.
            </p>
            <div className="mt-10 flex flex-col sm:flex-row">
              <Link
                href="/talento/perfiles"
                className="wh-band inline-flex items-center justify-center border-2 border-paper bg-paper px-6 py-3.5 text-ink transition-colors hover:bg-transparent hover:text-paper"
              >
                Ver talento
              </Link>
              <Link
                href="/publicar"
                className="wh-band inline-flex items-center justify-center border-2 border-paper px-6 py-3.5 text-paper transition-colors hover:bg-paper hover:text-ink sm:border-l-0"
              >
                Publicar oferta
              </Link>
            </div>
          </div>

          <div className="flex flex-col px-6 py-12 lg:px-12 lg:py-16">
            <p className="wh-band text-xs text-ink-soft">Para el jugador y el entrenador</p>
            <h2 className="wh-display mt-3 text-5xl text-ink lg:text-6xl">Tu ficha, en serio</h2>
            <p className="mt-5 max-w-[48ch] flex-1 text-lg leading-relaxed text-ink-soft">
              Puesto, categoría, altura y vídeo en una página con dirección propia que puedes
              mandar por WhatsApp. Es lo que ve un club cuando busca a alguien como tú, y te
              avisamos de cada oferta que encaje.
            </p>
            <div className="mt-10 flex flex-col sm:flex-row">
              <Link
                href="/auth/register"
                className="wh-band inline-flex items-center justify-center border-2 border-hot bg-hot px-6 py-3.5 text-paper transition-colors hover:bg-hot-deep hover:border-hot-deep"
              >
                Crear mi ficha
              </Link>
              <Link
                href="/oportunidades"
                className="wh-band inline-flex items-center justify-center border-2 border-ink px-6 py-3.5 text-ink transition-colors hover:bg-ink hover:text-paper sm:border-l-0"
              >
                Ver ofertas
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Ofertas abiertas */}
      <section className="border-b-4 border-ink">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="-mx-4 sm:-mx-6 lg:-mx-8">
            <Band tone="red" href="/oportunidades" action="Todas las ofertas →">
              Ofertas abiertas
            </Band>
          </div>

          <div className="py-10">
            {featuredOpportunities.length === 0 ? (
              <div className="border-2 border-dashed border-ink/40 px-6 py-14 text-center">
                <p className="wh-display text-4xl text-ink">Hoy no hay ninguna abierta</p>
                <p className="mx-auto mt-4 max-w-[55ch] text-ink-soft">
                  Los clubes publican a lo largo de toda la temporada. Deja tu ficha hecha y te
                  avisamos en cuanto se abra una que encaje contigo.
                </p>
                <div className="mt-8 flex flex-col justify-center sm:flex-row">
                  <Link
                    href="/auth/register"
                    className="wh-band inline-flex items-center justify-center border-2 border-hot bg-hot px-6 py-3.5 text-paper transition-colors hover:bg-hot-deep"
                  >
                    Avisadme de las nuevas
                  </Link>
                  <Link
                    href="/publicar"
                    className="wh-band inline-flex items-center justify-center border-2 border-ink px-6 py-3.5 text-ink transition-colors hover:bg-ink hover:text-paper sm:border-l-0"
                  >
                    Soy club, quiero publicar
                  </Link>
                </div>
              </div>
            ) : (
              <div className={`grid items-stretch gap-4 ${cardGridCols(visibleOpportunities.length)}`}>
                {visibleOpportunities.map((opportunity) => (
                  <div key={opportunity.id} className="h-full [&>*]:h-full">
                    <OpportunityCard opportunity={opportunity} />
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Cómo funciona */}
      <section className="border-b-4 border-ink">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="-mx-4 sm:-mx-6 lg:-mx-8">
            <Band tone="blue">Cómo funciona</Band>
          </div>

          <ol className="grid py-10 md:grid-cols-3">
            {[
              {
                n: '01',
                title: 'Mira',
                body: 'El club entra y ve quién está libre. El talento ve qué hay abierto. Sin cuenta, sin coste.',
              },
              {
                n: '02',
                title: 'Escribe',
                body: 'El jugador se postula a la oferta o el club contacta directamente desde la ficha.',
              },
              {
                n: '03',
                title: 'Cierra',
                body: 'Habláis y cerráis. WorkHoops no se mete en medio y no cobra comisión.',
              },
            ].map((step, index) => (
              <li
                key={step.n}
                className={`px-0 py-6 md:px-8 md:py-0 ${index > 0 ? 'border-t-2 border-ink/20 md:border-l-2 md:border-t-0' : 'md:pl-0'}`}
              >
                <span className="wh-display text-5xl text-hot">{step.n}</span>
                <h3 className="wh-display mt-2 text-3xl text-ink">{step.title}</h3>
                <p className="mt-3 max-w-[40ch] text-ink-soft">{step.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Cierre: la tinta roja se come la hoja */}
      <section className="bg-hot">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
          <h2 className="wh-display max-w-[14ch] text-6xl text-paper lg:text-8xl">
            Un club busca. Alguien está libre.
          </h2>
          <p className="mt-6 max-w-[55ch] text-lg text-paper">
            Gratis para jugadores y entrenadores. La primera oferta de tu club, también.
          </p>
          <div className="mt-10 flex flex-col sm:flex-row">
            <Link
              href="/auth/register"
              className="wh-band inline-flex items-center justify-center border-2 border-paper bg-paper px-7 py-4 text-base text-ink transition-colors hover:bg-ink hover:text-paper hover:border-ink"
            >
              Crear mi ficha
            </Link>
            <Link
              href="/auth/register?rol=club"
              className="wh-band inline-flex items-center justify-center border-2 border-paper px-7 py-4 text-base text-paper transition-colors hover:bg-paper hover:text-hot sm:border-l-0"
            >
              Soy club, quiero fichar
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}
