// The minimal runtime, as a program: run with Bare from its bundle
// (bare base-runtime-minimal.bundle <dir>) or from the package's folder
// (bare run.js <dir>), on a deployment's folder, deployed (deploy.js) and
// complete. Held until SIGTERM or SIGINT. Its exit code: 0 stopped, 1
// refused (runtime already running) or failed.
import os from './modules/node_modules/bare-os/index.js'
import { resolve } from './modules/node_modules/bare-path/index.js'
import { run } from './modules/pear-full-square/base-runtime-minimal/index.js'

// The folder: after the script. Started through the dispatcher's /run
// (bare main.js /run <dir>), that entry's own name comes first: taken off.
const args = Bare.argv.slice(2)
if (args[0] === '/run') args.shift()
if (!args[0]) {
  // console: the program's own refusal, on standard error
  console.error('usage: bare <bundle> <dir>')
  Bare.exitCode = 1
} else {
  // console: the runtime's refusal or failure, on standard error (its streams go nowhere once deployed)
  Bare.exitCode = await run({ dir: resolve(os.cwd(), args[0]), printError: line => console.error(line) })
}
