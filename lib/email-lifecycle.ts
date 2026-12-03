import { prisma } from '@/lib/prisma'
import { decideReminder, type ReminderHistoryEntry } from '@/lib/email-reminders'

type EmailStatus = 'sent' | 'skipped' | 'failed'

interface ShouldSendParams {
  userId?: string | null
  email: string
  category: string
  template: string
  dedupeKey?: string
  minIntervalHours?: number
}

interface LogEmailEventParams {
  userId?: string | null
  email: string
  category: string
  template: string
  dedupeKey?: string
  status: EmailStatus
  error?: string
}

async function isCategoryEnabled(userId: string, category: string) {
  const preference = await prisma.emailPreference.findUnique({
    where: {
      userId_category: {
        userId,
        category
      }
    },
    select: {
      enabled: true
    }
  })

  return !preference || preference.enabled
}

interface ShouldSendReminderParams {
  userId: string
  category: string
  template: string
  // Inicio del ciclo: la ultima novedad que el destinatario tiene pendiente.
  // Una novedad posterior a los envios anteriores abre un ciclo nuevo.
  cycleStart: Date
  gapsHours?: number[]
}

// Recordatorios con tope: ver lib/email-reminders.ts para las reglas.
export async function shouldSendReminder(params: ShouldSendReminderParams) {
  const { userId, category, template, cycleStart, gapsHours } = params

  if (!(await isCategoryEnabled(userId, category))) {
    return false
  }

  const events = await prisma.emailEvent.findMany({
    where: {
      userId,
      template,
      status: { in: ['sent', 'failed'] },
      createdAt: { gte: cycleStart }
    },
    select: { status: true, createdAt: true }
  })

  const history: ReminderHistoryEntry[] = events.map((event) => ({
    status: event.status === 'failed' ? 'failed' : 'sent',
    createdAt: event.createdAt
  }))

  return decideReminder({ now: new Date(), history, gapsHours }).allowed
}

export async function shouldSendEmail(params: ShouldSendParams) {
  const { userId, category, template, dedupeKey, minIntervalHours = 24 } = params

  if (userId && !(await isCategoryEnabled(userId, category))) {
    return false
  }

  if (dedupeKey) {
    const existing = await prisma.emailEvent.findFirst({
      where: {
        dedupeKey,
        template,
        status: 'sent'
      },
      select: { id: true }
    })

    if (existing) {
      return false
    }
  }

  if (userId && minIntervalHours > 0) {
    const threshold = new Date(Date.now() - minIntervalHours * 60 * 60 * 1000)
    const recent = await prisma.emailEvent.findFirst({
      where: {
        userId,
        category,
        status: 'sent',
        createdAt: {
          gte: threshold
        }
      },
      select: { id: true }
    })

    if (recent) {
      return false
    }
  }

  return true
}

export async function logEmailEvent(params: LogEmailEventParams) {
  const { userId, email, category, template, dedupeKey, status, error } = params

  await prisma.emailEvent.create({
    data: {
      userId: userId || null,
      email,
      category,
      template,
      dedupeKey: dedupeKey || null,
      status,
      error: error || null,
      sentAt: status === 'sent' ? new Date() : null
    }
  })
}
