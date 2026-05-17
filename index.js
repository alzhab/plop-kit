const { configure, defineCommand } = require('./src/cli-command-category')
const { isDryRun } = require('./src/dry-run')
const { createAddActions } = require('./src/create-add-actions')
const { createModifyActions } = require('./src/create-modify-actions')
const { createAppendActions } = require('./src/create-append-actions')
const { withTemplates } = require('./src/with-templates')
const { toPascal, toCamel, toKebab, toSnake, parseList } = require('./src/name-utils')
const registerHelpers = require('./src/helpers')
const registerGenCommand = require('./meta/gen-command')
const registerGenCli = require('./meta/gen-cli')

function registerMeta(plop, options = {}) {
  registerGenCli(plop)
  registerGenCommand(plop, options)
}

module.exports = {
  // configure(plop, { blm: '⚙️ BLM', ... })
  configure,
  defineCommand,

  // Action helpers
  createAddActions,
  createModifyActions,
  createAppendActions,
  withTemplates,
  toPascal,
  toCamel,
  toKebab,
  toSnake,
  parseList,

  // Plop helpers (toJS, toProps) — idempotent, safe to call per plopfile
  registerHelpers,

  // Dry-run: check if --dry-run / -n / --preview flag is active
  isDryRun,

  // Meta generators — call once via gen:meta
  registerMeta,
}
