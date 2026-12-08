// The package deployed in an install of its own, made here from SOURCES
// (set by the pre-release): a scratch work folder, its sources the
// manifest and the bundles linked from there; the minimal boot's bundle
// run, /run haiccing/base-runtime-minimal; then the deployment read: the
// link, the layout, the runtime plane's records, each committed; deployed
// again; stopped; deployed again. Its runtime stopped and the work folder
// removed at the end, a failure included. Without SOURCES: failed, never
// skipped.
import test from '../../modules/node_modules/brittle/index.js'
import fs, { mkdtempSync, mkdirSync, rmSync, existsSync, readFileSync, linkSync, copyFileSync, statSync } from '../../modules/node_modules/bare-fs/index.js'
import { join, resolve, dirname } from '../../modules/node_modules/bare-path/index.js'
import os from '../../modules/node_modules/bare-os/index.js'
import { spawnSync } from '../../modules/node_modules/bare-subprocess/index.js'
import { p2pgitBackend, openRepo } from '../../modules/pear-full-square/mycelium-git/index.js'
import { stop, held, alive, LOCK } from '../../modules/pear-full-square/base-runtime-minimal/index.js'

const ME = 'haiccing/base-runtime-minimal'
const BOOT = 'haiccing/base-boot-boot'
const NAME = 'base-runtime-minimal'
const SOURCES = os.getEnv('SOURCES') ? resolve(os.getEnv('SOURCES')) : null

// A file of the sources into the work folder's: hard linked, copied where
// a link is refused.
function put (from, to) {
  if (existsSync(to)) return
  mkdirSync(dirname(to), { recursive: true })
  // catch: no hard link to be had there (another device): copied instead
  try { linkSync(from, to) } catch { copyFileSync(from, to) }
}
// The work folder's sources: haiccing's manifest, the boot's bundle and
// this package's, their addons, from SOURCES.
function sourcesInto (work) {
  const manifest = JSON.parse(readFileSync(join(SOURCES, 'haiccing', 'manifest.json'), 'utf8'))
  put(join(SOURCES, 'haiccing', 'manifest.json'), join(work, 'sources', 'haiccing', 'manifest.json'))
  for (const p of [BOOT, ME]) {
    const entry = manifest.packages[p]
    if (!entry) throw new Error(`${p}: not in ${SOURCES}/haiccing/manifest.json`)
    put(join(SOURCES, entry.file), join(work, 'sources', entry.file))
    for (const sha of entry.addons ?? []) put(join(SOURCES, 'addons', sha), join(work, 'sources', 'addons', sha))
  }
}
// The minimal boot run: bare <boot bundle> /run haiccing/base-runtime-minimal --work=<work>.
function boot (work) {
  const r = spawnSync(os.execPath(), [join(work, 'sources', 'haiccing', 'base-boot-boot.bundle'), '/run', ME, `--work=${work}`], { stdio: ['ignore', 'pipe', 'pipe'] })
  return { code: r.status, out: r.stdout.toString().trim().split('\n'), err: r.stderr.toString().trim() }
}
// The records of runtime/done: committed on its branch; in its folder.
async function committed (dir) {
  const repo = openRepo(p2pgitBackend(join(dir, '.git'), { fs }))
  const out = []
  for (const [p] of (await repo.select('/runtime/done/*/*/*')).sort()) out.push(JSON.parse((await repo.read(p)).toString()))
  return out
}
const commands = records => records.map(r => r.value.command)
const UNPACK = ['unpack/plane', 'unpack/place', 'unpack/lay', 'unpack/commit']

test('deployed in an install of its own by the minimal boot: linked, laid out, its runtime started last, every step a record committed; again: deployed already; stopped; deployed again: started again', { timeout: 180000 }, async (t) => {
  if (!SOURCES || !existsSync(join(SOURCES, 'haiccing', 'manifest.json'))) {
    t.fail(`SOURCES not set, or no haiccing/manifest.json there (${SOURCES}): the pre-release sets it (base-package-builder's package-test.js)`)
    return
  }
  const work = mkdtempSync(join(os.tmpdir(), 'runtime-minimal-deployed-'))
  const dir = join(work, 'mrepos', 'boot', NAME)
  try {
    sourcesInto(work)
    const r = boot(work)
    t.is(r.code, 0, `the boot: exit 0 ${r.err}`)
    t.is(r.out.at(-1), `Deployed: boot/${NAME} from ${ME}, at ${work}.`, 'its outcome, last')
    t.ok(r.out.some(l => /^Started its runtime, pid \d+, from haiccing\/base-runtime-minimal: ready/.test(l)), 'the package\'s own lines passed through: its runtime started')
    t.is(readFileSync(join(work, 'mrepos', 'boot', 'boot', NAME, 'link.json'), 'utf8'), `{\n  "uri": "boot/${NAME}"\n}\n`, 'its link in boot/boot')

    // the layout
    t.ok(existsSync(join(dir, '.git')), '.git: its repository')
    t.ok(statSync(join(dir, 'packages', `${ME}.bundle`)).isFile(), 'packages/: its bundle placed')
    for (const l of ['runtime/inbox', 'runtime/done']) t.is(JSON.parse(readFileSync(join(dir, l, '.layer.json'), 'utf8')).mode, 'non-atomic', `${l}/: its folder, its .layer.json`)
    t.alike((await p2pgitBackend(join(dir, '.git'), { fs }).listBranches()).map(([b]) => b), ['runtime/done', 'runtime/inbox'], 'every layer a branch, nothing else')
    t.ok(held(join(dir, LOCK)), `${LOCK}: held, its runtime running`)
    const pid = Number(readFileSync(join(dir, LOCK), 'utf8').trim())
    t.ok(alive(pid), `its pid, ${pid}: alive`)

    // its records: the four steps and runtime/start committed; unpack/start once stopped
    const first = await committed(dir)
    t.alike(commands(first), [...UNPACK, 'runtime/start'], 'committed: the unpacking to its commit, then runtime/start')
    t.ok(first.every(x => x.value.returned.status === 'done'), 'each done')
    t.is(first.at(-1).value.returned.message, `Started, pid ${pid}.`, 'runtime/start: its pid')
    t.ok(first[1].value.returned.message.startsWith(`Placed ${ME}, 1 bundle, `), `unpack/place: ${first[1].value.returned.message}`)

    // again: deployed already
    const again = boot(work)
    t.is(again.code, 0, 'deployed again: exit 0')
    t.ok(again.out.includes('Deployed already: its runtime running.'), 'deployed already: its runtime running')
    t.alike(commands(await committed(dir)), commands(first), 'nothing recorded')

    // stopped
    const s = await stop({ dir })
    t.is(s?.pid, pid, `stop: its pid, by ${s?.how}`)
    t.absent(held(join(dir, LOCK)), 'the lock free')
    t.alike(commands(await committed(dir)), [...UNPACK, 'runtime/start', 'unpack/start', 'runtime/stop'], 'stopped: unpack/start and runtime/stop committed')

    // deployed again: the steps again, its runtime started again
    const third = boot(work)
    t.is(third.code, 0, `deployed again, stopped: exit 0 ${third.err}`)
    t.ok(held(join(dir, LOCK)), 'its runtime running again')
    const last = await committed(dir)
    t.alike(commands(last), [...UNPACK, 'runtime/start', 'unpack/start', 'runtime/stop', ...UNPACK, 'runtime/start'], 'the steps again, then a new runtime/start')
  } finally {
    // whatever happened: its runtime stopped, the work folder removed
    // catch: none running, or a stop that failed: said by the check below
    await stop({ dir }).catch(() => null)
    t.absent(held(join(dir, LOCK)), 'nothing left running')
    rmSync(work, { recursive: true, force: true })
  }
})
