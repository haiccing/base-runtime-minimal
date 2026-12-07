// The request record's shape, as pinned: its fields, in order, its form from
// its command, nothing else of a request.
import test from 'brittle'
import { requestRecord, DONE, REQUEST_TYPE } from '../index.js'

const LINE = 'Placed haiccing/base-runtime-minimal, 1 bundle, 56 addons.'

test('the record as pinned: a command done, its form from its command, its processing, what it returned', (t) => {
  const r = requestRecord({
    command: 'unpack/place',
    offset: 1796558400123,
    status: 'done',
    message: LINE,
    log: [{ time: '2026-12-06T12:00:00.110Z', level: 'info', event: 'unpack.place', line: LINE }],
    ms: 13,
    timestamp: '2026-12-06T12:00:00.123Z'
  })
  t.alike(r, {
    topic: '/runtime/done',
    key: null,
    offset: 1796558400123,
    timestamp: '2026-12-06T12:00:00.123Z',
    headers: { valueType: 'haiccing/base-request-read-only/request' },
    value: {
      command: 'unpack/place',
      form: { protocol: 'unpack', action: 'place', uri: ['main', '.'], args: [], flags: {} },
      processing: {
        log: [{ time: '2026-12-06T12:00:00.110Z', level: 'info', event: 'unpack.place', line: LINE }],
        metrics: { ms: 13 }
      },
      returned: { status: 'done', message: LINE }
    }
  }, 'the pinned record')
  t.alike(Object.keys(r), ['topic', 'key', 'offset', 'timestamp', 'headers', 'value'], 'the record\'s fields, in order')
  t.alike(Object.keys(r.value), ['command', 'form', 'processing', 'returned'], 'the request\'s fields: none of a request\'s others (from, to, reply, number, parent, sent)')
  t.is(JSON.stringify(r), JSON.stringify(JSON.parse(JSON.stringify(r))), 'plain JSON')
})

test('the defaults: the runtime plane\'s done, now, no log, 0 ms; a failure', (t) => {
  const before = Date.now()
  const r = requestRecord({ command: 'runtime/start', offset: 1, status: 'failed', message: 'Failed: no runtime/done branch.' })
  t.is(r.topic, DONE, 'its topic: /runtime/done')
  t.is(r.headers.valueType, REQUEST_TYPE, 'its value\'s type: haiccing/base-request-read-only/request')
  t.ok(Date.parse(r.timestamp) >= before - 1000 && /Z$/.test(r.timestamp), 'its timestamp: now, ISO 8601')
  t.alike(r.value.form, { protocol: 'runtime', action: 'start', uri: ['main', '.'], args: [], flags: {} }, 'its form: runtime/start, at the deployment')
  t.alike(r.value.processing, { log: [], metrics: { ms: 0 } }, 'no log, 0 ms')
  t.alike(r.value.returned, { status: 'failed', message: 'Failed: no runtime/done branch.' }, 'failed, why')
  const a = requestRecord({ command: 'unpack/plane', offset: 2, status: 'done', message: 'x' })
  const b = requestRecord({ command: 'unpack/plane', offset: 3, status: 'done', message: 'x' })
  a.value.form.uri.push('y')
  t.alike(b.value.form.uri, ['main', '.'], 'each its own form: none shared')
})
