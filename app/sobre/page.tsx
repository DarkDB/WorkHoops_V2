import Link from 'next/link'
import { Target, Users, Shield, Award, Heart, Zap, CheckCircle, ArrowRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Navbar } from '@/components/shared/Navbar'
import { getSiteStats } from '@/lib/site-stats'

const values = [
  {
    icon: <Target className="w-6 h-6 text-workhoops-accent" />,
    title: 'Transparencia',
    description: 'Explicamos con claridad qué ofrece WorkHoops y qué puede esperar cada tipo de usuario'
  },
  {
    icon: <Users className="w-6 h-6 text-workhoops-accent" />,
    title: 'Comunidad',
    description: 'Construimos una red donde clubes, jugadores y entrenadores pueden conectar con contexto real'
  },
  {
    icon: <Shield className="w-6 h-6 text-workhoops-accent" />,
    title: 'Confianza',
    description: 'Priorizamos perfiles claros, ofertas útiles y una experiencia segura para ambas partes'
  },
  {
    icon: <Award className="w-6 h-6 text-workhoops-accent" />,
    title: 'Excelencia',
    description: 'Buscamos que cada club encuentre mejor talento y que cada perfil transmita valor real'
  }
]

export const revalidate = 300

export default async function SobrePage() {
  const stats = await getSiteStats()
  const statItems = stats ? [
    { number: stats.users.toLocaleString('es-ES'), label: 'Usuarios registrados' },
    { number: stats.organizations.toLocaleString('es-ES'), label: 'Clubes verificados' },
    { number: stats.opportunities.toLocaleString('es-ES'), label: 'Oportunidades publicadas' },
    { number: stats.profiles.toLocaleString('es-ES'), label: 'Perfiles de talento' }
  ] : []

  return (
    <div className="min-h-screen bg-paper-deep">
      <Navbar />
      
      {/* Hero Section */}
      <section className="relative py-16 lg:py-24 overflow-hidden">
        <div className="absolute inset-0 bg-paper-deep">
          <div className="absolute inset-0 bg-grid-pattern opacity-5"></div>
        </div>
        
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-8">
              <div className="space-y-4">
                <div className="inline-flex items-center space-x-2 bg-paper-deep text-hot-deep px-3 py-1 text-sm font-medium">
                  <Heart className="w-4 h-4" />
                  <span>Impulsados por la pasión al baloncesto</span>
                </div>
                
                <h1 className="text-4xl lg:text-5xl font-black text-workhoops-primary leading-tight">
                  Conectamos{' '}
                  <span className="text-workhoops-accent">talento y oportunidades</span>{' '}
                  en el baloncesto español
                </h1>
                
                <p className="text-lg lg:text-xl text-ink-soft max-w-2xl leading-relaxed">
                  WorkHoops nace para ayudar a los clubes a reclutar mejor y a los
                  jugadores y entrenadores a ser descubiertos con un perfil profesional claro.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-4">
                <Link href="/talento">
                  <Button size="lg" className="px-8 py-4 text-lg">
                    <Target className="w-5 h-5 mr-2" />
                    Únete a la comunidad
                    <ArrowRight className="w-5 h-5 ml-2" />
                  </Button>
                </Link>
                
                <Link href="/contacto">
                  <Button size="lg" variant="outline" className="px-8 py-4 text-lg border-2">
                    Habla con nosotros
                  </Button>
                </Link>
              </div>
            </div>

            <div className="relative">
              <div className="relative overflow-hidden">
                <img 
                  src="https://images.unsplash.com/photo-1546519638-68e109498ffc?crop=entropy&cs=srgb&fm=jpg&ixlib=rb-4.1.0&q=85"
                  alt="Equipo de baloncesto profesional"
                  className="w-full h-[400px] lg:h-[500px] object-cover"
                />
                <div className="absolute inset-0"></div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {stats && (
      <section className="py-16 bg-paper">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-4 gap-8">
            {statItems.map((stat, index) => (
              <div key={index} className="text-center">
                <div className="text-4xl font-black text-workhoops-accent mb-2">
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

      {/* Mission */}
      <section className="py-16 bg-paper-deep">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-3xl lg:text-4xl font-bold text-ink mb-6">
                Nuestra misión
              </h2>
              <div className="space-y-4 text-lg text-ink-soft leading-relaxed">
                <p>
                  En WorkHoops creemos que <strong>un buen proceso de reclutamiento
                  deportivo debe ser más accesible y más claro</strong>, tanto para
                  los clubes como para el talento.
                </p>
                <p>
                  Trabajamos para <strong>reducir la fricción</strong> que hoy existe
                  entre descubrir talento, contactar perfiles adecuados y gestionar
                  el interés de jugadores y entrenadores.
                </p>
                <p>
                  Nuestro compromiso es construir una plataforma simple y útil donde
                  cada perfil aporte contexto real y cada club pueda tomar mejores decisiones.
                </p>
              </div>
            </div>
            
            <div className="bg-paper p-8">
              <h3 className="text-2xl font-bold text-ink mb-6">
                Cómo lo hacemos
              </h3>
              <div className="space-y-4">
                <div className="flex items-start space-x-3">
                  <CheckCircle className="w-5 h-5 text-ink mt-0.5" />
                  <div>
                    <h4 className="font-semibold">Verificación manual</h4>
                    <p className="text-sm text-ink-soft">Revisamos la calidad de la información y mantenemos controles básicos sobre la actividad</p>
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <CheckCircle className="w-5 h-5 text-ink mt-0.5" />
                  <div>
                    <h4 className="font-semibold">Acceso gratuito</h4>
                    <p className="text-sm text-ink-soft">Los jugadores siempre acceden gratis</p>
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <CheckCircle className="w-5 h-5 text-ink mt-0.5" />
                  <div>
                    <h4 className="font-semibold">Soporte humano</h4>
                    <p className="text-sm text-ink-soft">Acompañamos en cada paso del proceso</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="py-16 bg-paper">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl lg:text-4xl font-bold text-ink mb-4">
              Nuestros valores
            </h2>
            <p className="text-lg text-ink-soft max-w-2xl mx-auto">
              Los principios que guían cada decisión y cada interacción en WorkHoops
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {values.map((value, index) => (
              <div key={index} className="text-center">
                <div className="w-16 h-16 bg-paper-deep flex items-center justify-center mx-auto mb-4">
                  {value.icon}
                </div>
                <h3 className="text-xl font-semibold mb-2">{value.title}</h3>
                <p className="text-ink-soft">
                  {value.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How We Make Money */}
      <section className="py-16 bg-paper-deep">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl lg:text-4xl font-bold text-ink mb-4">
              Cómo nos financiamos
            </h2>
            <p className="text-lg text-ink-soft">
              Transparencia total sobre nuestro modelo de negocio
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Zap className="w-5 h-5 text-workhoops-accent" />
                  <span>Planes Pro</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-ink-soft">
                  Los jugadores pueden optar por planes premium para aumentar 
                  su visibilidad y acceder a funcionalidades adicionales, sin bloquear
                  la liquidez básica del marketplace.
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Target className="w-5 h-5 text-workhoops-accent" />
                  <span>Ofertas destacadas</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-ink-soft">
                  Los clubes pueden destacar sus ofertas para llegar a más 
                  candidatos cualificados y acelerar su flujo de scouting.
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Users className="w-5 h-5 text-workhoops-accent" />
                  <span>Servicios enterprise</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-ink-soft">
                  Soluciones personalizadas para academias y organizaciones que
                  gestionan múltiples equipos.
                </p>
              </CardContent>
            </Card>
          </div>

          <div className="text-center mt-8">
            <p className="text-ink-soft">
              <strong>¿Lo más importante?</strong> Los jugadores y entrenadores siempre 
              mantienen acceso gratuito a la base del producto y los clubes pagan por
              herramientas de reclutamiento y visibilidad.
            </p>
          </div>
        </div>
      </section>

      {/* Team — solo Eduardo */}
      <section className="py-16 bg-paper">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl lg:text-4xl font-bold text-ink mb-4">
              Quién hay detrás
            </h2>
            <p className="text-lg text-ink-soft">
              WorkHoops nace de alguien que conoce el baloncesto desde dentro
            </p>
          </div>

          <div className="flex flex-col md:flex-row items-center gap-8 bg-paper-deep p-8">
            <div className="w-28 h-28 bg-hot flex items-center justify-center shrink-0">
              <Users className="w-14 h-14 text-paper" />
            </div>
            <div>
              <h3 className="text-2xl font-bold text-ink">Eduardo Jiménez</h3>
              <p className="text-workhoops-accent font-semibold mb-3">CEO & Fundador</p>
              <p className="text-ink-soft leading-relaxed">
                Amante del baloncesto y la tecnología, con más de 12 años en las canchas.
                Creé WorkHoops porque viví en primera persona lo difícil que es para un jugador
                encontrar equipo y para un club encontrar el perfil adecuado sin gastar una fortuna
                en intermediarios.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 bg-workhoops-accent">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl lg:text-4xl font-bold text-paper mb-4">
            ¿Listo para formar parte de WorkHoops?
          </h2>
          <p className="text-xl text-paper mb-8">
            Únete a nuestra comunidad y da el siguiente paso en tu carrera deportiva
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/talento">
              <Button size="lg" variant="secondary" className="px-8 py-4">
                <Target className="w-5 h-5 mr-2" />
                Crear perfil gratis
              </Button>
            </Link>
            <Link href="/contacto">
              <Button size="lg" variant="outline" className="border-white text-paper hover:bg-paper hover:text-workhoops-accent px-8 py-4">
                Contáctanos
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}
