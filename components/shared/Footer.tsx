import Link from 'next/link'
import { Mail, MapPin, Twitter, Instagram, Linkedin, Youtube, Shield, Lock, CheckCircle, Award } from 'lucide-react'
import { SITE_CONTACT } from '@/lib/site-contact'

const FooterSection = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <div>
    <h3 className="wh-band mb-4 text-sm text-paper/60">{title}</h3>
    <div className="space-y-3">
      {children}
    </div>
  </div>
)

const FooterLink = ({ href, children, external = false }: { href: string; children: React.ReactNode; external?: boolean }) => (
  <Link 
    href={href}
    className="block text-sm text-paper/75 transition-colors hover:text-hot"
    {...(external && { target: "_blank", rel: "noopener noreferrer" })}
  >
    {children}
  </Link>
)

export function Footer() {
  return (
    <footer className="border-t-4 border-ink bg-ink text-paper">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Company Info */}
          <div className="lg:col-span-1">
            <div className="flex items-center space-x-2 mb-4">
              <img src="/brand/simbolo.svg" alt="" aria-hidden width={36} height={36} className="h-9 w-9" />
              <span className="wh-display text-2xl text-paper">WorkHoops</span>
            </div>
            <p className="text-gray-300 text-sm mb-4 leading-relaxed">
              Herramienta de reclutamiento para clubes que quieren descubrir talento y gestionar oportunidades dentro del baloncesto.
            </p>
            <div className="flex space-x-4">
              <Link href="#" className="text-ink-soft hover:text-workhoops-accent transition-colors">
                <Twitter className="w-5 h-5" />
              </Link>
              <Link href="#" className="text-ink-soft hover:text-workhoops-accent transition-colors">
                <Instagram className="w-5 h-5" />
              </Link>
              <Link href="#" className="text-ink-soft hover:text-workhoops-accent transition-colors">
                <Linkedin className="w-5 h-5" />
              </Link>
              <Link href="#" className="text-ink-soft hover:text-workhoops-accent transition-colors">
                <Youtube className="w-5 h-5" />
              </Link>
            </div>
          </div>

          {/* Platform Links */}
          <FooterSection title="Plataforma">
            <FooterLink href="/oportunidades">Oportunidades</FooterLink>
            <FooterLink href="/publicar">Publicar oferta</FooterLink>
            <FooterLink href="/talento">Crear perfil</FooterLink>
            <FooterLink href="/recursos">Recursos</FooterLink>
            <FooterLink href="/planes">Planes y precios</FooterLink>
            <FooterLink href="/dashboard">Dashboard</FooterLink>
          </FooterSection>

          {/* Company Links */}
          <FooterSection title="Empresa">
            <FooterLink href="/sobre">Sobre WorkHoops</FooterLink>
            <FooterLink href="/contacto">Contacto</FooterLink>
            <FooterLink href="/prensa">Prensa</FooterLink>
            <FooterLink href="/carreras">Únete al equipo</FooterLink>
            <FooterLink href="https://blog.workhoops.es" external>Blog</FooterLink>
          </FooterSection>

          {/* Legal & Support */}
          <FooterSection title="Legal y Soporte">
            <FooterLink href="/legal/privacidad">Privacidad</FooterLink>
            <FooterLink href="/legal/terminos">Términos de uso</FooterLink>
            <FooterLink href="/legal/cookies">Política de cookies</FooterLink>
            <FooterLink href="/ayuda">Centro de ayuda</FooterLink>
            <FooterLink href="/seguridad">Seguridad</FooterLink>
          </FooterSection>
        </div>

        {/* Contact Info */}
        <div className="mt-12 pt-8 border-t border-ink">
          <div className="grid md:grid-cols-3 gap-6 mb-8">
            <div className="flex items-start space-x-3">
              <Mail className="w-5 h-5 text-workhoops-accent mt-0.5" />
              <div>
                <p className="font-medium text-ink text-sm">Email</p>
                <Link href={`mailto:${SITE_CONTACT.email}`} className="text-ink-soft text-sm hover:text-workhoops-accent">
                  {SITE_CONTACT.email}
                </Link>
              </div>
            </div>

            <div className="flex items-start space-x-3">
              <MapPin className="w-5 h-5 text-workhoops-accent mt-0.5" />
              <div>
                <p className="font-medium text-ink text-sm">Oficina</p>
                <p className="text-ink-soft text-sm">{SITE_CONTACT.locationLabel}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Trust Badges */}
        <div className="mt-8 pt-8 border-t border-gray-700">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="flex items-center space-x-3 p-4 bg-gray-800/50">
              <div className="flex-shrink-0">
                <Shield className="w-6 h-6 text-ink" />
              </div>
              <div>
                <p className="text-xs font-semibold text-paper">Ofertas Verificadas</p>
                <p className="text-xs text-ink-soft">Revisión manual</p>
              </div>
            </div>

            <div className="flex items-center space-x-3 p-4 bg-gray-800/50">
              <div className="flex-shrink-0">
                <Lock className="w-6 h-6 text-blue-500" />
              </div>
              <div>
                <p className="text-xs font-semibold text-paper">Datos Seguros</p>
                <p className="text-xs text-ink-soft">RGPD compliant</p>
              </div>
            </div>

            <div className="flex items-center space-x-3 p-4 bg-gray-800/50">
              <div className="flex-shrink-0">
                <CheckCircle className="w-6 h-6 text-orange-500" />
              </div>
              <div>
                <p className="text-xs font-semibold text-paper">Controles básicos</p>
                <p className="text-xs text-ink-soft">Revisión manual inicial</p>
              </div>
            </div>

            <div className="flex items-center space-x-3 p-4 bg-gray-800/50">
              <div className="flex-shrink-0">
                <Award className="w-6 h-6 text-yellow-500" />
              </div>
              <div>
                <p className="text-xs font-semibold text-paper">Gratis para Jugadores</p>
                <p className="text-xs text-ink-soft">Sin comisiones</p>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 border-t border-gray-700 mt-8">
          <div className="flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
            <div className="text-sm text-ink-soft">
              © 2026 WorkHoops. Todos los derechos reservados.
            </div>
            
            <div className="flex flex-wrap items-center space-x-6 text-sm text-ink-soft">
              <span>🇪🇸 Español</span>
              <Link href="?lang=cat" className="hover:text-workhoops-accent">
                Català
              </Link>
              <span>|</span>
              <span>Hecho con ❤️ en Barcelona</span>
            </div>
          </div>

          {/* Legal Notice */}
          <div className="mt-6 pt-6 border-t border-ink/15">
            <div className="bg-gray-800 p-4">
              <p className="text-xs text-ink-soft leading-relaxed">
                <strong>Aviso legal:</strong> WorkHoops actúa como intermediario de difusión entre profesionales 
                del baloncesto y organizaciones. Verificamos ofertas a nivel razonable mediante revisión manual, 
                pero el organizador es el responsable final de su contenido, veracidad y cumplimiento de la 
                legislación laboral y deportiva aplicable. No garantizamos la obtención de empleo u oportunidades 
                a través de nuestra plataforma.
              </p>
            </div>
          </div>
        </div>
      </div>
    </footer>
  )
}
