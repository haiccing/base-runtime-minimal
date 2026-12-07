# request-record

A command done, as a record of a plane's done topic: the command, its form, its processing, what it returned.

Its writers give it its offset from the stream it goes into, under that
stream's lock: `stream.create(offset => requestRecord({ ..., offset }))`
(`mycelium-topic-folder`). Written ahead of its type,
`haiccing/base-request-read-only/request`.

## Signature

`requestRecord({ command, offset, status, message, log, ms, topic, timestamp })`

- `command`: `<protocol>/<action>`, the command it is: `unpack/place`,
  `runtime/start`.
- `offset`: the record's offset, its name in its topic.
- `status`: `done` or `failed`.
- `message`: plain text, the outcome first.
- `log`: its processing's log, `[{ time, level, event, line }]`; none by
  default.
- `ms`: how long it took, in milliseconds; `0` by default.
- `topic`: its topic; the runtime plane's done, `/runtime/done`, by
  default.
- `timestamp`: when it was made, ISO 8601; now by default.

## Returns

The record:

```json
{
  "topic": "/runtime/done",
  "key": null,
  "offset": 1796558400123,
  "timestamp": "2026-12-06T12:00:00.123Z",
  "headers": { "valueType": "haiccing/base-request-read-only/request" },
  "value": {
    "command": "unpack/place",
    "form": { "protocol": "unpack", "action": "place", "uri": ["main", "."], "args": [], "flags": {} },
    "processing": {
      "log": [{ "time": "2026-12-06T12:00:00.110Z", "level": "info", "event": "unpack.place", "line": "Placed haiccing/base-runtime-minimal, 1 bundle, 56 addons." }],
      "metrics": { "ms": 13 }
    },
    "returned": { "status": "done", "message": "Placed haiccing/base-runtime-minimal, 1 bundle, 56 addons." }
  }
}
```

- **Its form from its command**: its protocol and action; its URI a
  chain of parts, the layer first, standing at the deployment itself,
  `["main", "."]` (the form's standing place, not a branch); no
  arguments, no flags.
- **Nothing else of a request**: no `from`, `to`, `reply`, `number`,
  `parent`, `sent`, no attachments.

## Also exported

- `DONE`: the runtime plane's done topic, `/runtime/done`.
- `REQUEST_TYPE`: the request's type, `haiccing/base-request-read-only/request`.
