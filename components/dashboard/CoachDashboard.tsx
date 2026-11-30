import Link from 'next/link'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Briefcase,
  Calendar,
  Clock,
  MapPin,
  Star,
  User,
  GraduationCap,
  Bell,
  CheckCircle2
} from 'lucide-react'

type ApplicationItem = {
  id: string
  state: string
  createdAt: Date
  opportunity: {
    title: string
    type: string
    slug: string
    city: string | null
    organization: {
      name: string
    } | null
  }
}

type RecommendationItem = {
  id: string
  title: string
  type: string
  slug: string
  city: string | null
  deadline: Date | null
  organization: {
    name: string
  } | null
}

interface CoachDashboardProps {
  applications: ApplicationItem[]
  recommendations: RecommendationItem[]
  coachProfile: {
    currentGoal: string | null
    availability: string | null
    currentLevel: string | null
  } | null
}

const getStatusColor = (status: string) => {
  switch (status) {
    case 'aceptada':
      return 'bg-paper-deep text-ink'
    case 'en_revision':
      return 'bg-paper-deep text-official'
    case 'rechazada':
      return 'bg-paper-deep text-hot-deep'
    default:
      return 'bg-paper-deep text-ink'
  }
}

const getStatusLabel = (status: string) => {
  const labels: Record<string, string> = {
    enviada: 'Enviada',
    en_revision: 'En revisión',
    aceptada: 'Aceptada',
    rechazada: 'Rechazada',
    finalizada: 'Finalizada'
  }
  return labels[status] || status
}

export default function CoachDashboard({ applications, recommendations, coachProfile }: CoachDashboardProps) {
  return (
    <div className="grid lg:grid-cols-3 gap-8">
      <div className="lg:col-span-2 space-y-8">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Briefcase className="w-5 h-5" />
              Procesos abiertos para entrenador
            </CardTitle>
          </CardHeader>
          <CardContent>
            {applications.length === 0 ? (
              <div className="text-center py-8 text-ink-soft">
                <Briefcase className="w-12 h-12 mx-auto mb-3 text-ink-soft" />
                <p>Aún no has aplicado a oportunidades de staff técnico</p>
                <Link href="/oportunidades">
                  <Button variant="outline" size="sm" className="mt-4">
                    Explorar ofertas para entrenador
                  </Button>
                </Link>
              </div>
            ) : (
              <div className="space-y-4">
                {applications.map((application) => (
                  <div key={application.id} className="border border-ink p-4 hover:bg-paper-deep transition-colors">
                    <div className="flex items-start justify-between mb-2">
                      <h3 className="font-medium text-ink">{application.opportunity.title}</h3>
                      <Badge className={getStatusColor(application.state)}>{getStatusLabel(application.state)}</Badge>
                    </div>
                    <p className="text-sm text-ink-soft mb-2">{application.opportunity.organization?.name || 'Organización'}</p>
                    <div className="flex items-center text-xs text-ink-soft">
                      <Calendar className="w-3 h-3 mr-1" />
                      Aplicado el {new Date(application.createdAt).toLocaleDateString('es-ES')}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Star className="w-5 h-5" />
              Oportunidades recomendadas para entrenador
            </CardTitle>
          </CardHeader>
          <CardContent>
            {recommendations.length === 0 ? (
              <div className="text-ink-soft text-sm">No hay recomendaciones disponibles en este momento.</div>
            ) : (
              <div className="space-y-4">
                {recommendations.map((rec) => (
                  <div key={rec.id} className="border border-ink p-4 hover: transition-shadow">
                    <h3 className="font-medium text-ink text-sm">{rec.title}</h3>
                    <p className="text-sm text-ink-soft mt-1">{rec.organization?.name || 'Organización'}</p>
                    <div className="mt-2 space-y-1">
                      <div className="flex items-center text-xs text-ink-soft">
                        <MapPin className="w-3 h-3 mr-1" />
                        {rec.city || 'España'}
                      </div>
                      {rec.deadline && (
                        <div className="flex items-center text-xs text-hot">
                          <Clock className="w-3 h-3 mr-1" />
                          Cierra {new Date(rec.deadline).toLocaleDateString('es-ES')}
                        </div>
                      )}
                    </div>
                    <Link href={`/oportunidades/${rec.slug}`}>
                      <Button size="sm" className="w-full mt-3">
                        Ver oportunidad
                      </Button>
                    </Link>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="space-y-6">
        <Card className="bg-paper-deep border-official">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2 text-official">
              <GraduationCap className="w-5 h-5" />
              Tu perfil profesional
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div>
              <p className="text-official font-medium">Nivel actual</p>
              <p className="text-official">{coachProfile?.currentLevel || 'No definido'}</p>
            </div>
            <div>
              <p className="text-official font-medium">Disponibilidad</p>
              <p className="text-official">{coachProfile?.availability || 'No definida'}</p>
            </div>
            <div>
              <p className="text-official font-medium">Objetivo</p>
              <p className="text-official">{coachProfile?.currentGoal || 'Sin objetivo configurado'}</p>
            </div>
            <Link href="/profile/complete">
              <Button variant="outline" className="w-full mt-2 border-official text-official hover:bg-paper-deep">
                <CheckCircle2 className="w-4 h-4 mr-2" />
                Actualizar perfil de entrenador
              </Button>
            </Link>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Acciones rápidas</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <Link href="/oportunidades">
              <Button variant="outline" className="w-full justify-start">
                <Briefcase className="w-4 h-4 mr-2" />
                Buscar oportunidades
              </Button>
            </Link>
            <Link href="/dashboard/applications">
              <Button variant="outline" className="w-full justify-start">
                <Calendar className="w-4 h-4 mr-2" />
                Ver mis procesos
              </Button>
            </Link>
            <Link href="/profile/complete">
              <Button variant="outline" className="w-full justify-start">
                <User className="w-4 h-4 mr-2" />
                Editar perfil entrenador
              </Button>
            </Link>
            <Link href="/dashboard/notifications">
              <Button variant="outline" className="w-full justify-start">
                <Bell className="w-4 h-4 mr-2" />
                Preferencias de email
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
