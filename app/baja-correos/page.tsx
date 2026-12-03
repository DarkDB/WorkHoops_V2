import type { Metadata } from 'next'
import Link from 'next/link'
import { Navbar } from '@/components/shared/Navbar'
import { UNSUBSCRIBABLE_CATEGORIES, verifyUnsubscribeToken } from '@/lib/email-unsubscribe'

export const metadata: Metadata = {
  title: 'Dejar de recibir avisos | WorkHoops',
  robots: { index: false, follow: false }
}

export const dynamic = 'force-dynamic'

interface PageProps {
  searchParams: { t?: string; hecho?: string; error?: string }
}

export default function BajaCorreosPage({ searchParams }: PageProps) {
  const token = searchParams.t
  const verified = verifyUnsubscribeToken(token)
  const done = searchParams.hecho === '1' && !!verified
  const invalid = !verified || searchParams.error === '1'

  return (
    <div className="min-h-screen bg-paper">
      <Navbar />
      <main className="mx-auto max-w-xl px-4 py-16 sm:px-6">
        {invalid ? (
          <>
            <h1 className="wh-display text-4xl text-ink sm:text-5xl">Este enlace no vale</h1>
            <p className="mt-4 text-ink-soft">
              Puede que esté cortado o que sea de otro correo. Puedes elegir qué avisos recibir desde tu cuenta.
            </p>
            <Link href="/dashboard/notifications" className="mt-8 inline-block bg-hot px-6 py-3 font-bold text-paper">
              Gestionar mis avisos
            </Link>
          </>
        ) : done ? (
          <>
            <h1 className="wh-display text-4xl text-ink sm:text-5xl">Listo, no te escribimos más</h1>
            <p className="mt-4 text-ink-soft">
              Has dejado de recibir {UNSUBSCRIBABLE_CATEGORIES[verified.category]}. Los correos de tu cuenta, como los
              códigos de acceso o las candidaturas, siguen llegando.
            </p>
            <Link href="/dashboard/notifications" className="mt-8 inline-block text-ink underline">
              Cambiar mis avisos
            </Link>
          </>
        ) : (
          <>
            <h1 className="wh-display text-4xl text-ink sm:text-5xl">¿Dejar de recibir estos avisos?</h1>
            <p className="mt-4 text-ink-soft">
              Dejarás de recibir {UNSUBSCRIBABLE_CATEGORIES[verified.category]}. Los correos de tu cuenta, como los
              códigos de acceso o las candidaturas, seguirán llegando.
            </p>
            <form method="post" action={`/api/email/unsubscribe?t=${encodeURIComponent(token as string)}`} className="mt-8">
              <input type="hidden" name="from" value="page" />
              <button type="submit" className="bg-hot px-6 py-3 font-bold text-paper">
                Sí, dejar de recibirlos
              </button>
            </form>
            <Link href="/dashboard/notifications" className="mt-6 inline-block text-ink underline">
              Mejor elegir qué avisos recibir
            </Link>
          </>
        )}
      </main>
    </div>
  )
}
