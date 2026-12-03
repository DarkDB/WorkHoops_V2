'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { toast } from 'sonner'

const TYPES = [
  { value: 'prueba', label: 'Prueba de jugadores' },
  { value: 'empleo', label: 'Empleo / fichaje' },
  { value: 'torneo', label: 'Torneo' },
  { value: 'clinica', label: 'Clínica / campus' },
  { value: 'beca', label: 'Beca' },
  { value: 'patrocinio', label: 'Patrocinio' }
]

const LEVELS = [
  { value: 'amateur', label: 'Amateur' },
  { value: 'semi_profesional', label: 'Semiprofesional' },
  { value: 'profesional', label: 'Profesional' },
  { value: 'cantera', label: 'Cantera' }
]

const EMPTY = {
  title: '',
  clubName: '',
  description: '',
  type: 'prueba',
  level: 'amateur',
  city: '',
  sourceUrl: '',
  contactEmail: '',
  validDays: '30'
}

export default function QuickOfferForm() {
  const [form, setForm] = useState(EMPTY)
  const [saving, setSaving] = useState(false)
  const [published, setPublished] = useState<{ url: string; deadline: string } | null>(null)

  const set = (key: keyof typeof EMPTY) => (value: string) => setForm((prev) => ({ ...prev, [key]: value }))

  async function submit(event: React.FormEvent) {
    event.preventDefault()
    setSaving(true)
    try {
      const response = await fetch('/api/admin/opportunities/quick', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, validDays: Number(form.validDays) || 30 })
      })
      const data = await response.json()
      if (!response.ok) {
        throw new Error(Array.isArray(data.details) ? data.details.join(' · ') : data.error || 'No se pudo publicar')
      }
      setPublished({ url: data.url, deadline: data.deadline })
      setForm(EMPTY)
      toast.success('Oferta publicada')
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'No se pudo publicar')
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      {published && (
        <div className="border border-ink bg-paper p-4 text-sm" role="status">
          <p className="font-semibold text-ink">Publicada hasta el {new Date(published.deadline).toLocaleDateString('es-ES')}</p>
          <a href={published.url} target="_blank" rel="noreferrer" className="break-all text-official underline">
            {published.url}
          </a>
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="qo-club">Club</Label>
          <Input id="qo-club" value={form.clubName} onChange={(e) => set('clubName')(e.target.value)} placeholder="CB Sabadell" required />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="qo-city">Ciudad</Label>
          <Input id="qo-city" value={form.city} onChange={(e) => set('city')(e.target.value)} placeholder="Sabadell" required />
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="qo-title">Título de la oferta</Label>
        <Input id="qo-title" value={form.title} onChange={(e) => set('title')(e.target.value)} placeholder="Buscan base para equipo senior masculino" required />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="qo-desc">Texto del anuncio (pégalo tal cual)</Label>
        <Textarea id="qo-desc" rows={7} value={form.description} onChange={(e) => set('description')(e.target.value)} required />
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <div className="space-y-1.5">
          <Label>Tipo</Label>
          <Select value={form.type} onValueChange={set('type')}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>{TYPES.map((t) => <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>)}</SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label>Nivel</Label>
          <Select value={form.level} onValueChange={set('level')}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>{LEVELS.map((l) => <SelectItem key={l.value} value={l.value}>{l.label}</SelectItem>)}</SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="qo-days">Vigencia (días)</Label>
          <Input id="qo-days" type="number" min={1} max={90} value={form.validDays} onChange={(e) => set('validDays')(e.target.value)} />
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="qo-url">Enlace al anuncio original</Label>
          <Input id="qo-url" type="url" value={form.sourceUrl} onChange={(e) => set('sourceUrl')(e.target.value)} placeholder="https://www.instagram.com/p/..." />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="qo-mail">Email de contacto (vacío = el tuyo)</Label>
          <Input id="qo-mail" type="email" value={form.contactEmail} onChange={(e) => set('contactEmail')(e.target.value)} />
        </div>
      </div>

      <Button type="submit" disabled={saving} className="bg-workhoops-accent hover:bg-hot-deep">
        {saving ? 'Publicando…' : 'Publicar oferta'}
      </Button>
    </form>
  )
}
