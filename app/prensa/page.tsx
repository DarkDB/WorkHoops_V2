import Link from 'next/link'
import { Download, ExternalLink, Calendar, Users, TrendingUp, Award } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Navbar } from '@/components/shared/Navbar'
import { getSiteStats } from '@/lib/site-stats'

const pressReleases = [
  {
    date: '2024-09-15',
    title: 'WorkHoops refuerza su foco en reclutamiento para clubes',
    excerpt: 'La plataforma avanza hacia un producto más útil para scouting, contacto e interés de jugadores.',
    category: 'Crecimiento'
  },
  {
    date: '2024-08-20',
    title: 'Nueva página pública para clubes y captación directa de jugadores',
    excerpt: 'Los clubes ya pueden compartir su página pública y recibir leads desde WorkHoops.',
    category: 'Producto'
  },
  {
    date: '2024-07-10',
    title: 'Mejoras en el flujo de scouting y gestión de talento',
    excerpt: 'Shortlists, invitaciones y filtros mejorados para que los clubes trabajen el scouting básico desde una sola herramienta.',
    category: 'Producto'
  }
]

const mediaKit = [
  {
    title: 'Logos oficiales',
    description: 'Logotipo en diferentes formatos y variaciones',
    files: [
      { name: 'Logo principal (PNG)', size: '2.3 MB' },
      { name: 'Logo horizontal (SVG)', size: '845 KB' },
      { name: 'Logotipo monocromático', size: '1.8 MB' }
    ]
  },
  {
    title: 'Imágenes corporativas',
    description: 'Fotografías oficiales del equipo y producto',
    files: [
      { name: 'Equipo WorkHoops 2024', size: '4.2 MB' },
      { name: 'Screenshots de la app', size: '3.1 MB' },
      { name: 'Imagen corporativa', size: '2.8 MB' }
    ]
  },
  {
    title: 'Documentos corporativos',
    description: 'Información oficial y datos de la empresa',
    files: [
      { name: 'Dossier de prensa', size: '1.2 MB' },
      { name: 'Datos y estadísticas', size: '890 KB' },
      { name: 'Biografías del equipo', size: '650 KB' }
    ]
  }
]

export const revalidate = 300

export default async function PrensaPage() {
  const stats = await getSiteStats()
  const statItems = stats ? [
    { number: `${stats.users.toLocaleString('es-ES')}+`, label: 'Usuarios registrados', icon: <Users className="w-6 h-6" /> },
    { number: `${stats.organizations.toLocaleString('es-ES')}+`, label: 'Clubes verificados', icon: <Award className="w-6 h-6" /> },
    { number: `${stats.opportunities.toLocaleString('es-ES')}+`, label: 'Oportunidades publicadas', icon: <TrendingUp className="w-6 h-6" /> },
    { number: `${stats.profiles.toLocaleString('es-ES')}+`, label: 'Perfiles de talento', icon: <Award className="w-6 h-6" /> }
  ] : null

  return (
    <div className="min-h-screen bg-paper-deep">
      <Navbar />
      
      {/* Hero Section */}
      <section className="relative py-16 lg:py-24 overflow-hidden">
        <div className="absolute inset-0 bg-paper-deep">
          <div className="absolute inset-0 bg-grid-pattern opacity-5"></div>
        </div>
        
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="space-y-8 max-w-3xl mx-auto">
            <div className="space-y-4">
              <h1 className="text-4xl lg:text-6xl font-black text-workhoops-primary leading-tight">
                Sala de{' '}
                <span className="text-workhoops-accent">Prensa</span>
              </h1>
              
              <p className="text-lg lg:text-xl text-ink-soft max-w-2xl mx-auto leading-relaxed">
                Recursos, noticias y materiales para periodistas y medios de comunicación 
                interesados en WorkHoops y el futuro del baloncesto español.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button size="lg" className="px-8 py-4">
                <Download className="w-5 h-5 mr-2" />
                Descargar kit de prensa
              </Button>
              
              <Button size="lg" variant="outline" className="px-8 py-4">
                <Calendar className="w-5 h-5 mr-2" />
                Solicitar entrevista
              </Button>
            </div>
          </div>
        </div>
      </section>

      {statItems && (
        <section className="py-16 bg-paper">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold text-ink mb-4">
                WorkHoops en cifras
              </h2>
              <p className="text-lg text-ink-soft">
                Datos actualizados automaticamente desde la plataforma
              </p>
            </div>

            <div className="grid md:grid-cols-4 gap-8">
              {statItems.map((stat, index) => (
                <div key={index} className="text-center">
                  <div className="w-16 h-16 bg-paper-deep flex items-center justify-center mx-auto mb-4">
                    <div className="text-workhoops-accent">
                      {stat.icon}
                    </div>
                  </div>
                  <div className="text-3xl font-black text-workhoops-accent mb-2">
                    {stat.number}
                  </div>
                  <div className="text-ink-soft font-medium">
                    {stat.label}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Press Releases */}
      <section className="py-16 bg-paper-deep">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-ink mb-4">
              Comunicados de prensa
            </h2>
            <p className="text-lg text-ink-soft">
              Las últimas novedades y anuncios oficiales de WorkHoops
            </p>
          </div>

          <div className="space-y-6">
            {pressReleases.map((release, index) => (
              <Card key={index} className="hover: transition-shadow">
                <CardContent className="p-6">
                  <div className="flex flex-col md:flex-row md:items-center justify-between">
                    <div className="flex-1 mb-4 md:mb-0">
                      <div className="flex items-center space-x-3 mb-3">
                        <Badge variant="outline" className="text-workhoops-accent border-workhoops-accent">
                          {release.category}
                        </Badge>
                        <span className="text-sm text-ink-soft">
                          {new Date(release.date).toLocaleDateString('es-ES')}
                        </span>
                      </div>
                      
                      <h3 className="text-xl font-semibold text-ink mb-2">
                        {release.title}
                      </h3>
                      
                      <p className="text-ink-soft">
                        {release.excerpt}
                      </p>
                    </div>
                    
                    <div className="flex items-center space-x-3">
                      <Button variant="outline" size="sm">
                        <ExternalLink className="w-4 h-4 mr-2" />
                        Leer más
                      </Button>
                      <Button variant="ghost" size="sm">
                        <Download className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Media Kit */}
      <section className="py-16 bg-paper">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-ink mb-4">
              Kit de medios
            </h2>
            <p className="text-lg text-ink-soft">
              Logotipos, imágenes y recursos oficiales para usar en tus publicaciones
            </p>
          </div>

          <div className="grid lg:grid-cols-3 gap-8">
            {mediaKit.map((kit, index) => (
              <Card key={index}>
                <CardHeader>
                  <CardTitle>{kit.title}</CardTitle>
                  <CardDescription>{kit.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {kit.files.map((file, fileIndex) => (
                      <div key={fileIndex} className="flex items-center justify-between p-3 bg-paper-deep">
                        <div className="flex-1">
                          <p className="font-medium text-sm text-ink">{file.name}</p>
                          <p className="text-xs text-ink-soft">{file.size}</p>
                        </div>
                        <Button variant="ghost" size="sm">
                          <Download className="w-4 h-4" />
                        </Button>
                      </div>
                    ))}
                  </div>
                  
                  <Button className="w-full mt-4" variant="outline">
                    Descargar todo
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Company Info */}
      <section className="py-16 bg-paper-deep">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12">
            <div>
              <h2 className="text-3xl font-bold text-ink mb-6">
                Sobre WorkHoops
              </h2>
              
              <div className="space-y-4 text-ink-soft leading-relaxed">
                <p>
                  <strong>WorkHoops</strong> es una plataforma de reclutamiento para el
                  baloncesto, pensada para que los clubes encuentren talento y para que
                  los jugadores puedan mostrarse disponibles y ser contactados.
                </p>
                <p>
                  Fundada en 2024 en Barcelona, nuestra evolución de producto está centrada
                  en hacer más fácil el scouting básico, la captación de jugadores y la
                  gestión del interés desde una sola plataforma.
                </p>
                {stats && (
                  <p>
                    Actualmente WorkHoops cuenta con {stats.users.toLocaleString('es-ES')}+ usuarios
                    registrados y {stats.organizations.toLocaleString('es-ES')}+ clubes verificados,
                    consolidando una base real para conectar talento y organizaciones dentro del
                    ecosistema del baloncesto.
                  </p>
                )}
              </div>
            </div>

            <div>
              <h3 className="text-2xl font-bold text-ink mb-6">
                Contacto de prensa
              </h3>
              
              <div className="space-y-6">
                <div className="bg-paper p-6 border">
                  <h4 className="font-semibold text-ink mb-2">Departamento de Comunicación</h4>
                  <div className="space-y-2 text-sm">
                    <p>Si necesitas información adicional sobre el producto o el proyecto, utiliza nuestro formulario de contacto.</p>
                  </div>
                </div>

                <div className="bg-paper p-6 border">
                  <h4 className="font-semibold text-ink mb-2">Equipo WorkHoops</h4>
                  <div className="space-y-2 text-sm">
                    <p>Podemos compartir contexto de producto, roadmap y materiales para medios cuando sea necesario.</p>
                  </div>
                </div>

                <div className="bg-paper-deep p-6 border border-ink">
                  <h4 className="font-semibold text-hot-deep mb-2">Nota para editores</h4>
                  <p className="text-sm text-hot">
                    Todas las imágenes y logotipos están libres de derechos para uso editorial. 
                    Se requiere atribución a WorkHoops.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 bg-workhoops-accent">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl lg:text-4xl font-bold text-paper mb-4">
            ¿Quieres saber más sobre WorkHoops?
          </h2>
          <p className="text-xl text-paper mb-8">
            Si necesitas más contexto del producto o materiales de apoyo, te respondemos desde contacto
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/contacto">
              <Button size="lg" variant="secondary" className="px-8 py-4">
                <Calendar className="w-5 h-5 mr-2" />
                Contactar con WorkHoops
              </Button>
            </Link>
            <Link href="/sobre">
              <Button size="lg" variant="outline" className="border-white text-paper hover:bg-paper hover:text-workhoops-accent px-8 py-4">
                Conocer el producto
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}
