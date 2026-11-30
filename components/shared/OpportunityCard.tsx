'use client'

import Image from 'next/image'
import { useRouter } from 'next/navigation'
import { useSession } from 'next-auth/react'
import { CheckCircle } from 'lucide-react'
import { getOpportunityTypeLabel, formatRelativeTime } from '@/lib/utils'

interface OpportunityCardProps {
  opportunity: {
    id: string
    slug: string
    title: string
    type: string
    city: string
    verified: boolean
    deadline: Date | null
    organization: {
      name: string
      logo: string | null
      verified: boolean
    } | null
  }
}

export function OpportunityCard({ opportunity }: OpportunityCardProps) {
  const { data: session } = useSession()
  const router = useRouter()

  function handleVerDetalles() {
    if (!session) {
      router.push(`/auth/register?redirect=/oportunidades/${opportunity.slug}`)
    } else {
      router.push(`/oportunidades/${opportunity.slug}`)
    }
  }

  return (
    <div className="flex h-full flex-col border-2 border-ink bg-paper transition-colors hover:bg-paper-deep">
      <div className="flex items-center justify-between gap-3 border-b-2 border-ink px-4 py-2">
        <span className="wh-band text-xs text-ink-soft">
          {getOpportunityTypeLabel(opportunity.type)}
        </span>
        {opportunity.verified && (
          <span className="wh-band bg-official px-1.5 py-0.5 text-[10px] text-paper">Revisada</span>
        )}
      </div>

      <div className="flex flex-1 flex-col px-4 pb-4 pt-4">
        <h3 className="wh-display text-3xl text-ink">{opportunity.title}</h3>

        <div className="mt-3 flex items-center gap-2 text-sm text-ink-soft">
          {opportunity.organization?.logo && (
            <span className="h-4 w-4 overflow-hidden">
              <Image
                src={opportunity.organization.logo}
                alt={opportunity.organization.name}
                width={16}
                height={16}
                className="h-full w-full object-cover"
              />
            </span>
          )}
          <span>{opportunity.organization?.name || 'Organizador individual'}</span>
          {opportunity.organization?.verified && (
            <CheckCircle className="h-3.5 w-3.5 shrink-0 text-official" />
          )}
        </div>

        <dl className="wh-figures mt-4 text-sm">
          <div className="flex items-baseline justify-between gap-3 border-t border-ink/15 py-1.5">
            <dt className="wh-band text-[11px] text-ink-soft">Dónde</dt>
            <dd className="truncate text-right font-medium text-ink">{opportunity.city}</dd>
          </div>
          {opportunity.deadline && (
            <div className="flex items-baseline justify-between gap-3 border-t border-ink/15 py-1.5">
              <dt className="wh-band text-[11px] text-ink-soft">Cierra</dt>
              <dd className="text-right font-medium text-hot">
                {formatRelativeTime(opportunity.deadline)}
              </dd>
            </div>
          )}
        </dl>

        <button
          type="button"
          onClick={handleVerDetalles}
          className="wh-band mt-auto w-full border-2 border-ink bg-paper px-4 py-2.5 pt-3 text-sm text-ink transition-colors hover:bg-ink hover:text-paper"
        >
          Ver la oferta
        </button>
      </div>
    </div>
  )
}
