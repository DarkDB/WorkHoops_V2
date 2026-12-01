// Renderiza los correos de WorkHoops a HTML sin enviar nada: intercepta la
// llamada a Resend y guarda lo que se enviaria. Sirve para revisar el aspecto
// de los correos tras cualquier cambio en lib/email.ts o lib/email-brand.ts.
//
//   npm run emails:render        ->  .email-preview-out/*.html
//
// Renderiza los correos tal y como se enviarian a Resend, sin enviar nada:
// se intercepta fetch y se guarda el HTML.
import fs from 'node:fs'
import path from 'node:path'

const OUT = process.env.OUT_DIR || '.email-preview-out'
fs.mkdirSync(OUT, { recursive: true })
const capturas: { asunto: string; html: string }[] = []

;(globalThis as any).fetch = async (_url: string, init: any) => {
  const body = JSON.parse(init.body)
  capturas.push({ asunto: body.subject, html: body.html })
  return new Response(JSON.stringify({ id: 'fake' }), { status: 200, headers: { 'content-type': 'application/json' } })
}

process.env.RESEND_API_KEY = 're_fake_key_para_renderizar'
process.env.APP_URL = 'https://www.workhoops.com'

async function main() {
  const email = await import('@/lib/email')
  const casos: [string, () => Promise<any>][] = [
    ['01-otp', () => email.sendOtpEmail('a@b.es', 'Marta', '482915')],
    ['02-enlace-acceso', () => email.sendMagicLinkEmail('a@b.es', 'https://www.workhoops.com/api/auth/callback/x')],
    ['03-candidatura-recibida', () => email.sendApplicationNotificationEmail('club@b.es', 'Pau Ferrer', 'Base para Tercera FEB', 'app1')],
    ['04-candidatura-vista', () => email.sendApplicationStateChangeEmail('a@b.es', 'Pau Ferrer', 'Base para Tercera FEB', 'vista')],
    ['05-candidatura-aceptada', () => email.sendApplicationStateChangeEmail('a@b.es', 'Pau Ferrer', 'Base para Tercera FEB', 'aceptada')],
    ['06-candidatura-rechazada', () => email.sendApplicationStateChangeEmail('a@b.es', 'Pau Ferrer', 'Base para Tercera FEB', 'rechazada')],
    ['07-pago', () => email.sendPaymentConfirmationEmail('club@b.es', 'CB Sabadell', 'Base para Tercera FEB', 'Destacado')],
    ['08-contacto-talento', () => email.sendTalentContactEmail('a@b.es', 'Pau Ferrer', 'Laura Sanz', 'laura@club.es', 'Hola Pau, nos gustaría hablar contigo sobre la plaza de base.', 'https://www.workhoops.com/jugador/pau')],
    ['09-interes-en-perfil', () => email.sendInterestNotificationEmail('a@b.es', 'Pau Ferrer', 'CB Sabadell', 'https://www.workhoops.com/jugador/pau')],
    ['10-bienvenida-jugador', () => email.sendWelcomeEmail('Pau Ferrer', 'a@b.es', 'jugador')],
    ['11-bienvenida-entrenador', () => email.sendWelcomeEmail('Laura Sanz', 'a@b.es', 'entrenador')],
    ['12-bienvenida-club', () => email.sendWelcomeEmail('CB Sabadell', 'a@b.es', 'club')],
    ['13-bienvenida-agencia', () => email.sendWelcomeEmail('Agencia Norte', 'a@b.es', 'agencia')],
    ['14-perfil-completo', () => email.sendProfileCompletedEmail('Pau Ferrer', 'a@b.es', 'jugador', 'https://www.workhoops.com/jugador/pau')],
    ['15-admin', () => email.sendAdminWelcomeEmail('Eduardo', 'a@b.es')],
    ['16-invitacion', () => email.sendTalentInvitationEmail('a@b.es', 'Pau Ferrer', 'CB Sabadell', 'INVITE_TO_TRYOUT', 'Te esperamos el jueves a las 20:00.', 'https://www.workhoops.com/dashboard')],
    ['17-lead-club', () => email.sendClubLeadReceivedEmail({ clubEmail: 'club@b.es', clubName: 'CB Sabadell', playerName: 'Pau Ferrer', playerEmail: 'pau@b.es', playerPhone: '600 000 000', message: 'Me gustaría hacer una prueba con vosotros.', leadsUrl: 'https://www.workhoops.com/dashboard/leads' })],
    ['18-resumen-semanal', () => email.sendClubWeeklyRecruitingSummaryEmail({ clubEmail: 'club@b.es', clubName: 'CB Sabadell', newLeads: 3, pendingInvitations: 2, pendingShortlist: 4, dashboardUrl: 'https://www.workhoops.com/dashboard' })],
    ['19-recordatorio-club', () => email.sendClubRecruitingNudgeEmail({ clubEmail: 'club@b.es', clubName: 'CB Sabadell', staleLeads: 2, staleShortlist: 3, dashboardUrl: 'https://www.workhoops.com/dashboard' })],
    ['20-perfil-club-incompleto', () => email.sendIncompleteClubProfileEmail('CB Sabadell', 'a@b.es')],
    ['21-recordatorio-talento', () => email.sendTalentInvitationReminderEmail({ talentEmail: 'a@b.es', talentName: 'Pau Ferrer', pendingInvitations: 2, dashboardUrl: 'https://www.workhoops.com/dashboard' })],
    ['22-club-sin-oferta', () => email.sendClubNoOfferReminderEmail({ clubEmail: 'club@b.es', clubName: 'CB Sabadell', publishUrl: 'https://www.workhoops.com/publicar' })],
  ]

  const indice: string[] = []
  for (const [nombre, fn] of casos) {
    const antes = capturas.length
    try { await fn() } catch (e) { console.error('FALLO', nombre, (e as Error).message) }
    const c = capturas[antes]
    if (!c) { console.error('SIN CAPTURA', nombre); continue }
    fs.writeFileSync(path.join(OUT, nombre + '.html'),
      `<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${nombre}</title></head><body style="margin:0;background:#ffffff;padding:24px 0;">${c.html}</body></html>`)
    indice.push(`${nombre} | ${c.asunto}`)
  }
  fs.writeFileSync(path.join(OUT, 'asuntos.txt'), indice.join('\n'))
  console.log(indice.join('\n'))
}
main()
