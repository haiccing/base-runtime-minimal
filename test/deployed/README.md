# test/deployed/

The package deployed in an install of its own by the minimal boot; read, deployed again, stopped, deployed again.

A scratch work folder, its sources the manifest, the minimal boot's
bundle and this package's (with their addons) linked from `SOURCES`;
`base-boot-boot`'s bundle run, `/run haiccing/base-runtime-minimal`. Its
runtime stopped and the work folder removed at the end, a failure
included.

## What it checks

- **Deployed**: the boot's exit 0, its outcome last; the link in
  `boot/boot`.
- **The layout**: `.git`, its bundle in `packages/`, `runtime/inbox/` and
  `runtime/done/` with their `.layer.json`, the two branches and nothing
  else, `runtime.lock` held, its pid alive.
- **Its records**: `unpack/plane`, `unpack/place`, `unpack/lay`,
  `unpack/commit` and `runtime/start` committed on `runtime/done`, each
  done; `unpack/start` committed once stopped.
- **Again**: `Deployed already: its runtime running.`, nothing recorded.
- **Stopped** (`stop`): `runtime/stop` committed, the lock free.
- **Deployed again**: the steps again, a new `runtime/start`.

## Sources

`SOURCES`: the sources folder (the pre-release sets it,
`base-package-builder`'s `package-test.js`). Without it the test fails,
never skips.
