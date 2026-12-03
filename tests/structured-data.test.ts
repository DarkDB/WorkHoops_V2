import test from 'node:test'
import assert from 'node:assert/strict'
import { organizationJsonLd, serializeJsonLd, websiteJsonLd } from '../lib/structured-data'
import { SITE_URL } from '../lib/site-url'

test('Organization y WebSite apuntan a la web canonica y se enlazan por id', () => {
  const org = organizationJsonLd()
  const site = websiteJsonLd()
  assert.equal(org['@type'], 'Organization')
  assert.equal(org.url, SITE_URL)
  assert.ok(org.logo.startsWith(`${SITE_URL}/`))
  assert.equal(site['@type'], 'WebSite')
  assert.equal(site.publisher['@id'], org['@id'])
})

test('serializeJsonLd no deja cerrar la etiqueta script', () => {
  const out = serializeJsonLd({ name: '</script><script>alert(1)</script> & co' })
  assert.ok(!out.includes('<'))
  assert.ok(!out.includes('>'))
  assert.equal(JSON.parse(out).name, '</script><script>alert(1)</script> & co')
})
