# base-request-read-only

The request record: a command done, recorded in a plane's done.

A command done, before a runtime ran or by it, is written down as a
request is: its command, its form, its processing, what it returned. A
deploy's steps and the runtime's own records are kept so, a record each,
in the runtime plane's done topic.

## Links

- [internal](internal/)
- [test](test/)

## Design

- **One function**, `requestRecord`: used by the unpacking
  (`base-package-unpack`) and the runtime (`base-runtime-minimal`), so
  both write one shape.
- **Ahead of its type**: the record is pinned here; its type,
  `haiccing/base-request-read-only/request`, is declared with the
  engine.
- **Nothing stored here**: the record is made; its writer gives its offset
  and writes it.

## Tests

- `brittle-bare test/*.test.js` (Bare installed): the record's shape; each test by its name in [test/](test/).
