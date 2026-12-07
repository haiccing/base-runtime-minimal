// The package unpacking itself into a deployment: bare <bundle> /deploy
// <dir>, the dispatcher calling deploy (haiccing/base-docs-package, the
// structure table). Handed over to its own copy of base-package-unpack,
// naming itself: the runtime plane made, its list placed, the folders
// committed, its runtime started last.
import { unpack } from './modules/pear-full-square/base-package-unpack/index.js'

export const deploy = ({ dir, from, bare, print, printError }) => unpack({ pkg: 'haiccing/base-runtime-minimal', dir, from, bare, print, printError })
