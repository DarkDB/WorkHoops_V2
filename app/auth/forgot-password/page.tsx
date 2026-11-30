'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Loader2, Mail, ArrowLeft, CheckCircle } from 'lucide-react'
import { Navbar } from '@/components/shared/Navbar'

export default function ForgotPasswordPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError('')
    setSuccess('')

    try {
      const response = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email })
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'No se pudo procesar la solicitud')
      }

      setSuccess('Si el email está registrado, te hemos enviado un código de recuperación.')
      setTimeout(() => {
        router.push(`/auth/otp?email=${encodeURIComponent(email)}`)
      }, 1200)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al solicitar recuperación')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-paper-deep">
      <Navbar />

      <div className="flex items-center justify-center py-16 px-4 sm:px-6 lg:px-8">
        <div className="w-full max-w-md space-y-8">
          <div>
            <Link href="/auth/login" className="inline-flex items-center text-sm text-ink-soft hover:text-workhoops-accent transition-colors">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Volver a login
            </Link>
          </div>

          <Card className="">
            <CardHeader className="space-y-1 text-center">
              <CardTitle className="text-2xl font-bold text-workhoops-primary">
                Recuperar contraseña
              </CardTitle>
              <CardDescription>
                Te enviaremos un código OTP para restablecer tu acceso.
              </CardDescription>
            </CardHeader>

            <CardContent className="space-y-4">
              {error && (
                <Alert variant="destructive">
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}

              {success && (
                <Alert className="border-ink bg-paper-deep">
                  <CheckCircle className="h-4 w-4 text-ink" />
                  <AlertDescription className="text-ink">{success}</AlertDescription>
                </Alert>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-soft w-4 h-4" />
                    <Input
                      id="email"
                      type="email"
                      placeholder="tu@email.com"
                      className="pl-10"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <Button type="submit" className="w-full" disabled={isLoading}>
                  {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Enviar código de recuperación
                </Button>
              </form>
            </CardContent>

            <CardFooter>
              <p className="text-xs text-ink-soft text-center w-full">
                Por seguridad, siempre mostramos un mensaje genérico aunque el email no exista.
              </p>
            </CardFooter>
          </Card>
        </div>
      </div>
    </div>
  )
}
