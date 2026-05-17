const { defineCommand } = require('../../src/cli-command-category')
const { getGenCliActions } = require('./actions')
const { genCliPrompts } = require('./prompts')

function registerGenCli(plop) {
  defineCommand(plop, {
    name: 'gen-cli',
    category: 'meta',
    description: 'Scaffold a CLI generator folder (bootstrap, index, tsconfig, constants) in a new project',
    help: 'Creates the full CLI folder structure with auto-discovery of categories and commands. Run once per project, then use gen:meta to add categories and commands.',
    prompts: inquirer => genCliPrompts(inquirer),
    actions: data => getGenCliActions(data),
  })
}

module.exports = registerGenCli
