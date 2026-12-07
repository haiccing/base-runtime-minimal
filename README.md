# base-runtime-minimal

The minimal runtime, a host of planes started on a deployed folder; the package unpacks itself and starts it last.

Deployed by the minimal boot as a named OS (`base-boot-boot`), the
package unpacks itself into its deployment through its `/deploy` entry:
the runtime plane made, its list placed, the folders committed into the
repository, its runtime started last on the complete folder. It hosts the runtime plane alone: a host with no engine, it takes no
requests. Every step and the runtime's own are records.

```sh
bare base-boot-boot.bundle /run haiccing/base-runtime-minimal [<name>] --work=<folder>
bare base-runtime-minimal.bundle <dir>
```

## Links

- [test](test/)
- [test-reports](test-reports/)
- [modules](modules/)

## Deployed

The deployment, `<work>/mrepos/boot/<name>/`, `<dir>`:

```
.git/                  p2p-git (filesystem storage), every layer a branch
packages/              the list's bundles and their addons, hard linked from <work>/sources/
runtime/inbox/         the runtime plane's inbox, a layer: its folder, its .layer.json
runtime/done/          its done, a layer: a record a file by its offset, in buckets
runtime.lock           the runtime's lock, its pid in it (not committed)
```

- **Each layer's folder its working tree**: a commit is its folder's
  files, the lock files and partial files left out, the bucketed paths
  as on disk.
- **Its list**: itself alone, `mrepo/packages/.layer.json`; nothing else
  in its `mrepo/`.

## The deploy

`bare <bundle> /deploy <dir>` (the minimal boot runs it there): its
`deploy.js` hands over to its copy of `base-package-unpack`, naming
itself. A step a command, a line, a record in `runtime/done`:
`unpack/plane`, `unpack/place`, `unpack/lay` (nothing laid: its list is
not a layer), `unpack/commit`, `unpack/start` (ready when its
`runtime/start` is committed). Deployed again, its runtime running:
`Deployed already: its runtime running.`, nothing changed; not running,
every step again and its runtime started.

## The runtime

`run.js`, `bare <bundle> <dir>`: it takes the lock (held: `runtime
already running`, exit 1); opens the runtime plane; writes
`runtime/start` (`Started, pid <pid>.`) and commits what came after the
branch's last, the deploy's last records with it; held until SIGTERM or
SIGINT, then `runtime/stop`, committed, the lock released, exit 0. A
failure after the lock: its record `failed`, a checkpoint tried, exit 1.
No socket, no hooks, no service, no protocols loaded; one storage.
`stop({ dir })` of its module ends it by its folder.

## Package

- `deploy.js`: the package unpacking itself, the `/deploy` entry.
- `run.js`: the runtime, the `/run` entry, `bare <bundle> <dir>`.
- `main.js`: the dispatcher, the bundle's main, generated.
- **What it carries**: `base-runtime-minimal` (the runtime, its stop),
  `base-package-unpack` (the unpacking), `base-request-read-only` (the
  record) with them; the template's test modules, `mrepo-base-info` and
  `pkgm-base-check`, for its tests.
