import assert from 'node:assert/strict'
import { test } from 'node:test'
import { createUnsubscribeToken, isUnsubscribableCategory, verifyUnsubscribeToken } from '../lib/email-unsubscribe'

process.env.NEXTAUTH_SECRET = 'secreto-de-prueba'

test('un enlace firmado se verifica y devuelve a quien pertenece', () => {
  const token = createUnsubscribeToken('user_123', 'talent_nudges')
  assert.ok(token)
  assert.deepEqual(verifyUnsubscribeToken(token), { userId: 'user_123', category: 'talent_nudges' })
})

test('un enlace manipulado no vale', () => {
  const token = createUnsubscribeToken('user_123', 'club_nudges') as string
  const [payload, signature] = token.split('.')
  const otherPayload = Buffer.from('otro_usuario|club_nudges').toString('base64url')

  assert.equal(verifyUnsubscribeToken(`${otherPayload}.${signature}`), null)
  assert.equal(verifyUnsubscribeToken(`${payload}.${signature}x`), null)
  assert.equal(verifyUnsubscribeToken(`${payload}.`), null)
  assert.equal(verifyUnsubscribeToken('basura'), null)
  assert.equal(verifyUnsubscribeToken(undefined), null)
})

test('un enlace firmado con otra clave no vale', () => {
  const token = createUnsubscribeToken('user_123', 'club_digest') as string
  process.env.NEXTAUTH_SECRET = 'otra-clave'
  assert.equal(verifyUnsubscribeToken(token), null)
  process.env.NEXTAUTH_SECRET = 'secreto-de-prueba'
})

test('sin clave no se generan enlaces', () => {
  delete process.env.NEXTAUTH_SECRET
  assert.equal(createUnsubscribeToken('user_123', 'club_digest'), null)
  process.env.NEXTAUTH_SECRET = 'secreto-de-prueba'
})

test('solo se pueden dejar las categorias de recordatorios, no las de cuenta', () => {
  assert.equal(isUnsubscribableCategory('talent_nudges'), true)
  assert.equal(isUnsubscribableCategory('toString'), false)
  assert.equal(isUnsubscribableCategory('payments'), false)
})
