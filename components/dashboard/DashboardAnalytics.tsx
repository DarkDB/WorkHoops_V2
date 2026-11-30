'use client'

import { useEffect, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { 
  TrendingUp, 
  Users, 
  Eye, 
  CheckCircle, 
  XCircle, 
  Clock,
  Briefcase,
  Heart,
  Trophy,
  ArrowDown
} from 'lucide-react'
import { Progress } from '@/components/ui/progress'

interface Analytics {
  role: string
  // Club/Agencia
  totalOpportunities?: number
  activeOpportunities?: number
  totalApplications?: number
  applicationsByState?: {
    pending: number
    viewed: number
    accepted: number
    rejected: number
  }
  responseRate?: number
  mostPopular?: {
    title: string
    applications: number
  } | null
  // Jugador/Entrenador
  pendingApplications?: number
  acceptedApplications?: number
  rejectedApplications?: number
  viewedApplications?: number
  successRate?: number
  favoritesCount?: number
  profileViews?: number
}

export function DashboardAnalytics() {
  const [analytics, setAnalytics] = useState<Analytics | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchAnalytics()
  }, [])

  const fetchAnalytics = async () => {
    try {
      const response = await fetch('/api/dashboard/analytics')
      const data = await response.json()
      setAnalytics(data)
    } catch (error) {
      console.error('Error fetching analytics:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[1, 2, 3, 4].map(i => (
          <Card key={i} className="animate-pulse">
            <CardContent className="p-6">
              <div className="h-20 bg-paper-deep rounded"></div>
            </CardContent>
          </Card>
        ))}
      </div>
    )
  }

  if (!analytics) {
    return null
  }

  // Renderizado para Clubs/Agencias
  if (analytics.role === 'club' || analytics.role === 'agencia') {
    return (
      <div className="space-y-6">
        {/* Stats principales */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card className="hover: transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-ink-soft">
                Ofertas Publicadas
              </CardTitle>
              <Briefcase className="w-4 h-4 text-workhoops-accent" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-ink">
                {analytics.totalOpportunities || 0}
              </div>
              <p className="text-xs text-ink-soft mt-1">
                {analytics.activeOpportunities || 0} activas
              </p>
            </CardContent>
          </Card>

          <Card className="hover: transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-ink-soft">
                Total Aplicaciones
              </CardTitle>
              <Users className="w-4 h-4 text-official" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-ink">
                {analytics.totalApplications || 0}
              </div>
              <p className="text-xs text-ink-soft mt-1">
                candidatos interesados
              </p>
            </CardContent>
          </Card>

          <Card className="hover: transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-ink-soft">
                Tasa de Respuesta
              </CardTitle>
              <TrendingUp className="w-4 h-4 text-ink" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-ink">
                {analytics.responseRate || 0}%
              </div>
              <Progress value={analytics.responseRate || 0} className="mt-2" />
            </CardContent>
          </Card>

          <Card className="hover: transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-ink-soft">
                Pendientes
              </CardTitle>
              <Clock className="w-4 h-4 text-hot" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-ink">
                {analytics.applicationsByState?.pending || 0}
              </div>
              <p className="text-xs text-ink-soft mt-1">
                por revisar
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Desglose de aplicaciones */}
        <div className="grid md:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Estado de Aplicaciones</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-hot" />
                  <span className="text-sm">Pendientes</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-semibold">{analytics.applicationsByState?.pending || 0}</span>
                  <Progress 
                    value={(analytics.applicationsByState?.pending || 0) / (analytics.totalApplications || 1) * 100} 
                    className="w-20"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Eye className="w-4 h-4 text-official" />
                  <span className="text-sm">Vistas</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-semibold">{analytics.applicationsByState?.viewed || 0}</span>
                  <Progress 
                    value={(analytics.applicationsByState?.viewed || 0) / (analytics.totalApplications || 1) * 100} 
                    className="w-20"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-ink" />
                  <span className="text-sm">Aceptadas</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-semibold">{analytics.applicationsByState?.accepted || 0}</span>
                  <Progress 
                    value={(analytics.applicationsByState?.accepted || 0) / (analytics.totalApplications || 1) * 100} 
                    className="w-20"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <XCircle className="w-4 h-4 text-hot-deep" />
                  <span className="text-sm">Rechazadas</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-semibold">{analytics.applicationsByState?.rejected || 0}</span>
                  <Progress 
                    value={(analytics.applicationsByState?.rejected || 0) / (analytics.totalApplications || 1) * 100} 
                    className="w-20"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {analytics.mostPopular && (
            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <Trophy className="w-4 h-4 text-hot" />
                  Oferta Más Popular
                </CardTitle>
              </CardHeader>
              <CardContent>
                <h3 className="font-semibold text-lg text-ink mb-2">
                  {analytics.mostPopular.title}
                </h3>
                <div className="flex items-center gap-2 text-ink-soft">
                  <Users className="w-4 h-4" />
                  <span className="text-2xl font-bold text-workhoops-accent">
                    {analytics.mostPopular.applications}
                  </span>
                  <span className="text-sm">aplicaciones recibidas</span>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    )
  }

  // Renderizado para Jugadores/Entrenadores
  if (analytics.role === 'jugador' || analytics.role === 'entrenador') {
    return (
      <div className="space-y-6">
        {/* Stats principales */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card className="hover: transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-ink-soft">
                Mis Aplicaciones
              </CardTitle>
              <Briefcase className="w-4 h-4 text-workhoops-accent" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-ink">
                {analytics.totalApplications || 0}
              </div>
              <p className="text-xs text-ink-soft mt-1">
                ofertas aplicadas
              </p>
            </CardContent>
          </Card>

          <Card className="hover: transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-ink-soft">
                Tasa de Éxito
              </CardTitle>
              <TrendingUp className="w-4 h-4 text-ink" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-ink">
                {analytics.successRate || 0}%
              </div>
              <Progress value={analytics.successRate || 0} className="mt-2" />
            </CardContent>
          </Card>

          <Card className="hover: transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-ink-soft">
                Vistas del Perfil
              </CardTitle>
              <Eye className="w-4 h-4 text-official" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-ink">
                {analytics.profileViews || 0}
              </div>
              <p className="text-xs text-ink-soft mt-1">
                Visitas acumuladas a tu perfil
              </p>
            </CardContent>
          </Card>

          <Card className="hover: transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-ink-soft">
                Favoritos
              </CardTitle>
              <Heart className="w-4 h-4 text-hot-deep" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-ink">
                {analytics.favoritesCount || 0}
              </div>
              <p className="text-xs text-ink-soft mt-1">
                ofertas guardadas
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Desglose de aplicaciones */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Estado de Mis Aplicaciones</CardTitle>
          </CardHeader>
          <CardContent className="grid md:grid-cols-4 gap-4">
            <div className="bg-paper-deep p-4">
              <div className="flex items-center gap-2 mb-2">
                <Clock className="w-5 h-5 text-hot" />
                <span className="text-sm font-medium text-hot-deep">Pendientes</span>
              </div>
              <div className="text-3xl font-bold text-hot">
                {analytics.pendingApplications || 0}
              </div>
            </div>

            <div className="bg-paper-deep p-4">
              <div className="flex items-center gap-2 mb-2">
                <Eye className="w-5 h-5 text-official" />
                <span className="text-sm font-medium text-official">Vistas</span>
              </div>
              <div className="text-3xl font-bold text-official">
                {analytics.viewedApplications || 0}
              </div>
            </div>

            <div className="bg-paper-deep p-4">
              <div className="flex items-center gap-2 mb-2">
                <CheckCircle className="w-5 h-5 text-ink" />
                <span className="text-sm font-medium text-ink">Aceptadas</span>
              </div>
              <div className="text-3xl font-bold text-ink">
                {analytics.acceptedApplications || 0}
              </div>
            </div>

            <div className="bg-paper-deep p-4">
              <div className="flex items-center gap-2 mb-2">
                <XCircle className="w-5 h-5 text-hot-deep" />
                <span className="text-sm font-medium text-hot-deep">Rechazadas</span>
              </div>
              <div className="text-3xl font-bold text-hot-deep">
                {analytics.rejectedApplications || 0}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  return null
}
