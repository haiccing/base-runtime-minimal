// request-record: a command done, as a record of a plane's done topic: the command,
// its form, its processing, what it returned (README.md beside it).
// Written ahead of its type, haiccing/base-request-read-only/request.

// The runtime plane's done topic: where a deploy's steps and the runtime's
// own records are kept.
export const DONE = '/runtime/done'
// The request's type, by its URI: the record's value.
export const REQUEST_TYPE = 'haiccing/base-request-read-only/request'
// Where a deploy's step and the runtime's own records stand: the deployment
// itself, the form's standing place (the layer first, then the URI).
const STANDING = ['main', '.']

// A command done, as a record: its offset given by the stream it goes into
// (its lock), its timestamp when it was made. The form from the command,
// <protocol>/<action>, standing at the deployment, no arguments, no flags.
//   command    <protocol>/<action>: unpack/place, runtime/start
//   offset     the record's offset, its name in its topic
//   status     done or failed
//   message    plain text, the outcome first
//   log        its processing's log: [{ time, level, event, line }]
//   ms         how long it took, in milliseconds
//   topic      its topic: the runtime plane's done by default
//   timestamp  when it was made, ISO 8601: now by default
export function requestRecord ({ command, offset, status, message, log = [], ms = 0, topic = DONE, timestamp = new Date().toISOString() }) {
  const [protocol, action] = command.split('/')
  return {
    topic,
    key: null,
    offset,
    timestamp,
    headers: { valueType: REQUEST_TYPE },
    value: {
      command,
      form: { protocol, action, uri: [...STANDING], args: [], flags: {} },
      processing: { log, metrics: { ms } },
      returned: { status, message }
    }
  }
}
