'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { buildRefLink, refFromName, type RefTarget } from '@/lib/referral'
import { toast } from 'sonner'

const TARGETS: { value: RefTarget; label: string }[] = [
  { value: 'publicar', label: 'Publicar una oferta' },
  { value: 'registro-club', label: 'Registrar el club' },
  { value: 'registro-jugador', label: 'Registrar un jugador' },
  { value: 'oportunidades', label: 'Ver ofertas' }
]

export default function RefLinkBuilder() {
  const [name, setName] = useState('')
  const [target, setTarget] = useState<RefTarget>('publicar')

  const ref = refFromName(name)
  const link = ref ? buildRefLink(ref, target) : null

  async function copy() {
    if (!link) return
    await navigator.clipboard.writeText(link)
    toast.success('Enlace copiado')
  }

  return (
    <div className="space-y-4">
      <div className="space-y-1.5">
        <Label htmlFor="ref-name">Club o persona a la que se lo envías</Label>
        <Input id="ref-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="CB Sabadell" />
      </div>
      <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Destino del enlace">
        {TARGETS.map((t) => (
          <Button key={t.value} type="button" size="sm" variant={target === t.value ? 'default' : 'outline'} onClick={() => setTarget(t.value)}>
            {t.label}
          </Button>
        ))}
      </div>
      {link ? (
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <code className="flex-1 break-all border border-ink bg-paper px-3 py-2 text-sm">{link}</code>
          <Button type="button" onClick={copy}>Copiar</Button>
        </div>
      ) : (
        <p className="text-sm text-ink-soft">Escribe el nombre y se genera el enlace.</p>
      )}
    </div>
  )
}
