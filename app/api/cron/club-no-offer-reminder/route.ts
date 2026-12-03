import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { sendClubNoOfferReminderEmail } from '@/lib/email'
import { isCronAuthorized } from '@/lib/cron-auth'
import { logEmailEvent, shouldSendEmail } from '@/lib/email-lifecycle'
import { getUnsubscribeLinks } from '@/lib/email-unsubscribe'
import { SITE_URL } from '@/lib/site-url'
import logger from '@/lib/logger'

export const dynamic = 'force-dynamic'

export async function GET(request: NextRequest) {
  try {
    if (!isCronAuthorized(request)) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
    }

    const now = new Date()
    // Clubes registrados hace entre 24h y 48h. El cron corre una vez al dia, asi que la
    // ventana tiene que cubrir 24h enteras; con una mas corta la mayoria no entraba nunca.
    // El dedupeKey por club garantiza un solo envio.
    const windowStart = new Date(now.getTime() - 48 * 60 * 60 * 1000)
    const windowEnd = new Date(now.getTime() - 24 * 60 * 60 * 1000)

    // Find clubs registered in the window with NO active opportunities
    const clubsWithoutOffers = await prisma.user.findMany({
      where: {
        role: { in: ['club', 'agencia'] },
        isActive: true,
        createdAt: {
          gte: windowStart,
          lte: windowEnd,
        },
        // Solo clubes con perfil creado: los que aun no lo tienen reciben el aviso de
        // perfil incompleto, y dos correos el mismo dia serian demasiado.
        clubAgencyProfile: { isNot: null },
        // No opportunities at all, or no active ones
        opportunities: {
          none: {
            status: 'publicada',
          }
        }
      },
      include: {
        clubAgencyProfile: {
          select: {
            commercialName: true,
            legalName: true,
            contactEmail: true,
          }
        }
      }
    })

    let sent = 0
    let skipped = 0
    const errors: string[] = []

    for (const club of clubsWithoutOffers) {
      const recipientEmail = (club.clubAgencyProfile?.contactEmail) || club.email
      const clubName = club.clubAgencyProfile?.commercialName || club.clubAgencyProfile?.legalName || club.name

      if (!recipientEmail) {
        skipped++
        continue
      }

      try {
        const dedupeKey = `club-no-offer-24h:${club.id}`
        const canSend = await shouldSendEmail({
          userId: club.id,
          email: recipientEmail,
          category: 'onboarding',
          template: 'club_no_offer_24h',
          dedupeKey,
          minIntervalHours: 72, // Don't resend within 3 days
        })

        if (!canSend) {
          skipped++
          continue
        }

        await sendClubNoOfferReminderEmail({
          clubEmail: recipientEmail,
          clubName,
          publishUrl: `${SITE_URL}/publicar?ref=reminder`,
          unsubscribe: getUnsubscribeLinks(club.id, 'onboarding'),
        })

        await logEmailEvent({
          userId: club.id,
          email: recipientEmail,
          category: 'onboarding',
          template: 'club_no_offer_24h',
          dedupeKey,
          status: 'sent',
        })

        sent++
        logger.info({ clubId: club.id, email: recipientEmail }, 'Club no-offer 24h reminder sent')
      } catch (err) {
        errors.push(`club:${club.id}`)
        await logEmailEvent({
          userId: club.id,
          email: recipientEmail,
          category: 'onboarding',
          template: 'club_no_offer_24h',
          dedupeKey: `club-no-offer-24h:${club.id}`,
          status: 'failed',
          error: err instanceof Error ? err.message : 'Unknown error',
        })
        logger.error({ err, clubId: club.id }, 'Failed to send club no-offer reminder')
      }
    }

    return NextResponse.json({
      ok: true,
      clubs_checked: clubsWithoutOffers.length,
      sent,
      skipped,
      errors: errors.length > 0 ? errors : undefined,
    })
  } catch (error) {
    logger.error({ err: error }, '[CRON] club-no-offer-reminder failed')
    return NextResponse.json({ ok: false, error: 'Internal error' }, { status: 500 })
  }
}
