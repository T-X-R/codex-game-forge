// Generated 2026-12-07. Based on: docs/architecture/score.md; design/gdd/score.md (Dependencies).
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

function make_rules() {
  const context = vm.createContext({});
  const filename = path.join(__dirname, '../../src/rules.js');
  vm.runInContext(fs.readFileSync(filename, 'utf8'), context, { filename });
  // Fresh VM per factory call; no listeners, timers or global context retained.
  return context;
}

module.exports = { make_rules };
