import Link from 'next/link'

/** Lo que la ficha en formato cartel necesita; la home y el listado la comparten. */
export type TalentBillData = {
  id: string
  fullName: string
  role: 'jugador' | 'entrenador'
  city: string | null
  position: string | null
  currentLevel: string | null
  height: number | null
  availabilityStatus: string | null
  verified: boolean
  /** Solo el listado lo pasa; la home no muestra edades. */
  age?: number | null
}

export const POSITION_LABELS: Record<string, string> = {
  base: 'Base',
  escolta: 'Escolta',
  alero: 'Alero',
  ala_pivot: 'Ala-pívot',
  'ala-pivot': 'Ala-pívot',
  pivot: 'Pívot',
}

export function positionLabel(position: string | null): string | null {
  if (!position) return null
  return POSITION_LABELS[position.toLowerCase()] || position
}

export const AVAILABILITY_LABELS: Record<string, string> = {
  AVAILABLE: 'Disponible',
  OPEN_TO_OFFERS: 'Abierto a ofertas',
}

export function TalentBill({ profile }: { profile: TalentBillData }) {
  const available = profile.availabilityStatus && AVAILABILITY_LABELS[profile.availabilityStatus]
  const role = profile.role === 'jugador' ? 'Jugador' : 'Entrenador'
  const rows = [
    ['Puesto', profile.role === 'jugador' ? positionLabel(profile.position) || '—' : 'Entrenador'],
    ['Nivel', profile.currentLevel || '—'],
    ['Dónde', profile.city || '—'],
    ...(profile.role === 'jugador' && profile.height ? [['Altura', `${profile.height} cm`]] : []),
    ...(profile.age ? [['Edad', `${profile.age} años`]] : []),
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
