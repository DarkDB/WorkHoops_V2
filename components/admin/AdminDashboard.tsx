'use client'

import Link from 'next/link'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import {
  Users,
  Briefcase,
  FileCheck,
  FileText,
  Shield,
  TrendingUp,
  Settings,
  Upload
} from 'lucide-react'

interface AdminDashboardProps {
  totalUsers: number
  totalOpportunities: number
  pendingOpportunities: number
  totalApplications: number
}

export default function AdminDashboard({
  totalUsers,
  totalOpportunities,
  pendingOpportunities,
  totalApplications
}: AdminDashboardProps) {
  return (
    <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-ink flex items-center">
          <Shield className="w-8 h-8 mr-3 text-workhoops-accent" />
          Panel de Administración
        </h1>
        <p className="text-ink-soft mt-2">Gestiona usuarios, ofertas y contenido de WorkHoops</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-ink-soft">Total Usuarios</p>
                <p className="text-3xl font-bold text-ink">{totalUsers}</p>
              </div>
              <div className="w-12 h-12 bg-paper-deep flex items-center justify-center">
                <Users className="w-6 h-6 text-official" />
              </div>
            </div>
            <div className="mt-2">
              <Link href="/admin/users">
                <Button variant="link" size="sm" className="p-0 h-auto text-xs text-official">
                  Ver usuarios →
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-ink-soft">Total Ofertas</p>
                <p className="text-3xl font-bold text-ink">{totalOpportunities}</p>
              </div>
              <div className="w-12 h-12 bg-paper-deep flex items-center justify-center">
                <Briefcase className="w-6 h-6 text-ink" />
              </div>
            </div>
            <div className="mt-2">
              <Link href="/admin/opportunities">
                <Button variant="link" size="sm" className="p-0 h-auto text-xs text-ink">
                  Ver ofertas →
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-ink-soft">Pendientes</p>
                <p className="text-3xl font-bold text-ink">{pendingOpportunities}</p>
              </div>
              <div className="w-12 h-12 bg-paper-deep flex items-center justify-center">
                <FileCheck className="w-6 h-6 text-hot-deep" />
              </div>
            </div>
            <div className="mt-2 text-sm text-hot-deep">
              Requieren revisión
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-ink-soft">Solicitudes</p>
                <p className="text-3xl font-bold text-ink">{totalApplications}</p>
              </div>
              <div className="w-12 h-12 bg-paper-deep flex items-center justify-center">
                <TrendingUp className="w-6 h-6 text-official" />
              </div>
            </div>
            <div className="mt-2 text-sm text-ink-soft">
              Total de aplicaciones
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Actions */}
      <div className="grid lg:grid-cols-2 xl:grid-cols-4 gap-6">
        <Card className="hover: transition-shadow">
          <CardHeader>
            <CardTitle className="flex items-center">
              <Briefcase className="w-5 h-5 mr-2 text-workhoops-accent" />
              Gestión de Ofertas
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-ink-soft mb-4">
              Revisa, aprueba o rechaza ofertas publicadas por clubs y agencias.
            </p>
            <Link href="/admin/opportunities">
              <Button className="w-full bg-workhoops-accent hover:bg-hot-deep">
                Ver ofertas
              </Button>
            </Link>
          </CardContent>
        </Card>

        <Card className="hover: transition-shadow">
          <CardHeader>
            <CardTitle className="flex items-center">
              <Users className="w-5 h-5 mr-2 text-official" />
              Gestión de Usuarios
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-ink-soft mb-4">
              Administra usuarios, suscripciones y pagos en el sistema.
            </p>
            <Link href="/admin/users">
              <Button className="w-full bg-official hover:bg-official">
                Ver usuarios
              </Button>
            </Link>
          </CardContent>
        </Card>

        <Card className="hover: transition-shadow">
          <CardHeader>
            <CardTitle className="flex items-center">
              <FileText className="w-5 h-5 mr-2 text-ink" />
              Recursos y Contenido
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-ink-soft mb-4">
              Crea y gestiona artículos, guías y recursos para la comunidad.
            </p>
            <Link href="/admin/recursos">
              <Button className="w-full bg-ink hover:bg-ink">
                Gestionar recursos
              </Button>
            </Link>
          </CardContent>
        </Card>

        <Card className="hover: transition-shadow border-2 border-hot">
          <CardHeader>
            <CardTitle className="flex items-center">
              <Briefcase className="w-5 h-5 mr-2 text-hot" />
              Oferta rápida y enlaces
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-ink-soft mb-4">
              Convierte el anuncio de un club en una oferta y genera enlaces con seguimiento por club.
            </p>
            <Link href="/admin/oferta-rapida">
              <Button className="w-full bg-workhoops-accent hover:bg-hot-deep">
                Abrir
              </Button>
            </Link>
          </CardContent>
        </Card>

        <Card className="hover: transition-shadow border-2 border-official">
          <CardHeader>
            <CardTitle className="flex items-center">
              <Upload className="w-5 h-5 mr-2 text-official" />
              Importación Masiva
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-ink-soft mb-4">
              Importa jugadores, entrenadores, clubes y ofertas mediante CSV.
            </p>
            <Link href="/admin/importar">
              <Button className="w-full bg-official hover:bg-paper-deep">
                Importar datos
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>

      {/* Quick Stats */}
      <div className="mt-8">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Settings className="w-5 h-5 mr-2" />
              Sistema
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-3 gap-4 text-sm">
              <div className="bg-paper-deep p-4">
                <p className="text-ink-soft mb-1">Estado del sistema</p>
                <p className="font-semibold text-ink">✓ Operativo</p>
              </div>
              <div className="bg-paper-deep p-4">
                <p className="text-ink-soft mb-1">Base de datos</p>
                <p className="font-semibold text-ink">✓ Conectada</p>
              </div>
              <div className="bg-paper-deep p-4">
                <p className="text-ink-soft mb-1">Servicios de email</p>
                <p className="font-semibold text-ink">✓ Activo</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
