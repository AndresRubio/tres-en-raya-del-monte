#!/bin/sh
# Comprueba la sintaxis y pasa las pruebas. Solo necesita Node.
set -eu
cd "$(dirname "$0")/.."
node --check test/page.js
node --check test/restart.test.js
node test/page.js | node --check -
node --test test/restart.test.js
