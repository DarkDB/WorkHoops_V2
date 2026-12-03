// Datos estructurados (JSON-LD) de la web.
//
// Solo se marca lo que cualquier visitante, y por tanto Google, ve en la pagina.
// Las ofertas NO llevan JobPosting: sin sesion se oculta el club y el texto
// completo, y Google exige que el marcado coincida con lo visible.

import { SITE_URL } from '@/lib/site-url'

export const SITE_NAME = 'WorkHoops'
export const SITE_DESCRIPTION =
  'Ofertas, pruebas, torneos y fichas de jugadores y entrenadores del baloncesto amateur en España.'

export function organizationJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': `${SITE_URL}/#organization`,
    name: SITE_NAME,
    url: SITE_URL,
    logo: `${SITE_URL}/brand/simbolo-1024.png`,
    description: SITE_DESCRIPTION
  }
}

export function websiteJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${SITE_URL}/#website`,
    name: SITE_NAME,
    url: SITE_URL,
    description: SITE_DESCRIPTION,
    inLanguage: 'es-ES',
    publisher: { '@id': `${SITE_URL}/#organization` }
  }
}

// Dentro de <script> hay que impedir que un texto cierre la etiqueta.
export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')
    .replace(new RegExp(String.fromCharCode(0x2028), 'g'), '\\u2028')
    .replace(new RegExp(String.fromCharCode(0x2029), 'g'), '\\u2029')
}
