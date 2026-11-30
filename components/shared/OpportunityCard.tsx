'use client'

import Image from 'next/image'
import { useRouter } from 'next/navigation'
import { useSession } from 'next-auth/react'
import { CheckCircle, MapPin, Clock } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { getOpportunityTypeLabel, getOpportunityTypeColor, formatRelativeTime } from '@/lib/utils'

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
    <Card className="card-hover flex h-full flex-col">
      <CardHeader className="pb-4">
        <div className="flex justify-between items-start mb-2">
          <Badge className={getOpportunityTypeColor(opportunity.type)}>
            {getOpportunityTypeLabel(opportunity.type)}
          </Badge>
          {opportunity.verified && (
            <CheckCircle className="w-4 h-4 text-green-500 badge-pulse" />
          )}
        </div>
        <CardTitle className="text-lg line-clamp-2">
          {opportunity.title}
        </CardTitle>
        <div className="text-sm text-gray-600 flex items-center space-x-2">
          {opportunity.organization?.logo && (
            <div className="image-zoom w-4 h-4 rounded-full overflow-hidden">
              <Image
                src={opportunity.organization.logo}
                alt={opportunity.organization.name}
                width={16}
                height={16}
                className="w-full h-full object-cover"
              />
            </div>
          )}
          <span>{opportunity.organization?.name || 'Organizador individual'}</span>
          {opportunity.organization?.verified && (
            <CheckCircle className="w-3 h-3 text-blue-500" />
          )}
        </div>
      </CardHeader>

      <CardContent className="flex flex-1 flex-col">
        <div className="space-y-2 mb-4">
          <div className="flex items-center gap-2 text-sm text-gray-500">
            <MapPin className="h-4 w-4 shrink-0 text-gray-400" />
            <span>{opportunity.city}</span>
          </div>
          {opportunity.deadline && (
            <div className="flex items-center gap-2 text-sm text-orange-600">
              <Clock className="h-4 w-4 shrink-0" />
              <span>{formatRelativeTime(opportunity.deadline)}</span>
            </div>
          )}
        </div>

        <Button variant="outline" className="mt-auto w-full" onClick={handleVerDetalles}>
          Ver detalles
        </Button>
      </CardContent>
    </Card>
  )
}
