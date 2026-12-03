// Alta rapida de ofertas por el admin: el anuncio que un club ha publicado en
// sus redes se convierte en una oferta de WorkHoops con su fecha de caducidad.

import { z } from 'zod'

export const QUICK_OFFER_TYPES = ['empleo', 'prueba', 'torneo', 'clinica', 'beca', 'patrocinio'] as const
export const QUICK_OFFER_LEVELS = ['amateur', 'semi_profesional', 'profesional', 'cantera'] as const

export const DEFAULT_VALID_DAYS = 30

export const quickOfferSchema = z.object({
  title: z.string().trim().min(5, 'El titulo debe tener al menos 5 caracteres').max(140),
  clubName: z.string().trim().min(2, 'Indica el nombre del club').max(100),
  description: z.string().trim().min(20, 'Pega el texto del anuncio (minimo 20 caracteres)').max(5000),
  type: z.enum(QUICK_OFFER_TYPES).default('prueba'),
  level: z.enum(QUICK_OFFER_LEVELS).default('amateur'),
  city: z.string().trim().min(2, 'Indica la ciudad').max(80),
  // Enlace al anuncio original: es lo que ve quien quiere apuntarse.
  sourceUrl: z.string().trim().url('El enlace del anuncio no es valido').max(500).optional().or(z.literal('')),
  contactEmail: z.string().trim().email('Email de contacto invalido').optional().or(z.literal('')),
  validDays: z.coerce.number().int().min(1).max(90).default(DEFAULT_VALID_DAYS)
})

export type QuickOfferInput = z.infer<typeof quickOfferSchema>

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80)
    .replace(/-+$/g, '')
}

// Primer slug libre: base, base-2, base-3...
export async function pickUniqueSlug(base: string, exists: (slug: string) => Promise<boolean>): Promise<string> {
  const root = slugify(base) || 'oferta'
  if (!(await exists(root))) return root
  for (let n = 2; n < 200; n++) {
    const candidate = `${root}-${n}`
    if (!(await exists(candidate))) return candidate
  }
  return `${root}-${Date.now()}`
}

// La oferta caduca al final del dia, hora de Madrid aproximada (UTC+1/+2):
// se fija a las 21:59 UTC para que ese ultimo dia siga contando en toda Espana.
export function computeDeadline(now: Date, validDays: number): Date {
  const deadline = new Date(now.getTime() + validDays * 24 * 60 * 60 * 1000)
  deadline.setUTCHours(21, 59, 0, 0)
  return deadline
}

// El texto del anuncio va tal cual; debajo, de donde sale, sin hacerlo pasar por
// una oferta creada por el propio club.
export function composeDescription(input: Pick<QuickOfferInput, 'description' | 'clubName' | 'sourceUrl'>): string {
  const source = input.sourceUrl
    ? `Fuente: anuncio publicado por ${input.clubName} en sus redes (${input.sourceUrl}).`
    : `Fuente: anuncio publicado por ${input.clubName} en sus redes.`
  return `${input.description.trim()}\n\n${source}`
}
