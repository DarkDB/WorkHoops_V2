import assert from 'node:assert/strict'
import { test } from 'node:test'
import { decideReminder, hasRecentActivity, latestDate, type ReminderHistoryEntry } from '../lib/email-reminders'

const HOUR = 60 * 60 * 1000
const now = new Date('2026-12-03T10:00:00Z')
const ago = (hours: number) => new Date(now.getTime() - hours * HOUR)
const sent = (hours: number): ReminderHistoryEntry => ({ status: 'sent', createdAt: ago(hours) })
const failed = (hours: number): ReminderHistoryEntry => ({ status: 'failed', createdAt: ago(hours) })

test('el primer recordatorio del ciclo sale sin esperar', () => {
  assert.equal(decideReminder({ now, history: [] }).allowed, true)
})

test('no se repite antes de los 3 dias', () => {
  const decision = decideReminder({ now, history: [sent(24)] })
  assert.deepEqual(decision, { allowed: false, reason: 'too-soon' })
})

test('el segundo sale a los 3 dias y el tercero a los 7 dias del anterior', () => {
  assert.equal(decideReminder({ now, history: [sent(73)] }).allowed, true)
  assert.equal(decideReminder({ now, history: [sent(200), sent(100)] }).allowed, false)
  assert.equal(decideReminder({ now, history: [sent(300), sent(169)] }).allowed, true)
})

test('tras tres correos el ciclo se cierra, por mucho que pase el tiempo', () => {
  const decision = decideReminder({ now, history: [sent(2000), sent(1500), sent(1000)] })
  assert.deepEqual(decision, { allowed: false, reason: 'cap-reached' })
})

test('el caso real: 145 envios diarios a una misma persona se cortan', () => {
  const history = Array.from({ length: 145 }, (_, i) => sent(i * 24 + 5))
  assert.equal(decideReminder({ now, history }).allowed, false)
})

test('un fallo permanente se abandona tras tres intentos', () => {
  const decision = decideReminder({ now, history: [failed(72), failed(48), failed(24)] })
  assert.deepEqual(decision, { allowed: false, reason: 'too-many-failures' })
  assert.equal(decideReminder({ now, history: [failed(24)] }).allowed, true)
})

test('los huecos se pueden cambiar', () => {
  assert.equal(decideReminder({ now, history: [sent(30)], gapsHours: [24] }).allowed, true)
  assert.equal(decideReminder({ now, history: [sent(30), sent(60)], gapsHours: [24] }).allowed, false)
})

test('el resumen semanal solo sale si hubo actividad en los ultimos 7 dias', () => {
  assert.equal(hasRecentActivity({ now, lastActivity: [ago(24 * 3), null] }), true)
  assert.equal(hasRecentActivity({ now, lastActivity: [ago(24 * 20), ago(24 * 30)] }), false)
  assert.equal(hasRecentActivity({ now, lastActivity: [null, undefined] }), false)
})

test('latestDate ignora los vacios y devuelve la mas reciente', () => {
  assert.equal(latestDate([null, ago(5), ago(1), undefined])?.getTime(), ago(1).getTime())
  assert.equal(latestDate([null]), null)
})
