import { Resend } from 'resend'
import logger from '@/lib/logger'
import { emailHeader, emailFooter, EMAIL_DISPLAY_FONT } from '@/lib/email-brand'
import { SITE_URL } from '@/lib/site-url'
import { unsubscribeHeaders, type UnsubscribeLinks } from '@/lib/email-unsubscribe'

let resend: Resend | null = null
// Una sola direccion canonica para todos los enlaces de los correos.
const APP_URL = SITE_URL
const CURRENT_YEAR = new Date().getFullYear()

function escapeHtml(value: string) {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

// Pie compartido: sale del modulo de marca para que todos los correos coincidan
const FOOTER_HTML = emailFooter(APP_URL)

export function getResendClient() {
  if (!resend) {
    const apiKey = process.env.RESEND_API_KEY
    if (!apiKey) {
      throw new Error('RESEND_API_KEY is required')
    }
    resend = new Resend(apiKey)
  }
  return resend
}

// ========== OTP EMAIL FOR MIGRATION ==========
export async function sendOtpEmail(email: string, name: string, otpCode: string) {
  try {
    const { data, error } = await getResendClient().emails.send({
      from: 'WorkHoops <hola@workhoops.com>',
      to: [email],
      subject: 'Tu código de acceso - WorkHoops',
      html: `
        <div style="font-family: system-ui, -apple-system, Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          ${emailHeader()}

          <div style="padding: 48px 36px; background: #F4F1E8;">
            <h2 style="font-family: 'Big Shoulders Display', 'Arial Narrow', 'Helvetica Neue', Arial, sans-serif; text-transform: uppercase; letter-spacing: 0.01em; line-height: 1.05; color: #13110E; margin: 0 0 16px 0; font-size: 22px;">Hola, ${name}</h2>
            <p style="color: #55504A; margin: 0 0 32px 0; line-height: 1.7; font-size: 15px;">
              Hemos actualizado nuestro sistema de seguridad. Usa el siguiente código para acceder a tu cuenta:
            </p>

            <div style="text-align: center; margin: 32px 0;">
              <div style="background: #E8E3D5; border: 2px solid #13110E; padding: 24px 32px; display: inline-block;">
                <span style="font-size: 40px; font-weight: bold; letter-spacing: 10px; color: #C62B17; font-family: monospace;">${otpCode}</span>
              </div>
            </div>

            <p style="color: #55504A; margin: 24px 0; line-height: 1.7; font-size: 15px;">
              Este código es válido por <strong>10 minutos</strong>. Después de acceder, se te pedirá que crees una contraseña nueva.
            </p>

            <p style="color: #55504A; font-size: 13px; margin: 40px 0 0 0; border-top: 1px solid #E8E3D5; padding-top: 20px;">
              Si no solicitaste este código, puedes ignorar este email de forma segura.
            </p>
          </div>

          ${FOOTER_HTML}
        </div>
      `,
    })

    if (error) {
      logger.error({ err: error }, 'Error sending OTP email')
      throw error
    }

    return data
  } catch (error) {
    logger.error({ err: error }, 'Error in sendOtpEmail')
    throw error
  }
}


export async function sendMagicLinkEmail(email: string, url: string) {
  try {
    const { data, error } = await getResendClient().emails.send({
      from: 'WorkHoops <hola@workhoops.com>',
      to: [email],
      subject: 'Tu enlace de acceso a WorkHoops',
      html: `
        <div style="font-family: system-ui, -apple-system, Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          ${emailHeader()}

          <div style="padding: 48px 36px; background: #F4F1E8;">
            <h2 style="font-family: 'Big Shoulders Display', 'Arial Narrow', 'Helvetica Neue', Arial, sans-serif; text-transform: uppercase; letter-spacing: 0.01em; line-height: 1.05; color: #13110E; margin: 0 0 16px 0; font-size: 22px;">Accede a tu cuenta</h2>
            <p style="color: #55504A; margin: 0 0 36px 0; line-height: 1.7; font-size: 15px;">
              Haz clic en el botón de abajo para acceder a WorkHoops. Este enlace caduca en <strong>30 minutos</strong>.
            </p>

            <div style="text-align: center; margin: 36px 0;">
              <a href="${url}" style="background: #C62B17; color: #F4F1E8; padding: 16px 36px; text-decoration: none; font-weight: bold; display: inline-block; font-size: 16px;">
                Acceder a WorkHoops
              </a>
            </div>

            <p style="color: #55504A; font-size: 13px; margin: 40px 0 0 0; border-top: 1px solid #E8E3D5; padding-top: 20px;">
              Si no solicitaste este enlace, puedes ignorar este email de forma segura.
            </p>
          </div>

          ${FOOTER_HTML}
        </div>
      `,
    })

    if (error) {
      logger.error({ err: error }, 'Error sending magic link email')
      throw new Error('Failed to send magic link email')
    }

    return data
  } catch (error) {
    logger.error({ err: error }, 'Error sending magic link email')
    throw new Error('Failed to send magic link email')
  }
}

export async function sendApplicationNotificationEmail(
  organizationEmail: string,
  applicantName: string,
  opportunityTitle: string,
  applicationId: string
) {
  try {
    const { data, error } = await getResendClient().emails.send({
      from: 'WorkHoops <hola@workhoops.com>',
      to: [organizationEmail],
      subject: `${applicantName} ha aplicado a "${opportunityTitle}"`,
      html: `
        <div style="font-family: system-ui, -apple-system, Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          ${emailHeader()}

          <div style="padding: 48px 36px; background: #F4F1E8;">
            <h2 style="font-family: 'Big Shoulders Display', 'Arial Narrow', 'Helvetica Neue', Arial, sans-serif; text-transform: uppercase; letter-spacing: 0.01em; line-height: 1.05; color: #13110E; margin: 0 0 8px 0; font-size: 24px;">Un nuevo jugador quiere unirse a tu equipo</h2>
            <p style="color: #55504A; margin: 0 0 32px 0; font-size: 14px;">Revisa su ficha y responde desde tu panel</p>

            <div style="background: #E8E3D5; border: 1px solid #E8E3D5; padding: 24px; margin: 0 0 28px 0;">
              <table role="presentation" cellpadding="0" cellspacing="0" border="0">
                <tr>
                  <td style="vertical-align: middle; padding-right: 14px;"><div style="width: 40px; height: 40px; background: #C62B17; text-align: center; line-height: 40px; color: #F4F1E8; font-weight: bold; font-size: 18px; ">${escapeHtml(applicantName).charAt(0).toUpperCase()}</div></td>
                  <td style="vertical-align: middle;">
                    <p style="margin: 0; font-weight: bold; color: #13110E; font-size: 17px;">${escapeHtml(applicantName)}</p>
                    <p style="margin: 0; color: #55504A; font-size: 13px;">Ha aplicado a: <strong>${escapeHtml(opportunityTitle)}</strong></p>
                  </td>
                </tr>
              </table>
            </div>

            <div style="background: #E8E3D5; border: 2px solid #13110E; padding: 16px 20px; margin: 0 0 32px 0;">
              <p style="margin: 0; color: #A32413; font-size: 14px; font-weight: 600;">
                Abre la ficha del candidato y respóndele desde tu panel cuando quieras.
              </p>
            </div>

            <div style="text-align: center; margin: 32px 0 0 0;">
              <a href="${APP_URL}/dashboard/applications"
                 style="background: #C62B17; color: #F4F1E8; padding: 16px 36px; text-decoration: none; font-weight: bold; display: inline-block; font-size: 16px;">
                Ver la candidatura ahora
              </a>
            </div>
          </div>

          ${FOOTER_HTML}
        </div>
      `,
    })

    if (error) {
      logger.error({ err: error }, 'Error sending application notification')
      throw new Error('Failed to send application notification')
    }

    return data
  } catch (error) {
    logger.error({ err: error }, 'Error sending application notification')
    throw new Error('Failed to send application notification')
  }
}

export async function sendApplicationStateChangeEmail(
  applicantEmail: string,
  applicantName: string,
  opportunityTitle: string,
  newState: string
) {
  type StateKey = 'vista' | 'rechazada' | 'aceptada'

  const stateConfig: Record<StateKey, { subject: string; headerBg: string; headerText: string; body: string; cta: string; ctaColor: string }> = {
    vista: {
      subject: `El club ha revisado tu candidatura a "${opportunityTitle}"`,
      headerBg: '#17325E',
      headerText: 'Estás en su radar',
      body: `
        <h2 style="font-family: 'Big Shoulders Display', 'Arial Narrow', 'Helvetica Neue', Arial, sans-serif; text-transform: uppercase; letter-spacing: 0.01em; line-height: 1.05; color: #13110E; margin: 0 0 12px 0; font-size: 24px;">El club ha visto tu perfil, ${applicantName.split(' ')[0]}</h2>
        <p style="color: #55504A; margin: 0 0 20px 0; line-height: 1.7; font-size: 15px;">
          Tu candidatura a <strong>${escapeHtml(opportunityTitle)}</strong> ha sido revisada por el equipo de selección.
          Eso significa que <strong>estás en su radar</strong> — sigue pendiente, puede llegar buenas noticias.
        </p>
        <div style="background: #E8E3D5; border: 2px solid #13110E; padding: 16px 20px; margin: 0 0 32px 0;">
          <p style="margin: 0; color: #17325E; font-size: 14px;">
            Mientras tanto, puedes seguir explorando otras ofertas abiertas en WorkHoops.
          </p>
        </div>
      `,
      cta: 'Ver mis candidaturas',
      ctaColor: '#17325E',
    },
    aceptada: {
      subject: `¡Lo conseguiste! Tu candidatura a "${opportunityTitle}" ha sido aceptada`,
      headerBg: '#C62B17',
      headerText: '¡Enhorabuena!',
      body: `
        <h2 style="font-family: 'Big Shoulders Display', 'Arial Narrow', 'Helvetica Neue', Arial, sans-serif; text-transform: uppercase; letter-spacing: 0.01em; line-height: 1.05; color: #13110E; margin: 0 0 12px 0; font-size: 26px;">¡Lo conseguiste, ${applicantName.split(' ')[0]}!</h2>
        <p style="color: #55504A; margin: 0 0 16px 0; line-height: 1.7; font-size: 15px;">
          Tu candidatura a <strong>${escapeHtml(opportunityTitle)}</strong> ha sido <strong style="color: #13110E;">ACEPTADA</strong>.
          Todo el trabajo, los entrenos y la dedicación han dado su fruto. Este es tu momento.
        </p>
        <div style="background: #E8E3D5; border: 2px solid #13110E; padding: 24px; text-align: center; margin: 0 0 32px 0;">
          <p style="margin: 0; color: #13110E; font-size: 18px; font-weight: bold;">
            El club te espera. Revisa tu bandeja de entrada para los próximos pasos.
          </p>
        </div>
        <p style="color: #55504A; font-size: 14px; margin: 0 0 32px 0; line-height: 1.6;">
          Accede a tu panel para ver los detalles de la oferta y ponerte en contacto con el club.
        </p>
      `,
      cta: 'Ver mi oferta aceptada',
      ctaColor: '#13110E',
    },
    rechazada: {
      subject: `Actualización sobre tu candidatura a "${opportunityTitle}"`,
      headerBg: '#13110E',
      headerText: 'Sobre tu candidatura',
      body: `
        <h2 style="font-family: 'Big Shoulders Display', 'Arial Narrow', 'Helvetica Neue', Arial, sans-serif; text-transform: uppercase; letter-spacing: 0.01em; line-height: 1.05; color: #13110E; margin: 0 0 12px 0; font-size: 22px;">Hola, ${applicantName.split(' ')[0]}</h2>
        <p style="color: #55504A; margin: 0 0 16px 0; line-height: 1.7; font-size: 15px;">
          Esta vez el club ha decidido avanzar con otro perfil para <strong>${escapeHtml(opportunityTitle)}</strong>.
          Sabemos que no es la noticia que esperabas, pero es parte del proceso.
        </p>
        <div style="background: #E8E3D5; border: 1px solid #E8E3D5; padding: 24px; margin: 0 0 28px 0;">
          <p style="margin: 0 0 12px 0; color: #13110E; font-size: 15px; font-weight: 600;">Tu perfil sigue activo y visible para todos los clubes</p>
          <p style="margin: 0; color: #55504A; font-size: 14px; line-height: 1.7;">
            Mantén tu ficha al día y sigue atento a las ofertas abiertas: son las que de verdad están vivas ahora mismo.
          </p>
        </div>
        <p style="color: #55504A; font-size: 15px; line-height: 1.7; margin: 0 0 32px 0;">
          No te detengas — tu siguiente oportunidad puede estar a un clic.
        </p>
      `,
      cta: 'Explorar más oportunidades',
      ctaColor: '#C62B17',
    },
  }

  const config = stateConfig[newState as StateKey] ?? stateConfig.vista

  try {
    const { data, error } = await getResendClient().emails.send({
      from: 'WorkHoops <hola@workhoops.com>',
      to: [applicantEmail],
      subject: config.subject,
      html: `
        <div style="font-family: system-ui, -apple-system, Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          ${emailHeader()}
          <div style="background: ${config.headerBg}; padding: 24px 28px;">
            <h1 style="font-family: 'Big Shoulders Display', 'Arial Narrow', 'Helvetica Neue', Arial, sans-serif; text-transform: uppercase; letter-spacing: 0.01em; line-height: 1.05; color: #F4F1E8; margin: 0; font-size: 28px; font-weight: bold;">${config.headerText}</h1>
          </div>

          <div style="padding: 48px 36px; background: #F4F1E8;">
            ${config.body}
            <div style="text-align: center;">
              <a href="${APP_URL}/dashboard/applications"
                 style="background: ${config.ctaColor}; color: #F4F1E8; padding: 16px 36px; text-decoration: none; font-weight: bold; display: inline-block; font-size: 16px;">
                ${config.cta}
              </a>
            </div>
          </div>

          ${FOOTER_HTML}
        </div>
      `,
    })

    if (error) {
      logger.error({ err: error }, 'Error sending application state change email')
      throw new Error('Failed to send application state change email')
    }

    return data
  } catch (error) {
    logger.error({ err: error }, 'Error sending application state change email')
    throw new Error('Failed to send application state change email')
  }
}

export async function sendPaymentConfirmationEmail(
  organizationEmail: string,
  organizationName: string,
  opportunityTitle: string,
  plan: string
) {
  const planBenefits: Record<string, string[]> = {
    basic: [
      'Publicación activa durante 30 días',
      'Visibilidad para todos los jugadores de WorkHoops',
      'Recepción de candidaturas sin límite',
      'Panel de gestión de candidatos',
    ],
    pro: [
      'Publicación activa durante 60 días',
      'Posición destacada en los resultados de búsqueda',
      'Contacto directo con jugadores Pro',
      'Estadísticas avanzadas de la oferta',
      'Soporte prioritario',
    ],
    premium: [
      'Publicación activa durante 90 días',
      'Máxima visibilidad — aparece primero',
      'Acceso ilimitado al directorio de talento',
      'Contacto directo con todos los perfiles',
      'Gestor de cuenta dedicado',
      'Informe de métricas de reclutamiento',
    ],
  }

  const benefits = planBenefits[plan.toLowerCase()] ?? planBenefits.basic

  try {
    const { data, error } = await getResendClient().emails.send({
      from: 'WorkHoops <hola@workhoops.com>',
      to: [organizationEmail],
      subject: `¡Pago confirmado! "${opportunityTitle}" ya está publicada`,
      html: `
        <div style="font-family: system-ui, -apple-system, Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          ${emailHeader()}
          <div style="background: #C62B17; padding: 24px 28px;">
            <h1 style="font-family: 'Big Shoulders Display', 'Arial Narrow', 'Helvetica Neue', Arial, sans-serif; text-transform: uppercase; letter-spacing: 0.01em; line-height: 1.05; color: #F4F1E8; margin: 0; font-size: 28px; font-weight: bold;">¡Pago confirmado!</h1>
            <p style="color: #F4F1E8; margin: 8px 0 0; font-size: 14px; font-weight: 600; letter-spacing: 0.02em;">Tu oferta ya está activa</p>
          </div>

          <div style="padding: 48px 36px; background: #F4F1E8;">
            <h2 style="font-family: 'Big Shoulders Display', 'Arial Narrow', 'Helvetica Neue', Arial, sans-serif; text-transform: uppercase; letter-spacing: 0.01em; line-height: 1.05; color: #13110E; margin: 0 0 8px 0; font-size: 22px;">¡Listo, ${escapeHtml(organizationName)}!</h2>
            <p style="color: #55504A; margin: 0 0 32px 0; line-height: 1.7; font-size: 15px;">
              Tu pago ha sido procesado correctamente. La oferta <strong>"${escapeHtml(opportunityTitle)}"</strong> está publicada con el <strong>Plan ${escapeHtml(plan)}</strong> y ya puede ser vista por los jugadores de WorkHoops.
            </p>

            <div style="background: #E8E3D5; border: 1px solid #E8E3D5; padding: 24px; margin: 0 0 28px 0;">
              <h3 style="font-family: 'Big Shoulders Display', 'Arial Narrow', 'Helvetica Neue', Arial, sans-serif; text-transform: uppercase; letter-spacing: 0.01em; line-height: 1.05; color: #13110E; margin: 0 0 16px 0; font-size: 16px; font-weight: 700;">Lo que incluye tu Plan ${escapeHtml(plan)}:</h3>
              <ul style="color: #55504A; margin: 0; padding-left: 20px; line-height: 2; font-size: 14px;">
                ${benefits.map(b => `<li>${b}</li>`).join('')}
              </ul>
            </div>

            <div style="background: #E8E3D5; border: 2px solid #13110E; padding: 16px 20px; margin: 0 0 32px 0;">
              <p style="margin: 0; color: #A32413; font-size: 14px; line-height: 1.6;">
                <strong>Consejo:</strong> Responde rápido a los candidatos — los mejores perfiles también están evaluando otras ofertas.
              </p>
            </div>

            <div style="text-align: center;">
              <a href="${APP_URL}/dashboard"
                 style="background: #C62B17; color: #F4F1E8; padding: 16px 36px; text-decoration: none; font-weight: bold; display: inline-block; font-size: 16px;">
                Ver mis oportunidades publicadas
              </a>
            </div>
          </div>

          ${FOOTER_HTML}
        </div>
      `,
    })

    if (error) {
      logger.error({ err: error }, 'Error sending payment confirmation email')
      throw new Error('Failed to send payment confirmation email')
    }

    return data
  } catch (error) {
    logger.error({ err: error }, 'Error sending payment confirmation email')
    throw new Error('Failed to send payment confirmation email')
  }
}

export async function sendTalentContactEmail(
  talentEmail: string,
  talentName: string,
  contactName: string,
  contactEmail: string,
  contactMessage: string,
  profileUrl: string
) {
  try {
    const safeTalentName = escapeHtml(talentName)
    const safeContactName = escapeHtml(contactName)
    const safeContactEmail = escapeHtml(contactEmail)
    const safeContactMessage = escapeHtml(contactMessage)
    const { data, error } = await getResendClient().emails.send({
      from: 'WorkHoops <hola@workhoops.com>',
      to: [talentEmail],
      subject: `${safeContactName} quiere contactarte en WorkHoops`,
      html: `
        <div style="font-family: system-ui, -apple-system, Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          ${emailHeader()}

          <div style="padding: 48px 36px; background: #F4F1E8;">
            <h2 style="font-family: 'Big Shoulders Display', 'Arial Narrow', 'Helvetica Neue', Arial, sans-serif; text-transform: uppercase; letter-spacing: 0.01em; line-height: 1.05; color: #13110E; margin: 0 0 12px 0; font-size: 22px;">Hola, ${safeTalentName}</h2>
            <p style="color: #55504A; margin: 0 0 28px 0; line-height: 1.7; font-size: 15px;">
              <strong>${safeContactName}</strong> ha revisado tu perfil y quiere ponerse en contacto contigo directamente.
            </p>

            <div style="background: #E8E3D5; border: 2px solid #13110E; padding: 20px 24px; margin: 0 0 20px 0; ">
              <h3 style="font-family: 'Big Shoulders Display', 'Arial Narrow', 'Helvetica Neue', Arial, sans-serif; text-transform: uppercase; letter-spacing: 0.01em; line-height: 1.05; color: #13110E; margin: 0 0 10px 0; font-size: 15px; font-weight: 700;">Mensaje:</h3>
              <p style="color: #55504A; margin: 0; line-height: 1.7; white-space: pre-wrap; font-size: 14px;">${safeContactMessage}</p>
            </div>

            <div style="background: #E8E3D5; padding: 16px 20px; margin: 0 0 32px 0; border: 1px solid #E8E3D5;">
              <p style="color: #55504A; margin: 0; font-size: 14px;">
                <strong>Datos de contacto:</strong><br/>
                Email: <a href="mailto:${safeContactEmail}" style="color: #C62B17;">${safeContactEmail}</a>
              </p>
            </div>

            <div style="text-align: center; margin: 0 0 16px 0;">
              <a href="${profileUrl}" style="background: #C62B17; color: #F4F1E8; padding: 16px 36px; text-decoration: none; font-weight: bold; display: inline-block; font-size: 16px;">
                Ver mi perfil
              </a>
            </div>

            <p style="color: #55504A; font-size: 13px; margin: 24px 0 0 0; line-height: 1.6; text-align: center;">
              Puedes responder directamente a ${safeContactName} usando el email proporcionado.
            </p>
          </div>

          ${FOOTER_HTML}
        </div>
      `,
    })

    if (error) {
      logger.error({ err: error }, 'Error sending talent contact email')
      throw new Error('Failed to send talent contact email')
    }

    return data
  } catch (error) {
    logger.error({ err: error }, 'Error sending talent contact email')
    throw new Error('Failed to send talent contact email')
  }
}

export async function sendInterestNotificationEmail(
  talentEmail: string,
  talentName: string,
  interestedUserName: string,
  profileUrl: string
) {
  try {
    const safeTalentName = escapeHtml(talentName)
    const safeInterestedUserName = escapeHtml(interestedUserName)
    logger.info('[RESEND] Attempting to send interest notification email')
    logger.info({ to: talentEmail }, '[RESEND] To')
    logger.info('[RESEND] From: WorkHoops <hola@workhoops.com>')
    logger.info({ apiKeyPresent: !!process.env.RESEND_API_KEY }, '[RESEND] API Key present')

    const { data, error } = await getResendClient().emails.send({
      from: 'WorkHoops <hola@workhoops.com>',
      to: [talentEmail],
      subject: `${safeInterestedUserName} está interesado en tu perfil`,
      html: `
        <div style="font-family: system-ui, -apple-system, Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          ${emailHeader()}

          <div style="padding: 48px 36px; background: #F4F1E8;">
            <h2 style="font-family: 'Big Shoulders Display', 'Arial Narrow', 'Helvetica Neue', Arial, sans-serif; text-transform: uppercase; letter-spacing: 0.01em; line-height: 1.05; color: #13110E; margin: 0 0 12px 0; font-size: 22px;">Hola, ${safeTalentName}</h2>
            <p style="color: #55504A; margin: 0 0 28px 0; line-height: 1.7; font-size: 15px;">
              <strong>${safeInterestedUserName}</strong> ha mostrado interés en tu perfil de WorkHoops.
            </p>

            <div style="background: #E8E3D5; border: 2px solid #C62B17; padding: 28px 24px; margin: 0 0 32px 0; ">
              <h3 style="font-family: 'Big Shoulders Display', 'Arial Narrow', 'Helvetica Neue', Arial, sans-serif; text-transform: uppercase; letter-spacing: 0.01em; line-height: 1.05; color: #C62B17; margin: 0 0 16px 0; font-size: 17px; font-weight: 700;">Activa el Plan Pro y desbloquea:</h3>
              <ul style="color: #55504A; margin: 0; padding-left: 20px; line-height: 2; font-size: 14px;">
                <li>Más visibilidad en búsquedas de clubes</li>
                <li>Perfil destacado en resultados</li>
                <li>Acceso a todas las ofertas premium</li>
                <li>Estadísticas avanzadas de perfil</li>
              </ul>
              <p style="color: #C62B17; margin: 20px 0 0 0; font-weight: bold; font-size: 20px; text-align: center;">
                Solo 4.99€/mes
              </p>
            </div>

            <div style="text-align: center; margin: 0 0 16px 0;">
              <a href="${APP_URL}/planes" style="background: #C62B17; color: #F4F1E8; padding: 16px 36px; text-decoration: none; font-weight: bold; display: inline-block; font-size: 16px;">
                Activar Plan Pro Ahora
              </a>
            </div>

            <p style="color: #55504A; font-size: 13px; margin: 24px 0 0 0; text-align: center;">
              No pierdas oportunidades. Activa Pro y conecta con clubs y agencias.
            </p>
          </div>

          ${FOOTER_HTML}
        </div>
      `,
    })

    if (error) {
      logger.error({ err: error }, '[RESEND] Error from Resend API')
      throw new Error('Failed to send interest notification email: ' + JSON.stringify(error))
    }

    logger.info({ id: data?.id }, '[RESEND] Email sent successfully')
    return data
  } catch (error) {
    logger.error({ err: error }, '[RESEND] Exception caught')
    throw error
  }
}

// ==================== FASE 1: CORREOS INMEDIATOS ====================

export async function sendWelcomeEmail(
  userName: string,
  userEmail: string,
  userRole: string
) {
  try {
    logger.info({ to: userEmail }, '[RESEND] Sending welcome email')

    type RoleKey = 'jugador' | 'entrenador' | 'club' | 'agencia'

    const roleContent: Record<RoleKey, { subject: string; headline: string; subheadline: string; body: string; ctaLabel: string; ctaUrl: string }> = {
      jugador: {
        subject: '¡Bienvenido a WorkHoops! Empieza por completar tu perfil',
        headline: 'Tu carrera empieza ahora, ' + userName.split(' ')[0],
        subheadline: 'Tu ficha es lo primero que ve un club',
        body: `
          <p style="color: #55504A; margin: 0 0 16px 0; line-height: 1.7; font-size: 15px;">
            Has dado el primer paso. Ahora toca lo que de verdad cambia las cosas: que un club pueda encontrarte, ver cómo juegas y contactarte.
          </p>
          <p style="color: #55504A; margin: 0 0 28px 0; line-height: 1.7; font-size: 15px;">
            En WorkHoops, los clubes pueden filtrar por puesto, categoría y ciudad. Con un perfil completo, <strong>pueden encontrarte a ti</strong>.
          </p>
          <div style="background: #E8E3D5; border: 1px solid #E8E3D5; padding: 24px; margin: 0 0 28px 0;">
            <h3 style="font-family: 'Big Shoulders Display', 'Arial Narrow', 'Helvetica Neue', Arial, sans-serif; text-transform: uppercase; letter-spacing: 0.01em; line-height: 1.05; color: #13110E; margin: 0 0 14px 0; font-size: 15px; font-weight: 700;">Empieza por aquí:</h3>
            <ol style="color: #55504A; margin: 0; padding-left: 20px; line-height: 2; font-size: 14px;">
              <li>Completa tu perfil con estadísticas y vídeo de juego</li>
              <li>Explora oportunidades en clubes de toda España</li>
              <li>Aplica a las ofertas que encajen con tu nivel</li>
              <li>Comparte el enlace de tu ficha con los clubes que te interesen</li>
            </ol>
          </div>
        `,
        ctaLabel: 'Completar mi perfil ahora',
        ctaUrl: `${APP_URL}/profile/complete`,
      },
      entrenador: {
        subject: '¡Bienvenido a WorkHoops! Tu filosofía de juego merece ser vista',
        headline: 'Bienvenido, ' + userName.split(' ')[0],
        subheadline: 'Tu ficha de entrenador, a la vista de los clubes',
        body: `
          <p style="color: #55504A; margin: 0 0 16px 0; line-height: 1.7; font-size: 15px;">
            Tu metodología, tu visión del juego y tus años de experiencia tienen valor. En WorkHoops, los clubes no solo buscan resultados — buscan entrenadores con una filosofía clara.
          </p>
          <p style="color: #55504A; margin: 0 0 28px 0; line-height: 1.7; font-size: 15px;">
            Un perfil completo te posiciona como el profesional que eres y <strong>pone tu propuesta de valor frente a los decisores</strong>.
          </p>
          <div style="background: #E8E3D5; border: 1px solid #E8E3D5; padding: 24px; margin: 0 0 28px 0;">
            <h3 style="font-family: 'Big Shoulders Display', 'Arial Narrow', 'Helvetica Neue', Arial, sans-serif; text-transform: uppercase; letter-spacing: 0.01em; line-height: 1.05; color: #13110E; margin: 0 0 14px 0; font-size: 15px; font-weight: 700;">Próximos pasos:</h3>
            <ol style="color: #55504A; margin: 0; padding-left: 20px; line-height: 2; font-size: 14px;">
              <li>Detalla tu filosofía de juego y trayectoria</li>
              <li>Explora oportunidades de coaching disponibles</li>
              <li>Aplica a las posiciones que encajen con tu perfil</li>
              <li>Comparte el enlace de tu ficha con los clubes que te interesen</li>
            </ol>
          </div>
        `,
        ctaLabel: 'Completar mi perfil',
        ctaUrl: `${APP_URL}/profile/complete`,
      },
      agencia: {
        subject: 'Bienvenido a WorkHoops: empieza a buscar talento',
        headline: 'Bienvenido a WorkHoops, ' + userName.split(' ')[0],
        subheadline: 'Tu agencia ya puede explorar perfiles de talento',
        body: `
          <p>Tu cuenta de agencia está creada. Completa el perfil de tu agencia y empieza a buscar jugadores y entrenadores en WorkHoops.</p>
          <p>El perfil de agencia permanecerá privado hasta que decidas publicarlo.</p>
        `,
        ctaLabel: 'Completar perfil de agencia',
        ctaUrl: `${APP_URL}/profile/complete`,
      },
      club: {
        subject: '¡Bienvenido a WorkHoops! Mira quién está libre antes de publicar',
        headline: 'Bienvenido, ' + userName.split(' ')[0],
        subheadline: 'Mira quién está libre, sin publicar nada',
        body: `
          <p style="color: #55504A; margin: 0 0 16px 0; line-height: 1.7; font-size: 15px;">
            Puedes mirar el talento disponible sin publicar nada: filtra por puesto, categoría y ciudad, abre la ficha de quien te interese y contacta directamente.
          </p>
          <p style="color: #55504A; margin: 0 0 28px 0; line-height: 1.7; font-size: 15px;">
            Cuando quieras, publica tu primera oferta gratis y recibe candidaturas. Sin intermediarios y sin comisiones.
          </p>
          <div style="background: #E8E3D5; border: 1px solid #E8E3D5; padding: 24px; margin: 0 0 28px 0;">
            <h3 style="font-family: 'Big Shoulders Display', 'Arial Narrow', 'Helvetica Neue', Arial, sans-serif; text-transform: uppercase; letter-spacing: 0.01em; line-height: 1.05; color: #13110E; margin: 0 0 14px 0; font-size: 15px; font-weight: 700;">Empieza en 3 pasos:</h3>
            <ol style="color: #55504A; margin: 0; padding-left: 20px; line-height: 2; font-size: 14px;">
              <li>Mira quién está libre en el listado de talento</li>
              <li>Completa el perfil de tu club con logo y descripción</li>
              <li>Publica tu primera oferta y revisa las candidaturas desde tu panel</li>
            </ol>
          </div>
        `,
        ctaLabel: 'Publicar mi primera oferta',
        ctaUrl: `${APP_URL}/publicar`,
      },
    }

    const content = roleContent[userRole as RoleKey] ?? roleContent.jugador

    const banners: Record<string, string> = {
      jugador: `<div style="background: #C62B17; padding: 28px 36px;">
        <h2 style="font-family: 'Big Shoulders Display', 'Arial Narrow', 'Helvetica Neue', Arial, sans-serif; text-transform: uppercase; letter-spacing: 0.01em; line-height: 1.05; color: #F4F1E8; margin: 0; font-size: 22px; font-weight: 700;">Tu perfil es tu carta de presentación, ${userName.split(' ')[0]}</h2>
        <p style="color: #D6D3CB; margin: 8px 0 0; font-size: 15px; line-height: 1.5;">Es lo primero que ve un club cuando busca. ¿Está listo?</p>
      </div>`,
      entrenador: `<div style="background: #17325E; padding: 28px 36px;">
        <h2 style="font-family: 'Big Shoulders Display', 'Arial Narrow', 'Helvetica Neue', Arial, sans-serif; text-transform: uppercase; letter-spacing: 0.01em; line-height: 1.05; color: #F4F1E8; margin: 0; font-size: 22px; font-weight: 700;">Tu filosofía de juego merece ser vista, ${userName.split(' ')[0]}</h2>
        <p style="color: #D6D3CB; margin: 8px 0 0; font-size: 15px; line-height: 1.5;">Los clubes no contratan al mejor entrenador. Contratan al que aparece primero.</p>
      </div>`,
      agencia: `<div style="background: #13110E; padding: 28px 36px;">
        <h2 style="font-family: 'Big Shoulders Display', 'Arial Narrow', 'Helvetica Neue', Arial, sans-serif; text-transform: uppercase; letter-spacing: 0.01em; line-height: 1.05; color: #F4F1E8; margin: 0; font-size: 22px; font-weight: 700;">Bienvenido a WorkHoops</h2>
        <p style="color: #D6D3CB; margin: 8px 0 0; font-size: 15px;">Descubre talento para tu agencia.</p>
      </div>`,
      club: `<div style="background: #13110E; padding: 28px 36px;">
        <h2 style="font-family: 'Big Shoulders Display', 'Arial Narrow', 'Helvetica Neue', Arial, sans-serif; text-transform: uppercase; letter-spacing: 0.01em; line-height: 1.05; color: #F4F1E8; margin: 0; font-size: 22px; font-weight: 700;">Antes de publicar, mira quién está libre</h2>
        <p style="color: #D6D3CB; margin: 8px 0 0; font-size: 15px; line-height: 1.5;">Tu primera oferta es gratis, cuando tú quieras.</p>
      </div>`,
    }


    const banner = banners[userRole] ?? banners.jugador

    // Sin cifras de plataforma en el correo: solo se muestran datos que se puedan medir
    const clubStats = ''

    const { data, error } = await getResendClient().emails.send({
      from: 'WorkHoops <hola@workhoops.com>',
      to: [userEmail],
      subject: content.subject,
      html: `
        <div style="font-family: system-ui, -apple-system, Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          ${emailHeader()}

          ${banner}

          <div style="padding: 40px 36px; background: #F4F1E8;">
            ${clubStats}
            ${content.body}

            <div style="text-align: center; margin: 32px 0 24px;">
              <a href="${content.ctaUrl}" style="background: #C62B17; color: #F4F1E8; padding: 18px 40px; text-decoration: none; font-weight: 700; display: inline-block; font-size: 16px;">
                ${content.ctaLabel} →
              </a>
            </div>

            ${userRole !== 'agencia' ? `<div style="background: #E8E3D5; border: 2px solid #13110E; padding: 18px 22px;">
              <p style="margin: 0; color: #13110E; font-size: 14px; font-weight: 600; line-height: 1.6;">${userRole === 'club'
                ? 'Completa el perfil de tu club para tener una página pública que puedas compartir.'
                : 'Con el perfil completo al menos al 50 % apareces en el listado de talento.'}</p>
            </div>` : ''}
          </div>

          ${FOOTER_HTML}
        </div>
      `,
    })

    if (error) {
      logger.error({ err: error }, '[RESEND] Error sending welcome email')
      throw new Error('Failed to send welcome email: ' + JSON.stringify(error))
    }

    logger.info({ id: data?.id }, '[RESEND] Welcome email sent successfully')
    return data
  } catch (error) {
    logger.error({ err: error }, '[RESEND] Exception in sendWelcomeEmail')
    throw error
  }
}

export async function sendProfileCompletedEmail(
  userName: string,
  userEmail: string,
  userRole: string,
  profileUrl: string
) {
  try {
    logger.info({ to: userEmail }, '[RESEND] Sending profile completed email')

    const roleNames = {
      jugador: 'Jugador',
      entrenador: 'Entrenador',
      club: 'Club/Agencia'
    }

    const roleName = roleNames[userRole as keyof typeof roleNames] || 'Usuario'
    const firstName = userName.split(' ')[0]

    const { data, error } = await getResendClient().emails.send({
      from: 'WorkHoops <hola@workhoops.com>',
      to: [userEmail],
      subject: `¡Perfil completo! Ahora los clubes pueden encontrarte`,
      html: `
        <div style="font-family: system-ui, -apple-system, Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          ${emailHeader()}
          <div style="background: #C62B17; padding: 24px 28px;">
            <h1 style="font-family: 'Big Shoulders Display', 'Arial Narrow', 'Helvetica Neue', Arial, sans-serif; text-transform: uppercase; letter-spacing: 0.01em; line-height: 1.05; color: #F4F1E8; margin: 0; font-size: 28px; font-weight: bold;">¡Perfil al 100%!</h1>
            <p style="color: #F4F1E8; margin: 8px 0 0; font-size: 14px; font-weight: 600; letter-spacing: 0.02em;">Ahora los clubes pueden encontrarte</p>
          </div>

          <div style="padding: 48px 36px; background: #F4F1E8;">
            <h2 style="font-family: 'Big Shoulders Display', 'Arial Narrow', 'Helvetica Neue', Arial, sans-serif; text-transform: uppercase; letter-spacing: 0.01em; line-height: 1.05; color: #13110E; margin: 0 0 12px 0; font-size: 24px; font-weight: 800;">Enhorabuena, ${firstName}</h2>
            <p style="color: #55504A; margin: 0 0 16px 0; font-size: 15px; line-height: 1.7;">
              Tu perfil de ${roleName} está completo al 100%. Eso significa que ya apareces en las búsquedas y cualquier club puede encontrarte en este momento.
            </p>
            <p style="color: #55504A; margin: 0 0 32px 0; font-size: 15px; line-height: 1.7;">
              <strong>Este es el primer paso real hacia tu próxima oportunidad.</strong>
            </p>

            <div style="background: #E8E3D5; border: 1px solid #13110E; padding: 24px; margin: 0 0 28px 0;">
              <h3 style="font-family: 'Big Shoulders Display', 'Arial Narrow', 'Helvetica Neue', Arial, sans-serif; text-transform: uppercase; letter-spacing: 0.01em; line-height: 1.05; color: #13110E; margin: 0 0 14px 0; font-size: 15px; font-weight: 700;">Qué puedes hacer ahora:</h3>
              <ul style="color: #55504A; margin: 0; padding-left: 20px; line-height: 2; font-size: 14px;">
                <li>Aparecer en búsquedas de ${userRole === 'club' ? 'talentos' : 'clubs y agencias'}</li>
                <li>Recibir notificaciones cuando alguien muestre interés en tu perfil</li>
                <li>Aplicar a oportunidades con tu perfil ya listo y visible</li>
                <li>Ser contactado directamente por clubes con Plan Pro</li>
              </ul>
            </div>

            <div style="background: #E8E3D5; border: 1px solid #E8E3D5; padding: 20px 24px; margin: 0 0 28px 0;">
              <h3 style="font-family: 'Big Shoulders Display', 'Arial Narrow', 'Helvetica Neue', Arial, sans-serif; text-transform: uppercase; letter-spacing: 0.01em; line-height: 1.05; color: #13110E; margin: 0 0 12px 0; font-size: 14px; font-weight: 700;">Tips para maximizar tu visibilidad:</h3>
              <ul style="color: #55504A; margin: 0; padding-left: 20px; line-height: 1.9; font-size: 13px;">
                <li>Añade un vídeo de juego o entrenamiento si no lo has hecho</li>
                <li>Actualiza tus estadísticas de la temporada más reciente</li>
                <li>Aplica a oportunidades activamente — los clubes valoran la proactividad</li>
              </ul>
            </div>

            <div style="text-align: center; margin: 36px 0;">
              <a href="${profileUrl}" style="background: #C62B17; color: #F4F1E8; padding: 18px 40px; text-decoration: none; font-weight: bold; display: inline-block; font-size: 16px;">
                Ver mi perfil público
              </a>
            </div>

            ${userRole !== 'club' ? `
            <div style="background: #E8E3D5; border: 2px solid #13110E; padding: 20px 24px; ">
              <h3 style="font-family: 'Big Shoulders Display', 'Arial Narrow', 'Helvetica Neue', Arial, sans-serif; text-transform: uppercase; letter-spacing: 0.01em; line-height: 1.05; color: #C62B17; margin: 0 0 8px 0; font-size: 14px; font-weight: 700;">Consejo Pro</h3>
              <p style="color: #55504A; margin: 0 0 12px 0; line-height: 1.7; font-size: 14px;">
                Con el <strong>Plan Pro</strong> (4.99€/mes), tu perfil aparece destacado y los clubes pueden contactarte directamente. La mayoría de los fichajes en WorkHoops ocurren por contacto directo.
              </p>
              <p style="margin: 0; text-align: center;">
                <a href="${APP_URL}/planes" style="color: #C62B17; text-decoration: none; font-weight: bold; font-size: 14px;">
                  Ver Plan Pro →
                </a>
              </p>
            </div>
            ` : `
            <div style="background: #E8E3D5; border: 2px solid #13110E; padding: 20px 24px; ">
              <h3 style="font-family: 'Big Shoulders Display', 'Arial Narrow', 'Helvetica Neue', Arial, sans-serif; text-transform: uppercase; letter-spacing: 0.01em; line-height: 1.05; color: #C62B17; margin: 0 0 8px 0; font-size: 14px; font-weight: 700;">Siguiente paso</h3>
              <p style="color: #55504A; margin: 0 0 12px 0; line-height: 1.7; font-size: 14px;">
                Explora el directorio de jugadores y entrenadores. Con el <strong>Plan Pro</strong> puedes contactarlos directamente y construir tu equipo más rápido.
              </p>
              <p style="margin: 0; text-align: center;">
                <a href="${APP_URL}/talento/perfiles" style="color: #C62B17; text-decoration: none; font-weight: bold; font-size: 14px;">
                  Explorar talentos →
                </a>
              </p>
            </div>
            `}
          </div>

          ${FOOTER_HTML}
        </div>
      `,
    })

    if (error) {
      logger.error({ err: error }, '[RESEND] Error sending profile completed email')
      throw new Error('Failed to send profile completed email: ' + JSON.stringify(error))
    }

    logger.info({ id: data?.id }, '[RESEND] Profile completed email sent successfully')
    return data
  } catch (error) {
    logger.error({ err: error }, '[RESEND] Exception in sendProfileCompletedEmail')
    throw error
  }
}

export async function sendAdminWelcomeEmail(
  adminName: string,
  adminEmail: string
) {
  try {
    logger.info({ to: adminEmail }, '[RESEND] Sending admin welcome email')

    const { data, error } = await getResendClient().emails.send({
      from: 'WorkHoops <hola@workhoops.com>',
      to: [adminEmail],
      subject: 'Acceso de Administrador activado - WorkHoops',
      html: `
        <div style="font-family: system-ui, -apple-system, Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          ${emailHeader()}
          <div style="background: #17325E; padding: 24px 28px;">
            <h1 style="font-family: 'Big Shoulders Display', 'Arial Narrow', 'Helvetica Neue', Arial, sans-serif; text-transform: uppercase; letter-spacing: 0.01em; line-height: 1.05; color: #F4F1E8; margin: 0; font-size: 28px; font-weight: bold;">Panel de Administración</h1>
            <p style="color: #F4F1E8; margin: 8px 0 0; font-size: 14px; font-weight: 600; letter-spacing: 0.02em;">Acceso administrativo activado</p>
          </div>

          <div style="padding: 48px 36px; background: #F4F1E8;">
            <h2 style="font-family: 'Big Shoulders Display', 'Arial Narrow', 'Helvetica Neue', Arial, sans-serif; text-transform: uppercase; letter-spacing: 0.01em; line-height: 1.05; color: #13110E; margin: 0 0 12px 0; font-size: 22px;">¡Bienvenido, ${escapeHtml(adminName)}!</h2>
            <p style="color: #55504A; margin: 0 0 28px 0; font-size: 15px; line-height: 1.7;">
              Se te ha otorgado acceso de <strong>Administrador</strong> en WorkHoops. Ahora tienes permisos especiales para gestionar la plataforma.
            </p>

            <div style="background: #E8E3D5; border: 1px solid #17325E; padding: 24px; margin: 0 0 28px 0;">
              <h3 style="font-family: 'Big Shoulders Display', 'Arial Narrow', 'Helvetica Neue', Arial, sans-serif; text-transform: uppercase; letter-spacing: 0.01em; line-height: 1.05; color: #17325E; margin: 0 0 14px 0; font-size: 15px; font-weight: 700;">Capacidades de Administrador</h3>
              <ul style="color: #55504A; margin: 0; padding-left: 20px; line-height: 2; font-size: 14px;">
                <li><strong>Usuarios:</strong> Ver, editar y administrar todos los usuarios</li>
                <li><strong>Oportunidades:</strong> Aprobar, editar o eliminar ofertas publicadas</li>
                <li><strong>Recursos:</strong> Crear y gestionar recursos de la plataforma</li>
                <li><strong>Aplicaciones:</strong> Ver todas las candidaturas y su estado</li>
                <li><strong>Analíticas:</strong> Estadísticas y métricas de la plataforma</li>
              </ul>
            </div>

            <div style="text-align: center; margin: 36px 0;">
              <a href="${APP_URL}/admin" style="background: #17325E; color: #F4F1E8; padding: 16px 36px; text-decoration: none; font-weight: bold; display: inline-block; font-size: 16px;">
                Acceder al Panel Admin
              </a>
            </div>

            <div style="background: #E8E3D5; border: 2px solid #13110E; padding: 18px 20px; margin: 0 0 20px 0;">
              <h3 style="font-family: 'Big Shoulders Display', 'Arial Narrow', 'Helvetica Neue', Arial, sans-serif; text-transform: uppercase; letter-spacing: 0.01em; line-height: 1.05; color: #A32413; margin: 0 0 8px 0; font-size: 14px; font-weight: 700;">Importante</h3>
              <p style="color: #55504A; margin: 0; line-height: 1.7; font-size: 14px;">
                Con grandes poderes vienen grandes responsabilidades. Usa tus permisos de administrador de manera responsable. Todas las acciones administrativas quedan registradas.
              </p>
            </div>

            <div style="background: #E8E3D5; padding: 18px 20px; border: 1px solid #E8E3D5;">
              <h3 style="font-family: 'Big Shoulders Display', 'Arial Narrow', 'Helvetica Neue', Arial, sans-serif; text-transform: uppercase; letter-spacing: 0.01em; line-height: 1.05; color: #13110E; margin: 0 0 12px 0; font-size: 14px; font-weight: 700;">Accesos rápidos</h3>
              <p style="margin: 0; font-size: 14px;">
                <a href="${APP_URL}/admin" style="color: #17325E; text-decoration: none; font-weight: 500;">Panel Admin</a> ·
                <a href="${APP_URL}/admin/users" style="color: #17325E; text-decoration: none; font-weight: 500;">Usuarios</a> ·
                <a href="${APP_URL}/admin/opportunities" style="color: #17325E; text-decoration: none; font-weight: 500;">Oportunidades</a> ·
                <a href="${APP_URL}/admin/resources" style="color: #17325E; text-decoration: none; font-weight: 500;">Recursos</a>
              </p>
            </div>
          </div>

          ${FOOTER_HTML}
        </div>
      `,
    })

    if (error) {
      logger.error({ err: error }, '[RESEND] Error sending admin welcome email')
      throw new Error('Failed to send admin welcome email: ' + JSON.stringify(error))
    }

    logger.info({ id: data?.id }, '[RESEND] Admin welcome email sent successfully')
    return data
  } catch (error) {
    logger.error({ err: error }, '[RESEND] Exception in sendAdminWelcomeEmail')
    throw error
  }
}

export async function sendTalentInvitationEmail(
  talentEmail: string,
  talentName: string,
  clubName: string,
  inviteType: 'INVITE_TO_APPLY' | 'INVITE_TO_TRYOUT',
  message: string | null,
  profileUrl: string
) {
  if (!talentEmail) return null

  const inviteLabel = inviteType === 'INVITE_TO_APPLY' ? 'Invitación para aplicar' : 'Invitación a tryout'

  try {
    const safeTalentName = escapeHtml(talentName)
    const safeClubName = escapeHtml(clubName)
    const safeMessage = message ? escapeHtml(message) : null
    const { data, error } = await getResendClient().emails.send({
      from: 'WorkHoops <hola@workhoops.com>',
      to: [talentEmail],
      subject: `${safeClubName} te ha invitado — ${inviteLabel}`,
      html: `
        <div style="font-family: system-ui, -apple-system, Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          ${emailHeader()}
          <div style="padding: 48px 36px; background: #F4F1E8;">
            <h2 style="font-family: 'Big Shoulders Display', 'Arial Narrow', 'Helvetica Neue', Arial, sans-serif; text-transform: uppercase; letter-spacing: 0.01em; line-height: 1.05; color: #13110E; margin: 0 0 16px 0; font-size: 22px;">Hola, ${safeTalentName}</h2>
            <p style="color: #55504A; margin: 0 0 16px 0; line-height: 1.7; font-size: 15px;">
              <strong>${safeClubName}</strong> ha revisado tu perfil y te envía una <strong>${inviteLabel.toLowerCase()}</strong>. Un club tiene su mirada puesta en ti.
            </p>
            ${safeMessage ? `
              <div style="background: #E8E3D5; border: 2px solid #13110E; padding: 18px 20px; margin: 20px 0; ">
                <p style="color: #55504A; margin: 0; line-height: 1.7; white-space: pre-wrap; font-size: 14px;">${safeMessage}</p>
              </div>
            ` : ''}
            <div style="text-align: center; margin-top: 32px;">
              <a href="${profileUrl}" style="background: #C62B17; color: #F4F1E8; padding: 16px 36px; text-decoration: none; font-weight: bold; display: inline-block; font-size: 16px;">
                Ver mi perfil en WorkHoops
              </a>
            </div>
          </div>
          ${FOOTER_HTML}
        </div>
      `
    })

    if (error) {
      throw error
    }

    return data
  } catch (error) {
    logger.error({ err: error }, 'Error sending talent invitation email')
    throw new Error('Failed to send talent invitation email')
  }
}

export async function sendClubLeadReceivedEmail(params: {
  clubEmail: string
  clubName: string
  playerName: string
  playerEmail: string
  playerPhone?: string | null
  message: string
  leadsUrl: string
}) {
  const { clubEmail, clubName, playerName, playerEmail, playerPhone, message, leadsUrl } = params

  if (!clubEmail) return null

  try {
    const safeClubName = escapeHtml(clubName)
    const safePlayerName = escapeHtml(playerName)
    const safePlayerEmail = escapeHtml(playerEmail)
    const safePlayerPhone = playerPhone ? escapeHtml(playerPhone) : null
    const safeMessage = escapeHtml(message)
    const { data, error } = await getResendClient().emails.send({
      from: 'WorkHoops <hola@workhoops.com>',
      to: [clubEmail],
      subject: `${safePlayerName} quiere jugar en ${safeClubName}`,
      html: `
        <div style="font-family: system-ui, -apple-system, Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          ${emailHeader()}

          <div style="padding: 48px 36px; background: #F4F1E8;">
            <h2 style="font-family: 'Big Shoulders Display', 'Arial Narrow', 'Helvetica Neue', Arial, sans-serif; text-transform: uppercase; letter-spacing: 0.01em; line-height: 1.05; margin: 0 0 8px 0; color: #13110E; font-size: 22px;">${safePlayerName} quiere jugar en tu club</h2>
            <p style="color: #55504A; margin: 0 0 28px 0; font-size: 14px;">Te ha enviado una solicitud desde la página pública del club</p>

            <div style="background: #E8E3D5; border: 2px solid #13110E; padding: 18px 20px; margin: 0 0 16px 0;">
              <p style="margin: 0 0 8px 0; color: #13110E; font-size: 14px; font-weight: 700;">Datos de contacto</p>
              <p style="margin: 0; color: #55504A; line-height: 1.6; font-size: 14px;">Email: <a href="mailto:${safePlayerEmail}" style="color: #C62B17;">${safePlayerEmail}</a></p>
              ${safePlayerPhone ? `<p style="margin: 6px 0 0 0; color: #55504A; font-size: 14px;">Teléfono: ${safePlayerPhone}</p>` : ''}
            </div>

            <div style="background: #E8E3D5; padding: 18px 20px; margin: 0 0 28px 0; border: 1px solid #E8E3D5;">
              <p style="margin: 0 0 8px 0; color: #13110E; font-size: 14px; font-weight: 700;">Mensaje</p>
              <p style="margin: 0; color: #55504A; white-space: pre-wrap; line-height: 1.7; font-size: 14px;">${safeMessage}</p>
            </div>

            <div style="text-align: center;">
              <a href="${leadsUrl}" style="background: #C62B17; color: #F4F1E8; padding: 16px 36px; text-decoration: none; font-weight: bold; display: inline-block; font-size: 16px;">
                Ver jugadores interesados
              </a>
            </div>
          </div>
          ${FOOTER_HTML}
        </div>
      `
    })

    if (error) {
      throw error
    }

    return data
  } catch (error) {
    logger.error({ err: error }, 'Error sending club lead email')
    throw new Error('Failed to send club lead email')
  }
}

export async function sendClubWeeklyRecruitingSummaryEmail(params: {
  clubEmail: string
  clubName: string
  newLeads: number
  pendingInvitations: number
  pendingShortlist: number
  dashboardUrl: string
  unsubscribe?: UnsubscribeLinks | null
}) {
  const { clubEmail, clubName, newLeads, pendingInvitations, pendingShortlist, dashboardUrl, unsubscribe } = params

  if (!clubEmail) return null

  try {
    const { data, error } = await getResendClient().emails.send({
      from: 'WorkHoops <hola@workhoops.com>',
      headers: unsubscribeHeaders(unsubscribe),
      to: [clubEmail],
      subject: `Tu resumen semanal de reclutamiento, ${clubName}`,
      html: `
        <div style="font-family: system-ui, -apple-system, Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          ${emailHeader()}

          <div style="padding: 48px 36px; background: #F4F1E8;">
            <h2 style="font-family: 'Big Shoulders Display', 'Arial Narrow', 'Helvetica Neue', Arial, sans-serif; text-transform: uppercase; letter-spacing: 0.01em; line-height: 1.05; margin: 0 0 8px 0; color: #13110E; font-size: 22px;">Hola, ${escapeHtml(clubName)}</h2>
            <p style="color: #55504A; margin: 0 0 28px 0; line-height: 1.7; font-size: 15px;">Aquí tienes el estado actual de tu reclutamiento. No pierdas esta semana:</p>

            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border: 2px solid #13110E; margin-bottom: 28px;">
              <tr>
                <td style="border-bottom: 2px solid #13110E; padding: 14px 20px; width: 84px; font-family: 'Big Shoulders Display', 'Arial Narrow', 'Helvetica Neue', Arial, sans-serif; font-size: 46px; font-weight: 800; line-height: 1; color: #13110E;">${newLeads}</td>
                <td style="border-bottom: 2px solid #13110E; padding: 14px 20px 14px 0; font-family: 'Big Shoulders Display', 'Arial Narrow', 'Helvetica Neue', Arial, sans-serif; font-size: 16px; font-weight: 700; letter-spacing: 0.06em; text-transform: uppercase; color: #13110E;">Leads nuevos</td>
              </tr>
              <tr>
                <td style="border-bottom: 2px solid #13110E; padding: 14px 20px; width: 84px; font-family: 'Big Shoulders Display', 'Arial Narrow', 'Helvetica Neue', Arial, sans-serif; font-size: 46px; font-weight: 800; line-height: 1; color: #13110E;">${pendingInvitations}</td>
                <td style="border-bottom: 2px solid #13110E; padding: 14px 20px 14px 0; font-family: 'Big Shoulders Display', 'Arial Narrow', 'Helvetica Neue', Arial, sans-serif; font-size: 16px; font-weight: 700; letter-spacing: 0.06em; text-transform: uppercase; color: #13110E;">Invitaciones pendientes</td>
              </tr>
              <tr>
                <td style="padding: 14px 20px; width: 84px; font-family: 'Big Shoulders Display', 'Arial Narrow', 'Helvetica Neue', Arial, sans-serif; font-size: 46px; font-weight: 800; line-height: 1; color: #13110E;">${pendingShortlist}</td>
                <td style="padding: 14px 20px 14px 0; font-family: 'Big Shoulders Display', 'Arial Narrow', 'Helvetica Neue', Arial, sans-serif; font-size: 16px; font-weight: 700; letter-spacing: 0.06em; text-transform: uppercase; color: #13110E;">Shortlist por trabajar</td>
              </tr>
            </table>

            <div style="text-align: center;">
              <a href="${dashboardUrl}" style="background: #C62B17; color: #F4F1E8; text-decoration: none; padding: 16px 36px; font-weight: bold; display: inline-block; font-size: 16px;">
                Abrir inbox de reclutamiento
              </a>
            </div>
          </div>
          ${emailFooter(APP_URL, unsubscribe?.pageUrl)}
        </div>
      `
    })

    if (error) {
      throw error
    }

    return data
  } catch (error) {
    logger.error({ err: error }, 'Error sending weekly recruiting summary')
    throw new Error('Failed to send weekly recruiting summary email')
  }
}

export async function sendClubRecruitingNudgeEmail(params: {
  clubEmail: string
  clubName: string
  staleLeads: number
  staleShortlist: number
  dashboardUrl: string
  unsubscribe?: UnsubscribeLinks | null
}) {
  const { clubEmail, clubName, staleLeads, staleShortlist, dashboardUrl, unsubscribe } = params

  if (!clubEmail) return null

  try {
    const safeClubName = escapeHtml(clubName)
    const { data, error } = await getResendClient().emails.send({
      from: 'WorkHoops <hola@workhoops.com>',
      headers: unsubscribeHeaders(unsubscribe),
      to: [clubEmail],
      subject: `${safeClubName}, tienes talento pendiente por revisar`,
      html: `
        <div style="font-family: system-ui, -apple-system, Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          ${emailHeader()}
          <div style="padding: 48px 36px; background: #F4F1E8;">
            <h2 style="font-family: 'Big Shoulders Display', 'Arial Narrow', 'Helvetica Neue', Arial, sans-serif; text-transform: uppercase; letter-spacing: 0.01em; line-height: 1.05; margin: 0 0 12px 0; color: #13110E; font-size: 22px;">Hola, ${safeClubName}</h2>
            <p style="color: #55504A; margin: 0 0 24px 0; line-height: 1.7; font-size: 15px;">
              Hay actividad pendiente que puede convertirse en fichajes si actúas hoy.
            </p>
            <div style="border: 1px solid #E8E3D5; padding: 20px; margin-bottom: 12px;">
              <p style="margin: 0; color: #13110E; font-size: 15px;"><strong>Leads sin revisar:</strong> <span style="color: #C62B17; font-size: 18px; font-weight: bold;">${staleLeads}</span></p>
            </div>
            <div style="border: 1px solid #E8E3D5; padding: 20px; margin-bottom: 32px;">
              <p style="margin: 0; color: #13110E; font-size: 15px;"><strong>Talento guardado sin seguimiento:</strong> <span style="color: #C62B17; font-size: 18px; font-weight: bold;">${staleShortlist}</span></p>
            </div>
            <div style="text-align: center;">
              <a href="${dashboardUrl}" style="background: #C62B17; color: #F4F1E8; text-decoration: none; padding: 16px 36px; font-weight: bold; display: inline-block; font-size: 16px;">
                Abrir dashboard de club
              </a>
            </div>
          </div>
          ${emailFooter(APP_URL, unsubscribe?.pageUrl)}
        </div>
      `
    })

    if (error) {
      throw error
    }

    return data
  } catch (error) {
    logger.error({ err: error }, 'Error sending club recruiting nudge')
    throw new Error('Failed to send club recruiting nudge email')
  }
}

export async function sendIncompleteClubProfileEmail(
  userName: string,
  userEmail: string,
  unsubscribe?: UnsubscribeLinks | null
) {
  try {
    const safeName = escapeHtml(userName)
    const { data, error } = await getResendClient().emails.send({
      from: 'WorkHoops <hola@workhoops.com>',
      headers: unsubscribeHeaders(unsubscribe),
      to: [userEmail],
      subject: 'Completa tu perfil en WorkHoops',
      html: `
        <div style="font-family: system-ui, -apple-system, Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          ${emailHeader()}

          <div style="background: #C62B17; padding: 28px 36px; text-align: center;">
            <h2 style="font-family: 'Big Shoulders Display', 'Arial Narrow', 'Helvetica Neue', Arial, sans-serif; text-transform: uppercase; letter-spacing: 0.01em; line-height: 1.05; color: #F4F1E8; margin: 0; font-size: 24px; font-weight: 700;">¡Ya casi estás, ${safeName}!</h2>
          </div>

          <div style="padding: 48px 36px; background: #F4F1E8;">
            <p style="color: #55504A; margin: 0 0 24px 0; line-height: 1.7; font-size: 15px;">
              Te registraste en WorkHoops pero falta un último paso para que tu club sea visible para jugadores y entrenadores de toda España.
            </p>

            <div style="text-align: center; margin: 36px 0;">
              <a href="${APP_URL}/profile/complete"
                 style="background: #C62B17; color: #F4F1E8; padding: 18px 40px; text-decoration: none; font-weight: 700; display: inline-block; font-size: 16px;">
                Completar mi perfil →
              </a>
            </div>

            <p style="color: #55504A; font-size: 13px; margin: 0; text-align: center; line-height: 1.7;">
              Solo tarda 2 minutos. Una vez completado tu club aparecerá en la plataforma.
            </p>
          </div>

          ${emailFooter(APP_URL, unsubscribe?.pageUrl)}
        </div>
      `,
    })

    if (error) {
      logger.error({ err: error }, '[RESEND] Error sending incomplete club profile email')
      throw new Error('Failed to send incomplete club profile email: ' + JSON.stringify(error))
    }

    logger.info({ id: data?.id }, '[RESEND] Incomplete club profile email sent successfully')
    return data
  } catch (error) {
    logger.error({ err: error }, '[RESEND] Exception in sendIncompleteClubProfileEmail')
    throw error
  }
}

export async function sendTalentInvitationReminderEmail(params: {
  talentEmail: string
  talentName: string
  pendingInvitations: number
  dashboardUrl: string
  unsubscribe?: UnsubscribeLinks | null
}) {
  const { talentEmail, talentName, pendingInvitations, dashboardUrl, unsubscribe } = params

  if (!talentEmail) return null

  try {
    const safeTalentName = escapeHtml(talentName)
    const { data, error } = await getResendClient().emails.send({
      from: 'WorkHoops <hola@workhoops.com>',
      headers: unsubscribeHeaders(unsubscribe),
      to: [talentEmail],
      subject: `Tienes ${pendingInvitations} ${pendingInvitations > 1 ? 'invitaciones' : 'invitación'} de clubes esperando`,
      html: `
        <div style="font-family: system-ui, -apple-system, Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          ${emailHeader()}
          <div style="padding: 48px 36px; background: #F4F1E8;">
            <h2 style="font-family: 'Big Shoulders Display', 'Arial Narrow', 'Helvetica Neue', Arial, sans-serif; text-transform: uppercase; letter-spacing: 0.01em; line-height: 1.05; margin: 0 0 12px 0; color: #13110E; font-size: 22px;">Hola, ${safeTalentName}</h2>
            <p style="color: #55504A; margin: 0 0 28px 0; line-height: 1.7; font-size: 15px;">
              Tienes <strong style="color: #C62B17; font-size: 18px;">${pendingInvitations}</strong> ${pendingInvitations > 1 ? 'invitaciones' : 'invitación'} de clubs pendiente${pendingInvitations > 1 ? 's' : ''} de revisar. No las dejes pasar.
            </p>
            <div style="text-align: center; margin-top: 16px;">
              <a href="${dashboardUrl}" style="background: #C62B17; color: #F4F1E8; text-decoration: none; padding: 16px 36px; font-weight: bold; display: inline-block; font-size: 16px;">
                Revisar mis invitaciones
              </a>
            </div>
          </div>
          ${emailFooter(APP_URL, unsubscribe?.pageUrl)}
        </div>
      `
    })

    if (error) {
      throw error
    }

    return data
  } catch (error) {
    logger.error({ err: error }, 'Error sending talent invitation reminder')
    throw new Error('Failed to send talent invitation reminder email')
  }
}

// ========== CLUB NO-OFFER REMINDER (24h after registration) ==========
export async function sendClubNoOfferReminderEmail(params: {
  clubEmail: string
  clubName: string
  publishUrl: string
  unsubscribe?: UnsubscribeLinks | null
}) {
  const { clubEmail, clubName, publishUrl, unsubscribe } = params

  if (!clubEmail) return null

  try {
    const safeClubName = escapeHtml(clubName)
    const { data, error } = await getResendClient().emails.send({
      from: 'WorkHoops <hola@workhoops.com>',
      headers: unsubscribeHeaders(unsubscribe),
      to: [clubEmail],
      subject: '¿Tu club ya tiene jugadores mirando? Publica tu primera oferta gratis',
      html: `
        <div style="font-family: system-ui, -apple-system, Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          ${emailHeader()}
          <div style="padding: 48px 36px; background: #F4F1E8;">
            <h2 style="font-family: 'Big Shoulders Display', 'Arial Narrow', 'Helvetica Neue', Arial, sans-serif; text-transform: uppercase; letter-spacing: 0.01em; line-height: 1.05; margin: 0 0 12px 0; color: #13110E; font-size: 22px;">Hola, ${safeClubName}</h2>
            <p style="color: #55504A; margin: 0 0 20px 0; line-height: 1.7; font-size: 15px;">
              Tu club ya está en WorkHoops, ¡genial! Pero hay un paso que falta:
              <strong style="color: #13110E;">publicar una oferta</strong>.
            </p>
            <div style="background: #E8E3D5; border: 2px solid #13110E; padding: 16px 20px; margin: 0 0 28px 0; 8px 8px 0;">
              <p style="margin: 0; color: #A32413; font-size: 14px; line-height: 1.6;">
                Sin una oferta activa, los jugadores no pueden encontrarte ni aplicar a tu club.
                La descripción del club es tu carta de presentación — la oferta es lo que activa las candidaturas.
              </p>
            </div>
            <p style="color: #55504A; margin: 0 0 12px 0; line-height: 1.7; font-size: 15px;">
              Publicar tu primera oferta es <strong>gratis</strong> y tarda menos de 3 minutos:
            </p>
            <ol style="color: #55504A; margin: 0 0 28px 0; padding-left: 20px; line-height: 2; font-size: 15px;">
              <li>Entra a WorkHoops y ve a <em>Publicar oferta</em></li>
              <li>Elige el tipo (empleo, prueba, beca...)</li>
              <li>Describe la posición y la categoría</li>
              <li>¡Listo! Los jugadores ya pueden encontrarte</li>
            </ol>
            <div style="text-align: center; margin-top: 16px;">
              <a href="${publishUrl}" style="background: #C62B17; color: #F4F1E8; text-decoration: none; padding: 16px 40px; font-weight: bold; display: inline-block; font-size: 16px;">
                Publicar mi primera oferta →
              </a>
            </div>
            <p style="color: #55504A; margin: 28px 0 0 0; font-size: 13px; text-align: center;">
              Cualquier duda, responde a este email y te ayudamos.
            </p>
          </div>
          ${emailFooter(APP_URL, unsubscribe?.pageUrl)}
        </div>
      `
    })

    if (error) {
      throw error
    }

    return data
  } catch (error) {
    logger.error({ err: error }, 'Error sending club no-offer reminder email')
    throw new Error('Failed to send club no-offer reminder email')
  }
}
