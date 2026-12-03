// Reglas de los recordatorios automaticos por correo. Son funciones puras para
// poder probarlas sin base de datos ni envios.
//
// Un "ciclo" empieza con la ultima novedad que el destinatario tiene pendiente
// (una invitacion nueva, un lead nuevo...). Dentro de un ciclo se envian como
// maximo 1 + gapsHours.length correos, separados por esos huecos. Cuando llega
// una novedad nueva empieza otro ciclo; si no llega nada, se calla.

export type ReminderStatus = 'sent' | 'failed'

export interface ReminderHistoryEntry {
  status: ReminderStatus
  createdAt: Date
}

export type ReminderDecision =
  | { allowed: true }
  | { allowed: false; reason: 'cap-reached' | 'too-soon' | 'too-many-failures' }

// Primer aviso, otro a los 3 dias y el ultimo a los 7 dias del anterior.
export const DEFAULT_REMINDER_GAPS_HOURS = [72, 168]

// Un fallo permanente (direccion rota) no debe reintentarse eternamente.
export const MAX_FAILED_ATTEMPTS_PER_CYCLE = 3

const HOUR_MS = 60 * 60 * 1000

export function decideReminder(params: {
  now: Date
  // Eventos de este destinatario y plantilla desde el inicio del ciclo.
  history: ReminderHistoryEntry[]
  gapsHours?: number[]
}): ReminderDecision {
  const { now, history, gapsHours = DEFAULT_REMINDER_GAPS_HOURS } = params

  const sent = history
    .filter((entry) => entry.status === 'sent')
    .sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime())
  const failed = history.filter((entry) => entry.status === 'failed')

  if (sent.length >= gapsHours.length + 1) {
    return { allowed: false, reason: 'cap-reached' }
  }

  if (failed.length >= MAX_FAILED_ATTEMPTS_PER_CYCLE) {
    return { allowed: false, reason: 'too-many-failures' }
  }

  if (sent.length > 0) {
    const lastSent = sent[sent.length - 1]
    const requiredGap = gapsHours[sent.length - 1] * HOUR_MS
    if (now.getTime() - lastSent.createdAt.getTime() < requiredGap) {
      return { allowed: false, reason: 'too-soon' }
    }
  }

  return { allowed: true }
}

// El resumen semanal solo tiene sentido si ha pasado algo en la semana: los
// pendientes antiguos ya los cubren los recordatorios, que tienen tope.
export function hasRecentActivity(params: {
  now: Date
  lastActivity: (Date | null | undefined)[]
  windowDays?: number
}): boolean {
  const { now, lastActivity, windowDays = 7 } = params
  const limit = now.getTime() - windowDays * 24 * HOUR_MS
  return lastActivity.some((date) => !!date && date.getTime() >= limit)
}

export function latestDate(dates: (Date | null | undefined)[]): Date | null {
  let latest: Date | null = null
  for (const date of dates) {
    if (date && (!latest || date.getTime() > latest.getTime())) latest = date
  }
  return latest
}
