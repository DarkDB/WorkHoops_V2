import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { isCronAuthorized } from '@/lib/cron-auth'
import { logEmailEvent, shouldSendEmail, shouldSendReminder } from '@/lib/email-lifecycle'
import { latestDate } from '@/lib/email-reminders'
import { getUnsubscribeLinks } from '@/lib/email-unsubscribe'
import { sendClubRecruitingNudgeEmail, sendTalentInvitationReminderEmail, sendIncompleteClubProfileEmail } from '@/lib/email'
import { SITE_URL } from '@/lib/site-url'
import logger from '@/lib/logger'

export const dynamic = 'force-dynamic'

const HOUR_MS = 60 * 60 * 1000

// Recordatorios con tope (ver lib/email-reminders.ts): como mucho tres correos por
// novedad pendiente, separados por 3 y 7 dias. Si no llega nada nuevo, se callan.
export async function GET(request: NextRequest) {
  try {
    if (!isCronAuthorized(request)) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
    }

    const now = new Date()
    const dayKey = now.toISOString().slice(0, 10)
    const leadsThreshold = new Date(now.getTime() - 24 * HOUR_MS)
    const shortlistThreshold = new Date(now.getTime() - 72 * HOUR_MS)
    const invitationThreshold = new Date(now.getTime() - 48 * HOUR_MS)

    let clubSent = 0
    let talentSent = 0
    let heldBack = 0

    // ── Clubes con leads o talento guardado sin atender ──────────────────
    const clubs = await prisma.user.findMany({
      where: {
        role: { in: ['club', 'agencia'] },
        isActive: true
      },
      include: {
        clubAgencyProfile: {
          select: {
            legalName: true,
            commercialName: true,
            contactEmail: true
          }
        }
      }
    })

    for (const club of clubs) {
      const [leads, shortlist] = await Promise.all([
        prisma.clubLead.aggregate({
          where: {
            clubUserId: club.id,
            status: 'NEW',
            createdAt: { lte: leadsThreshold }
          },
          _count: { _all: true },
          _max: { createdAt: true }
        }),
        prisma.talentShortlist.aggregate({
          where: {
            clubUserId: club.id,
            status: { in: ['SAVED', 'CONTACTED'] },
            updatedAt: { lte: shortlistThreshold }
          },
          _count: { _all: true },
          _max: { updatedAt: true }
        })
      ])

      const staleLeads = leads._count._all
      const staleShortlist = shortlist._count._all
      if (staleLeads + staleShortlist === 0) continue

      const clubEmail = club.clubAgencyProfile?.contactEmail || club.email
      if (!clubEmail) continue

      const cycleStart = latestDate([leads._max.createdAt, shortlist._max.updatedAt])
      if (!cycleStart) continue

      const canSend = await shouldSendReminder({
        userId: club.id,
        category: 'club_nudges',
        template: 'club_recruiting_nudge',
        cycleStart
      })
      if (!canSend) {
        heldBack += 1
        continue
      }

      const clubName = club.clubAgencyProfile?.commercialName || club.clubAgencyProfile?.legalName || club.name || 'Club'
      const dedupeKey = `club-nudge:${club.id}:${dayKey}`

      try {
        await sendClubRecruitingNudgeEmail({
          clubEmail,
          clubName,
          staleLeads,
          staleShortlist,
          dashboardUrl: `${SITE_URL}/dashboard`,
          unsubscribe: getUnsubscribeLinks(club.id, 'club_nudges')
        })
        await logEmailEvent({
          userId: club.id,
          email: clubEmail,
          category: 'club_nudges',
          template: 'club_recruiting_nudge',
          dedupeKey,
          status: 'sent'
        })
        clubSent += 1
      } catch (error) {
        logger.error({ err: error, userId: club.id }, 'Error sending club recruiting nudge')
        await logEmailEvent({
          userId: club.id,
          email: clubEmail,
          category: 'club_nudges',
          template: 'club_recruiting_nudge',
          dedupeKey,
          status: 'failed',
          error: error instanceof Error ? error.message : 'Unknown error'
        })
      }
    }

    // ── Jugadores con invitaciones de clubes sin responder ───────────────
    const pendingInvitations = await prisma.talentInvitation.findMany({
      where: {
        status: { in: ['SENT', 'VIEWED'] },
        createdAt: { lte: invitationThreshold },
        talentProfile: {
          role: 'jugador',
          user: { isActive: true }
        }
      },
      select: {
        createdAt: true,
        talentProfile: {
          select: {
            fullName: true,
            userId: true,
            user: { select: { email: true, name: true } }
          }
        }
      }
    })

    const pendingByTalent = new Map<string, {
      email: string
      name: string
      count: number
      newest: Date
    }>()

    for (const invitation of pendingInvitations) {
      const talent = invitation.talentProfile
      const email = talent.user.email
      if (!email) continue

      const entry = pendingByTalent.get(talent.userId)
      if (entry) {
        entry.count += 1
        if (invitation.createdAt > entry.newest) entry.newest = invitation.createdAt
      } else {
        pendingByTalent.set(talent.userId, {
          email,
          name: talent.user.name || talent.fullName,
          count: 1,
          newest: invitation.createdAt
        })
      }
    }

    for (const [userId, pending] of Array.from(pendingByTalent.entries())) {
      const canSend = await shouldSendReminder({
        userId,
        category: 'talent_nudges',
        template: 'talent_invitation_reminder',
        cycleStart: pending.newest
      })
      if (!canSend) {
        heldBack += 1
        continue
      }

      const dedupeKey = `talent-nudge:${userId}:${dayKey}`

      try {
        await sendTalentInvitationReminderEmail({
          talentEmail: pending.email,
          talentName: pending.name,
          pendingInvitations: pending.count,
          dashboardUrl: `${SITE_URL}/dashboard`,
          unsubscribe: getUnsubscribeLinks(userId, 'talent_nudges')
        })
        await logEmailEvent({
          userId,
          email: pending.email,
          category: 'talent_nudges',
          template: 'talent_invitation_reminder',
          dedupeKey,
          status: 'sent'
        })
        talentSent += 1
      } catch (error) {
        logger.error({ err: error, userId }, 'Error sending talent invitation reminder')
        await logEmailEvent({
          userId,
          email: pending.email,
          category: 'talent_nudges',
          template: 'talent_invitation_reminder',
          dedupeKey,
          status: 'failed',
          error: error instanceof Error ? error.message : 'Unknown error'
        })
      }
    }

    // ── Clubes sin perfil completado después de 24h ──────────────────────
    let incompleteClubsSent = 0

    const threshold24h = new Date(now.getTime() - 24 * HOUR_MS)
    const threshold72h = new Date(now.getTime() - 72 * HOUR_MS)

    const incompleteClubs = await prisma.user.findMany({
      where: {
        role: { in: ['club', 'agencia'] },
        isActive: true,
        createdAt: {
          gte: threshold72h,
          lte: threshold24h
        },
        clubAgencyProfile: null
      },
      select: { id: true, email: true, name: true }
    })

    for (const club of incompleteClubs) {
      const dedupeKey = `incomplete-club-profile:${club.id}`
      const canSend = await shouldSendEmail({
        userId: club.id,
        email: club.email,
        category: 'onboarding',
        template: 'incomplete_club_profile',
        dedupeKey
      })
      if (!canSend) continue

      try {
        await sendIncompleteClubProfileEmail(club.name || 'Club', club.email, getUnsubscribeLinks(club.id, 'onboarding'))
        await logEmailEvent({
          userId: club.id,
          email: club.email,
          category: 'onboarding',
          template: 'incomplete_club_profile',
          dedupeKey,
          status: 'sent'
        })
        incompleteClubsSent++
      } catch (err) {
        logger.error({ err, userId: club.id }, 'Error sending incomplete club profile email')
        await logEmailEvent({
          userId: club.id,
          email: club.email,
          category: 'onboarding',
          template: 'incomplete_club_profile',
          dedupeKey,
          status: 'failed',
          error: err instanceof Error ? err.message : 'Unknown error'
        })
      }
    }

    return NextResponse.json({ success: true, clubSent, talentSent, incompleteClubsSent, heldBack })
  } catch (error) {
    console.error('Error in engagement nudges cron:', error)
    return NextResponse.json({ message: 'Error interno del servidor' }, { status: 500 })
  }
}
