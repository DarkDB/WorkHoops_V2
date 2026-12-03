import { timingSafeEqual } from 'node:crypto'

// Vercel envia `Authorization: Bearer <CRON_SECRET>` a cada cron cuando la
// variable existe en el proyecto. Es la unica forma de autorizar: la cabecera
// `x-vercel-cron` la puede poner cualquiera, asi que no vale como prueba.
// Sin secreto configurado se rechaza todo (cerrado por defecto).
export function isCronAuthorized(request: Request): boolean {
  const secret = process.env.CRON_SECRET?.trim()
  if (!secret) return false

  const received = Buffer.from(request.headers.get('authorization') ?? '')
  const expected = Buffer.from(`Bearer ${secret}`)

  return received.length === expected.length && timingSafeEqual(received, expected)
}
