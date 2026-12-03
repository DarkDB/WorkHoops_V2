// Marca para correo electronico: el cartel del pabellon, en HTML que sobrevive
// a Gmail y Outlook. Solo estilos en linea, tablas donde hace falta y nada de
// SVG ni de fuentes que el cliente pueda no tener (con respaldo condensado).

// Las imagenes del correo viven siempre en el dominio de produccion, aunque
// APP_URL apunte a otro sitio: un correo con la marca rota es peor que ninguno.
export const BRAND_ASSET_URL = 'https://www.workhoops.com'

export const EMAIL_COLORS = {
  paper: '#F4F1E8',
  paperDeep: '#E8E3D5',
  ink: '#13110E',
  inkSoft: '#55504A',
  red: '#C62B17',
  redDeep: '#A32413',
  blue: '#17325E',
  // Papel al 75 % y al 80 % sobre tinta, ya mezclado: Outlook ignora opacity
  paperOnInkSoft: '#BDBAB3',
  paperOnInkMuted: '#C8C5BD',
} as const

export const EMAIL_DISPLAY_FONT =
  "'Big Shoulders Display', 'Arial Narrow', 'Helvetica Neue', Arial, sans-serif"

// Apple Mail e iOS cargan la tipografia de marca; Gmail y Outlook caen al
// respaldo condensado. Por eso el diseno no depende del ancho exacto de la cara.
const FONT_FACE = `
  <style>
    @font-face {
      font-family: 'Big Shoulders Display';
      font-weight: 100 900;
      src: url('${BRAND_ASSET_URL}/fonts/big-shoulders-display-latin.woff2') format('woff2');
    }
  </style>`

export function emailHeader(tagline = 'Baloncesto español. Quién está libre.') {
  return `${FONT_FACE}
  <div style="background: ${EMAIL_COLORS.ink}; padding: 28px 28px 24px; border-bottom: 4px solid ${EMAIL_COLORS.red};">
    <table role="presentation" cellpadding="0" cellspacing="0" border="0">
      <tr>
        <td style="vertical-align: middle; padding-right: 12px;">
          <img src="${BRAND_ASSET_URL}/brand/simbolo-email.png" width="40" height="40" alt="" style="display: block; border: 0;" />
        </td>
        <td style="vertical-align: middle;">
          <span style="font-family: ${EMAIL_DISPLAY_FONT}; color: ${EMAIL_COLORS.paper}; font-size: 28px; font-weight: 800; letter-spacing: 0.02em; text-transform: uppercase; line-height: 1;">WorkHoops</span>
        </td>
      </tr>
    </table>
    <p style="font-family: ${EMAIL_DISPLAY_FONT}; color: ${EMAIL_COLORS.paperOnInkSoft}; margin: 14px 0 0; font-size: 13px; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase;">${tagline}</p>
  </div>`
}

export function emailFooter(appUrl: string, unsubscribeUrl?: string) {
  return `
  <div style="background: ${EMAIL_COLORS.ink}; padding: 24px 28px; border-top: 4px solid ${EMAIL_COLORS.red};">
    <p style="font-family: ${EMAIL_DISPLAY_FONT}; color: ${EMAIL_COLORS.paper}; margin: 0 0 8px; font-size: 18px; font-weight: 800; letter-spacing: 0.04em; text-transform: uppercase;">WorkHoops</p>
    <p style="color: ${EMAIL_COLORS.paperOnInkMuted}; font-size: 13px; line-height: 1.6; margin: 0 0 12px;">
      El tablón del baloncesto español no profesional.<br />
      <a href="${BRAND_ASSET_URL}" style="color: ${EMAIL_COLORS.paper}; text-decoration: underline;">workhoops.com</a> · Matadepera, Barcelona
    </p>
    <p style="color: ${EMAIL_COLORS.paperOnInkMuted}; font-size: 12px; line-height: 1.6; margin: 0;">
      Recibes este correo porque tienes una cuenta en WorkHoops.
      <a href="${appUrl}/dashboard/notifications" style="color: ${EMAIL_COLORS.paper}; text-decoration: underline;">Gestionar los avisos por email</a>${
        unsubscribeUrl
          ? ` · <a href="${unsubscribeUrl}" style="color: ${EMAIL_COLORS.paper}; text-decoration: underline;">Dejar de recibir este tipo de aviso</a>`
          : ''
      }
    </p>
  </div>`
}
