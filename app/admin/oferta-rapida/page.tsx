import { redirect } from 'next/navigation'
import Link from 'next/link'
import { getServerSession } from 'next-auth/next'
import { ArrowLeft } from 'lucide-react'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { Navbar } from '@/components/shared/Navbar'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import QuickOfferForm from '@/components/admin/QuickOfferForm'
import RefLinkBuilder from '@/components/admin/RefLinkBuilder'
import { summarizeRefs } from '@/lib/referral'

export const dynamic = 'force-dynamic'
export const metadata = { title: 'Oferta rápida | Admin', robots: { index: false, follow: false } }

const REF_EVENTS: { name: string; label: string }[] = [
  { name: 'ref_landing', label: 'Entradas' },
  { name: 'user_registered', label: 'Registros' },
  { name: 'opportunity_published', label: 'Ofertas' },
  { name: 'profile_created', label: 'Perfiles' },
  { name: 'application_sent', label: 'Candidaturas' }
]

export default async function QuickOfferPage() {
  const session = await getServerSession(authOptions)
  if (!session?.user) redirect('/auth/login')
  if (session.user.role !== 'admin') redirect('/dashboard')

  const since = new Date(Date.now() - 90 * 24 * 60 * 60 * 1000)
  const rows = await prisma.funnelEvent.findMany({
    where: { createdAt: { gte: since }, metadata: { contains: '"ref"' } },
    select: { eventName: true, metadata: true },
    take: 5000
  })
  const summary = summarizeRefs(rows)

  return (
    <div className="min-h-screen bg-paper-deep">
      <Navbar />
      <div className="container mx-auto max-w-4xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
        <div>
          <Link href="/admin">
            <Button variant="ghost" size="sm" className="mb-3">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Volver al panel
            </Button>
          </Link>
          <h1 className="text-3xl font-bold text-ink">Oferta rápida</h1>
          <p className="mt-2 text-ink-soft">
            Pega el anuncio que un club ha publicado en sus redes y queda como oferta publicada en un minuto, con caducidad.
          </p>
        </div>

        <Card>
          <CardHeader><CardTitle>Nueva oferta desde un anuncio</CardTitle></CardHeader>
          <CardContent><QuickOfferForm /></CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Enlace con seguimiento</CardTitle></CardHeader>
          <CardContent>
            <p className="mb-4 text-sm text-ink-soft">
              Un enlace por club: así sabes quién entró, quién se registró y quién publicó.
            </p>
            <RefLinkBuilder />
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Qué ha pasado con cada enlace (90 días)</CardTitle></CardHeader>
          <CardContent>
            {summary.length === 0 ? (
              <p className="text-sm text-ink-soft">Aún no ha entrado nadie por un enlace con seguimiento.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-ink text-left">
                      <th className="py-2 pr-4">Enlace</th>
                      {REF_EVENTS.map((e) => <th key={e.name} className="py-2 pr-4 text-right">{e.label}</th>)}
                    </tr>
                  </thead>
                  <tbody>
                    {summary.map((row) => (
                      <tr key={row.ref} className="border-b border-paper-deep">
                        <td className="py-2 pr-4 font-mono">{row.ref}</td>
                        {REF_EVENTS.map((e) => <td key={e.name} className="py-2 pr-4 text-right">{row.counts[e.name] ?? 0}</td>)}
                      </tr>
                    ))}
                  </tbody>
                </table>
                <p className="mt-3 text-xs text-ink-soft">
                  «Entradas» cuenta visitas, no personas. Registros, ofertas y perfiles solo se atribuyen a quien aceptó las cookies opcionales.
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
