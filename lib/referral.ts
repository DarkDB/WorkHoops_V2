// Enlaces con seguimiento: https://www.workhoops.com/publicar?ref=nombre-del-club
//
// El valor de `ref` es una etiqueta de campana, no un dato personal. Se cuenta
// la visita siempre (sin identificar a nadie) y solo se recuerda en una cookie
// si la persona ha aceptado las cookies opcionales.

import { SITE_URL } from '@/lib/site-url'

export const REF_COOKIE = 'wh_ref'
export const REF_COOKIE_MAX_AGE_SECONDS = 30 * 24 * 60 * 60

const REF_PATTERN = /^[a-z0-9][a-z0-9_-]{1,39}$/

// Devuelve la etiqueta en minusculas o null si no es valida.
export function sanitizeRef(value: unknown): string | null {
  if (typeof value !== 'string') return null
  const normalized = value.trim().toLowerCase()
  return REF_PATTERN.test(normalized) ? normalized : null
}

// "CB Sant Cugat B" -> "cb-sant-cugat-b"
export function refFromName(name: string): string {
  return name
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40)
    .replace(/-+$/g, '')
}

export type RefTarget = 'publicar' | 'registro-club' | 'registro-jugador' | 'oportunidades'

const TARGET_PATHS: Record<RefTarget, string> = {
  publicar: '/publicar',
  'registro-club': '/auth/register?role=club',
  'registro-jugador': '/auth/register?role=jugador',
  oportunidades: '/oportunidades'
}

export function buildRefLink(ref: string, target: RefTarget = 'publicar'): string | null {
  const clean = sanitizeRef(ref)
  if (!clean) return null
  const path = TARGET_PATHS[target]
  return `${SITE_URL}${path}${path.includes('?') ? '&' : '?'}ref=${clean}`
}

export interface RefEventRow {
  eventName: string
  metadata: string | null
}

export interface RefSummaryRow {
  ref: string
  counts: Record<string, number>
}

// Agrupa eventos del embudo por etiqueta. Ignora filas sin ref o con JSON roto.
export function summarizeRefs(rows: RefEventRow[]): RefSummaryRow[] {
  const byRef = new Map<string, Record<string, number>>()

  for (const row of rows) {
    if (!row.metadata) continue
    let parsed: unknown
    try {
      parsed = JSON.parse(row.metadata)
    } catch {
      continue
    }
    const ref = sanitizeRef((parsed as { ref?: unknown } | null)?.ref)
    if (!ref) continue

    const counts = byRef.get(ref) ?? {}
    counts[row.eventName] = (counts[row.eventName] ?? 0) + 1
    byRef.set(ref, counts)
  }

  return Array.from(byRef, ([ref, counts]) => ({ ref, counts })).sort(
    (a, b) => (b.counts.ref_landing ?? 0) - (a.counts.ref_landing ?? 0) || a.ref.localeCompare(b.ref)
  )
}
