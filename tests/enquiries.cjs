const assert = require('node:assert/strict')
const base = process.env.SFA_URL || 'http://127.0.0.1:3187'
const correct = {
  firstName: "D'Angelo",
  email: 'test+web@example.invalid',
  phone: '050 123 4567',
  phoneRegion: 'AE',
  country: 'AE',
}
async function check(payload, expected, field) {
  const res = await fetch(base + '/api/enquiries', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
  const json = await res.json()
  assert.equal(res.status, expected, JSON.stringify(json))
  if (expected === 200) assert.deepEqual(json, { valid: true, preview: true })
  if (field) assert(json.errors[field], field)
}
;(async () => {
  await check(correct, 200)
  await check({ ...correct, firstName: 'ليلى', phone: '+94 77 123 4567', phoneRegion: 'LK' }, 200)
  await check(
    { ...correct, additional: 'Line one\nLine two', country: 'LK', phone: '+971501234567' },
    200,
  )
  for (const name of ['firstName', 'email', 'country', 'phone']) {
    const payload = { ...correct }
    delete payload[name]
    await check(payload, 422, name)
  }
  for (const [key, value] of Object.entries({
    firstName: '  ',
    email: 'a@a',
    country: 'XX',
    phone: '123456',
    company: [],
    designation: 43,
    additional: 'x'.repeat(2001),
  })) {
    await check({ ...correct, [key]: value }, 422, key)
  }
  await check({ ...correct, phoneRegion: 'XX' }, 422, 'phone')
  await check({ ...correct, phone: '+94771234567' }, 422, 'phone')
  await check({ ...correct, attachment: 'file' }, 400)
  await check({ ...correct, company: 'a'.repeat(16500) }, 413)
  await check(null, 400)
  const res = await fetch(base + '/api/enquiries', { method: 'POST', body: new FormData() })
  assert.equal(res.status, 415)
  console.log(
    'Local validation passed for required fields, international phone formats, malformed fields, upload rejection and size limits.',
  )
})()
