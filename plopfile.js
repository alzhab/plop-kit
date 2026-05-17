const fs = require('fs')
const path = require('path')
const { registerHelpers, registerMeta } = require('./index')

const configPath = path.join(process.cwd(), 'plop-kit.config.js')

// Config is optional: gen-cli runs without it to bootstrap a new project.
// gen-command requires commandsPath and will throw at action time if missing.
const options = fs.existsSync(configPath) ? require(configPath) : {}

module.exports = function (plop) {
  registerHelpers(plop)
  registerMeta(plop, options)
}
