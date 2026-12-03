import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { isCronAuthorized } from '@/lib/cron-auth'
import { sendClubWeeklyRecruitingSummaryEmail } from '@/lib/email'
import { logEmailEvent, shouldSendEmail } from '@/lib/email-lifecycle'
import { hasRecentActivity } from '@/lib/email-reminders'
import { getUnsubscribeLinks } from '@/lib/email-unsubscribe'
import { SITE_URL } from '@/lib/site-url'

export const dynamic = 'force-dynamic'

// Solo se envia si esta semana ha pasado algo (lead, invitacion o talento guardado
// nuevo o movido). Los pendientes antiguos los cubren los recordatorios, que tienen tope.
export async function GET(request: NextRequest) {
  try {
    if (!isCronAuthorized(request)) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
    }

    const clubs = await prisma.user.findMany({
      where: {
        role: {
          in: ['club', 'agencia']
        },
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

    let sent = 0
    let quiet = 0
    const now = new Date()
    const weekKey = now.toISOString().slice(0, 10)

    for (const club of clubs) {
      const [leads, invitations, shortlist] = await Promise.all([
        prisma.clubLead.aggregate({
          where: { clubUserId: club.id, status: 'NEW' },
          _count: { _all: true },
          _max: { createdAt: true }
        }),
        prisma.talentInvitation.aggregate({
          where: { clubUserId: club.id, status: { in: ['SENT', 'VIEWED'] } },
          _count: { _all: true },
          _max: { updatedAt: true }
        }),
        prisma.talentShortlist.aggregate({
          where: { clubUserId: club.id, status: { in: ['SAVED', 'CONTACTED'] } },
          _count: { _all: true },
          _max: { updatedAt: true }
        })
      ])

      const newLeads = leads._count._all
      const pendingInvitations = invitations._count._all
      const pendingShortlist = shortlist._count._all

      if (newLeads + pendingInvitations + pendingShortlist === 0) {
        continue
      }

      if (!hasRecentActivity({
        now,
        lastActivity: [leads._max.createdAt, invitations._max.updatedAt, shortlist._max.updatedAt]
      })) {
        quiet += 1
        continue
      }

      const clubName = club.clubAgencyProfile?.commercialName || club.clubAgencyProfile?.legalName || club.name || 'Club'
      const clubEmail = club.clubAgencyProfile?.contactEmail || club.email

      if (!clubEmail) {
        continue
      }

      const dedupeKey = `club-weekly-summary:${club.id}:${weekKey}`
      const canSend = await shouldSendEmail({
        userId: club.id,
        email: clubEmail,
        category: 'club_digest',
        template: 'club_weekly_recruiting_summary',
        dedupeKey,
        minIntervalHours: 24 * 6
      })

      if (!canSend) continue

      try {
        await sendClubWeeklyRecruitingSummaryEmail({
          clubEmail,
          clubName,
          newLeads,
          pendingInvitations,
          pendingShortlist,
          dashboardUrl: `${SITE_URL}/dashboard`,
          unsubscribe: getUnsubscribeLinks(club.id, 'club_digest')
        })
        await logEmailEvent({
          userId: club.id,
          email: clubEmail,
          category: 'club_digest',
          template: 'club_weekly_recruiting_summary',
          dedupeKey,
          status: 'sent'
        })
        sent += 1
      } catch (error) {
        console.error(`Failed summary email for club ${club.id}:`, error)
        await logEmailEvent({
          userId: club.id,
          email: clubEmail,
          category: 'club_digest',
          template: 'club_weekly_recruiting_summary',
          dedupeKey,
          status: 'failed',
          error: error instanceof Error ? error.message : 'Unknown error'
        })
      }
    }

    return NextResponse.json({
      success: true,
      processed: clubs.length,
      sent,
      quiet
    })
  } catch (error) {
    console.error('Error in weekly club summary cron:', error)
    return NextResponse.json({ message: 'Error interno del servidor' }, { status: 500 })
  }
}
