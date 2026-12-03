import test from 'node:test'
import assert from 'node:assert/strict'
import { sanitizeRef, refFromName, buildRefLink, summarizeRefs } from '../lib/referral'
import { computeDeadline, pickUniqueSlug, slugify, composeDescription, quickOfferSchema } from '../lib/quick-offer'

test('sanitizeRef acepta etiquetas simples y rechaza el resto', () => {
  assert.equal(sanitizeRef('CB-Sabadell'), 'cb-sabadell')
  assert.equal(sanitizeRef('  club_1 '), 'club_1')
  assert.equal(sanitizeRef('a'), null)
  assert.equal(sanitizeRef('con espacios'), null)
  assert.equal(sanitizeRef('<script>'), null)
  assert.equal(sanitizeRef('x'.repeat(41)), null)
  assert.equal(sanitizeRef(undefined), null)
  assert.equal(sanitizeRef(42), null)
})

test('refFromName quita tildes y simbolos', () => {
  assert.equal(refFromName('C.B. Sant Cugat "B"'), 'c-b-sant-cugat-b')
  assert.equal(refFromName('Básquet Matadepera'), 'basquet-matadepera')
  assert.ok(sanitizeRef(refFromName('Club de Baloncesto Ñandú de la Sierra Norte de Madrid Femenino')))
})

test('buildRefLink usa la direccion canonica y el destino elegido', () => {
  assert.equal(buildRefLink('cb-sabadell'), 'https://www.workhoops.com/publicar?ref=cb-sabadell')
  assert.equal(buildRefLink('cb-sabadell', 'registro-club'), 'https://www.workhoops.com/auth/register?role=club&ref=cb-sabadell')
  assert.equal(buildRefLink('no valido!'), null)
})

test('summarizeRefs agrupa por etiqueta e ignora filas rotas', () => {
  const rows = [
    { eventName: 'ref_landing', metadata: JSON.stringify({ ref: 'aa', path: '/publicar' }) },
    { eventName: 'ref_landing', metadata: JSON.stringify({ ref: 'aa' }) },
    { eventName: 'opportunity_published', metadata: JSON.stringify({ ref: 'aa', opportunityId: 'x' }) },
    { eventName: 'ref_landing', metadata: JSON.stringify({ ref: 'bb' }) },
    { eventName: 'ref_landing', metadata: 'no es json' },
    { eventName: 'ref_landing', metadata: null },
    { eventName: 'application_sent', metadata: JSON.stringify({ opportunityId: 'y' }) }
  ]
  const summary = summarizeRefs(rows)
  assert.deepEqual(summary, [
    { ref: 'aa', counts: { ref_landing: 2, opportunity_published: 1 } },
    { ref: 'bb', counts: { ref_landing: 1 } }
  ])
})

test('computeDeadline suma los dias y cierra al final del dia', () => {
  const deadline = computeDeadline(new Date('2026-12-03T10:00:00Z'), 30)
  assert.equal(deadline.toISOString(), '2027-01-02T21:59:00.000Z')
})

test('pickUniqueSlug evita colisiones', async () => {
  const taken = new Set(['busco-base-sabadell', 'busco-base-sabadell-2'])
  const slug = await pickUniqueSlug('Busco Base Sabadell', async (s) => taken.has(s))
  assert.equal(slug, 'busco-base-sabadell-3')
  assert.equal(slugify('¡Pruebas! Ñ'), 'pruebas-n')
})

test('composeDescription declara la fuente sin hacerse pasar por el club', () => {
  const text = composeDescription({ description: 'Buscamos base para el senior.', clubName: 'CB Sabadell', sourceUrl: 'https://instagram.com/p/x' })
  assert.match(text, /Fuente: anuncio publicado por CB Sabadell en sus redes \(https:\/\/instagram\.com\/p\/x\)\./)
})

test('quickOfferSchema aplica 30 dias y prueba/amateur por defecto', () => {
  const parsed = quickOfferSchema.parse({
    title: 'Buscan base senior',
    clubName: 'CB Sabadell',
    description: 'Buscamos base para el equipo senior masculino.',
    city: 'Sabadell'
  })
  assert.equal(parsed.validDays, 30)
  assert.equal(parsed.type, 'prueba')
  assert.equal(parsed.level, 'amateur')
  assert.equal(quickOfferSchema.safeParse({ ...parsed, validDays: 400 }).success, false)
  assert.equal(quickOfferSchema.safeParse({ ...parsed, sourceUrl: 'no-es-url' }).success, false)
})
