'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { toast } from 'sonner'
import {
  ArrowLeft,
  Users,
  CheckCircle,
  XCircle,
  Clock,
  Mail,
  User,
  Calendar,
  Briefcase,
  Search,
  Filter,
  Eye,
  Send
} from 'lucide-react'

interface TalentProfile {
  id: string
  fullName: string
  role: string
  position: string | null
  bio: string | null
  height: number | null
  weight: number | null
  videoUrl: string | null
  socialUrl: string | null
  city: string
  birthDate: string
}

interface Application {
  id: string
  state: string
  message: string | null
  createdAt: string
  user: {
    id: string
    name: string
    email: string
    image: string | null
    role: string
    createdAt: string
    talentProfile: TalentProfile | null
  }
}

interface Opportunity {
  id: string
  title: string
  slug: string
  type: string
  level: string
  city: string
  applications: Application[]
}

interface CandidatesManagerProps {
  opportunity: Opportunity
}

export default function CandidatesManager({ opportunity: initialOpportunity }: CandidatesManagerProps) {
  const [opportunity, setOpportunity] = useState(initialOpportunity)
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [selectedCandidate, setSelectedCandidate] = useState<Application | null>(null)
  const [isUpdating, setIsUpdating] = useState(false)

  // Filtrar candidatos
  const filteredApplications = opportunity.applications.filter(app => {
    const matchesSearch = 
      app.user.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      app.user.email.toLowerCase().includes(searchTerm.toLowerCase())
    
    const matchesStatus = statusFilter === 'all' || app.state === statusFilter

    return matchesSearch && matchesStatus
  })

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'aceptada':
        return 'bg-paper-deep text-ink'
      case 'en_revision':
        return 'bg-paper-deep text-official'
      case 'rechazada':
        return 'bg-paper-deep text-hot-deep'
      case 'pendiente':
        return 'bg-paper-deep text-hot-deep'
      default:
        return 'bg-paper-deep text-ink'
    }
  }

  const getStatusLabel = (status: string) => {
    const labels: Record<string, string> = {
      pendiente: 'Pendiente',
      en_revision: 'En Revisión',
      vista: 'Vista',
      aceptada: 'Aceptada',
      rechazada: 'Rechazada',
      // Compatibilidad con valores antiguos
      enviada: 'Pendiente',
      finalizada: 'Aceptada'
    }
    return labels[status] || status
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'aceptada':
        return <CheckCircle className="w-4 h-4" />
      case 'rechazada':
        return <XCircle className="w-4 h-4" />
      case 'en_revision':
        return <Clock className="w-4 h-4" />
      default:
        return <Send className="w-4 h-4" />
    }
  }

  const handleUpdateStatus = async (applicationId: string, newState: string) => {
    setIsUpdating(true)

    try {
      const response = await fetch(`/api/applications/${applicationId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ state: newState })
      })

      if (!response.ok) {
        const data = await response.json()
        throw new Error(data.error || 'Error al actualizar')
      }

      // Actualizar estado local
      setOpportunity(prev => ({
        ...prev,
        applications: prev.applications.map(app =>
          app.id === applicationId ? { ...app, state: newState } : app
        )
      }))

      toast.success('Estado actualizado', {
        description: `La solicitud ha sido marcada como ${getStatusLabel(newState)}`
      })
    } catch (error) {
      console.error('Error updating application:', error)
      toast.error('Error', {
        description: error instanceof Error ? error.message : 'Error al actualizar el estado'
      })
    } finally {
      setIsUpdating(false)
    }
  }

  const stats = {
    total: opportunity.applications.length,
    enviada: opportunity.applications.filter(a => a.state === 'pendiente').length,
    en_revision: opportunity.applications.filter(a => a.state === 'en_revision').length,
    aceptada: opportunity.applications.filter(a => a.state === 'aceptada').length,
    rechazada: opportunity.applications.filter(a => a.state === 'rechazada').length
  }

  return (
    <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-6">
        <Link href="/dashboard">
          <Button variant="ghost" size="sm" className="mb-4">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Volver al dashboard
          </Button>
        </Link>
        <h1 className="text-3xl font-bold text-ink flex items-center">
          <Users className="w-8 h-8 mr-3 text-workhoops-accent" />
          Candidatos
        </h1>
        <p className="text-ink-soft mt-2">
          {opportunity.title} - {opportunity.city}
        </p>
      </div>

      {/* Estadísticas */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-ink-soft">Total</p>
            <p className="text-2xl font-bold">{stats.total}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-ink-soft">Nuevas</p>
            <p className="text-2xl font-bold text-hot-deep">{stats.enviada}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-ink-soft">En Revisión</p>
            <p className="text-2xl font-bold text-official">{stats.en_revision}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-ink-soft">Aceptadas</p>
            <p className="text-2xl font-bold text-ink">{stats.aceptada}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-ink-soft">Rechazadas</p>
            <p className="text-2xl font-bold text-hot-deep">{stats.rechazada}</p>
          </CardContent>
        </Card>
      </div>

      {/* Filtros */}
      <Card className="mb-6">
        <CardContent className="p-4">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-ink-soft w-4 h-4" />
                <Input
                  placeholder="Buscar por nombre o email..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <div className="w-full md:w-48">
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger>
                  <Filter className="w-4 h-4 mr-2" />
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos los estados</SelectItem>
                  <SelectItem value="pendiente">Nuevas</SelectItem>
                  <SelectItem value="en_revision">En Revisión</SelectItem>
                  <SelectItem value="aceptada">Aceptadas</SelectItem>
                  <SelectItem value="rechazada">Rechazadas</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Lista de candidatos */}
      <Card>
        <CardHeader>
          <CardTitle>Candidatos ({filteredApplications.length})</CardTitle>
        </CardHeader>
        <CardContent>
          {filteredApplications.length === 0 ? (
            <div className="text-center py-12 text-ink-soft">
              <Users className="w-16 h-16 mx-auto mb-4 text-ink-soft" />
              <p className="text-lg font-medium mb-2">
                {opportunity.applications.length === 0 
                  ? 'Aún no hay candidatos' 
                  : 'No se encontraron candidatos con estos filtros'}
              </p>
              <p className="text-sm">
                {opportunity.applications.length === 0 
                  ? 'Cuando alguien aplique a esta oferta, aparecerá aquí.'
                  : 'Intenta ajustar los filtros de búsqueda.'}
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredApplications.map((application) => (
                <div 
                  key={application.id} 
                  className="border border-ink p-4 hover:bg-paper-deep transition-colors"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-start space-x-4 flex-1">
                      <Avatar className="w-12 h-12">
                        <AvatarImage src={application.user.image || undefined} />
                        <AvatarFallback>
                          {application.user.name?.charAt(0) || 'U'}
                        </AvatarFallback>
                      </Avatar>
                      
                      <div className="flex-1">
                        <div className="flex items-center space-x-2 mb-1">
                          <h3 className="font-semibold text-ink">
                            {application.user.name || 'Sin nombre'}
                          </h3>
                          <Badge className={getStatusColor(application.state)}>
                            <span className="flex items-center space-x-1">
                              {getStatusIcon(application.state)}
                              <span className="ml-1">{getStatusLabel(application.state)}</span>
                            </span>
                          </Badge>
                        </div>
                        
                        <div className="flex flex-wrap gap-3 text-sm text-ink-soft mb-2">
                          <div className="flex items-center">
                            <Mail className="w-3 h-3 mr-1" />
                            {application.user.email}
                          </div>
                          <div className="flex items-center">
                            <User className="w-3 h-3 mr-1" />
                            {application.user.role}
                          </div>
                          <div className="flex items-center">
                            <Calendar className="w-3 h-3 mr-1" />
                            {new Date(application.createdAt).toLocaleDateString('es-ES')}
                          </div>
                        </div>

                        {application.user.talentProfile && (
                          <div className="text-sm text-ink-soft bg-paper-deep px-3 py-2 inline-block">
                            <Briefcase className="w-3 h-3 inline mr-1" />
                            {application.user.talentProfile.role}
                            {application.user.talentProfile.position && ` - ${application.user.talentProfile.position}`}
                          </div>
                        )}

                        {application.message && (
                          <div className="mt-2 text-sm text-ink italic bg-paper-deep p-2 rounded">
                            &quot;{application.message}&quot;
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-col space-y-2 ml-4">
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => setSelectedCandidate(application)}
                          >
                            <Eye className="w-4 h-4 mr-1" />
                            Ver perfil
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
                          <DialogHeader>
                            <DialogTitle>Perfil del Candidato</DialogTitle>
                            <DialogDescription>
                              Información completa del candidato
                            </DialogDescription>
                          </DialogHeader>
                          {selectedCandidate && (
                            <div className="space-y-4">
                              <div className="flex items-center space-x-4">
                                <Avatar className="w-16 h-16">
                                  <AvatarImage src={selectedCandidate.user.image || undefined} />
                                  <AvatarFallback className="text-2xl">
                                    {selectedCandidate.user.name?.charAt(0) || 'U'}
                                  </AvatarFallback>
                                </Avatar>
                                <div>
                                  <h3 className="text-xl font-bold">{selectedCandidate.user.name}</h3>
                                  <p className="text-ink-soft">{selectedCandidate.user.email}</p>
                                  <Badge className="mt-1">{selectedCandidate.user.role}</Badge>
                                </div>
                              </div>

                              {selectedCandidate.user.talentProfile ? (
                                <div className="space-y-3">
                                  <div className="border-t pt-3">
                                    <h4 className="font-semibold mb-2">Información Deportiva</h4>
                                    <div className="grid grid-cols-2 gap-3 text-sm">
                                      <div>
                                        <p className="text-ink-soft">Rol:</p>
                                        <p className="font-medium">{selectedCandidate.user.talentProfile.role}</p>
                                      </div>
                                      {selectedCandidate.user.talentProfile.position && (
                                        <div>
                                          <p className="text-ink-soft">Posición:</p>
                                          <p className="font-medium">{selectedCandidate.user.talentProfile.position}</p>
                                        </div>
                                      )}
                                      <div>
                                        <p className="text-ink-soft">Ciudad:</p>
                                        <p className="font-medium">{selectedCandidate.user.talentProfile.city}</p>
                                      </div>
                                      <div>
                                        <p className="text-ink-soft">Edad:</p>
                                        <p className="font-medium">
                                          {new Date().getFullYear() - new Date(selectedCandidate.user.talentProfile.birthDate).getFullYear()} años
                                        </p>
                                      </div>
                                      {selectedCandidate.user.talentProfile.height && (
                                        <div>
                                          <p className="text-ink-soft">Altura:</p>
                                          <p className="font-medium">{selectedCandidate.user.talentProfile.height} cm</p>
                                        </div>
                                      )}
                                      {selectedCandidate.user.talentProfile.weight && (
                                        <div>
                                          <p className="text-ink-soft">Peso:</p>
                                          <p className="font-medium">{selectedCandidate.user.talentProfile.weight} kg</p>
                                        </div>
                                      )}
                                    </div>
                                  </div>

                                  {selectedCandidate.user.talentProfile.bio && (
                                    <div className="border-t pt-3">
                                      <h4 className="font-semibold mb-2">Biografía</h4>
                                      <p className="text-sm text-ink">{selectedCandidate.user.talentProfile.bio}</p>
                                    </div>
                                  )}

                                  {(selectedCandidate.user.talentProfile.videoUrl || selectedCandidate.user.talentProfile.socialUrl) && (
                                    <div className="border-t pt-3">
                                      <h4 className="font-semibold mb-2">Enlaces</h4>
                                      <div className="space-y-2">
                                        {selectedCandidate.user.talentProfile.videoUrl && (
                                          <a 
                                            href={selectedCandidate.user.talentProfile.videoUrl} 
                                            target="_blank" 
                                            rel="noopener noreferrer"
                                            className="text-sm text-official hover:underline block"
                                          >
                                            📹 Video destacado
                                          </a>
                                        )}
                                        {selectedCandidate.user.talentProfile.socialUrl && (
                                          <a 
                                            href={selectedCandidate.user.talentProfile.socialUrl} 
                                            target="_blank" 
                                            rel="noopener noreferrer"
                                            className="text-sm text-official hover:underline block"
                                          >
                                            🔗 Redes sociales
                                          </a>
                                        )}
                                      </div>
                                    </div>
                                  )}

                                  <div className="border-t pt-3">
                                    <Link href={`/talento/perfiles/${selectedCandidate.user.talentProfile.id}`} target="_blank">
                                      <Button variant="outline" className="w-full">
                                        Ver perfil completo
                                      </Button>
                                    </Link>
                                  </div>
                                </div>
                              ) : (
                                <div className="text-center py-8 text-ink-soft">
                                  <User className="w-12 h-12 mx-auto mb-3 text-ink-soft" />
                                  <p>Este usuario no ha completado su perfil de talento</p>
                                </div>
                              )}
                            </div>
                          )}
                        </DialogContent>
                      </Dialog>

                      {application.state !== 'aceptada' && application.state !== 'rechazada' && (
                        <div className="flex space-x-2">
                          <Button
                            size="sm"
                            className="bg-ink hover:bg-ink"
                            onClick={() => handleUpdateStatus(application.id, 'aceptada')}
                            disabled={isUpdating}
                          >
                            <CheckCircle className="w-4 h-4" />
                          </Button>
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => handleUpdateStatus(application.id, 'rechazada')}
                            disabled={isUpdating}
                          >
                            <XCircle className="w-4 h-4" />
                          </Button>
                        </div>
                      )}

                      {application.state === 'pendiente' && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleUpdateStatus(application.id, 'en_revision')}
                          disabled={isUpdating}
                        >
                          <Clock className="w-4 h-4 mr-1" />
                          Revisar
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
