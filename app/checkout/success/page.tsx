'use client'

import { useEffect, useState, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { Navbar } from '@/components/shared/Navbar'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { CheckCircle, Loader2, XCircle } from 'lucide-react'
import Link from 'next/link'

function SuccessPageContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const sessionId = searchParams.get('session_id')
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading')

  useEffect(() => {
    if (sessionId) {
      // Give webhook time to process
      setTimeout(() => {
        setStatus('success')
      }, 2000)
    } else {
      setStatus('error')
    }
  }, [sessionId])

  if (status === 'loading') {
    return (
      <div className="min-h-screen bg-paper-deep flex items-center justify-center">
        <Navbar />
        <div className="text-center">
          <Loader2 className="w-16 h-16 animate-spin text-workhoops-accent mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-ink">Procesando tu pago...</h2>
          <p className="text-ink-soft mt-2">Por favor espera un momento</p>
        </div>
      </div>
    )
  }

  if (status === 'error') {
    return (
      <div className="min-h-screen bg-paper-deep">
        <Navbar />
        <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <Card>
            <CardHeader className="text-center">
              <div className="w-16 h-16 bg-paper-deep flex items-center justify-center mx-auto mb-4">
                <XCircle className="w-10 h-10 text-hot-deep" />
              </div>
              <CardTitle className="text-2xl">Error en el pago</CardTitle>
            </CardHeader>
            <CardContent className="text-center space-y-4">
              <p className="text-ink-soft">
                Hubo un problema al procesar tu pago. Por favor, intenta de nuevo.
              </p>
              <Link href="/planes">
                <Button>Volver a planes</Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-paper-deep">
      <Navbar />
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <Card>
          <CardHeader className="text-center">
            <div className="w-16 h-16 bg-paper-deep flex items-center justify-center mx-auto mb-4">
              <CheckCircle className="w-10 h-10 text-ink" />
            </div>
            <CardTitle className="text-2xl">¡Pago exitoso!</CardTitle>
          </CardHeader>
          <CardContent className="text-center space-y-6">
            <p className="text-ink-soft">
              Tu suscripción ha sido activada correctamente. Ya puedes disfrutar de todas las ventajas de tu plan.
            </p>
            
            <div className="bg-paper-deep border border-ink p-4">
              <p className="text-sm text-ink">
                Recibirás un email de confirmación con los detalles de tu suscripción.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/dashboard">
                <Button>Ir al Dashboard</Button>
              </Link>
              <Link href="/profile">
                <Button variant="outline">Ver mi perfil</Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

export default function CheckoutSuccessPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-paper-deep flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-workhoops-accent" />
      </div>
    }>
      <SuccessPageContent />
    </Suspense>
  )
}
