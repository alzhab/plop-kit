const { defineCommand } = require('../../src/cli-command-category')
const { getGenCommandActions } = require('./actions')
const { genCommandPrompts } = require('./prompts')

function registerGenCommand(plop, options = {}) {
  const { commandsPath } = options

  defineCommand(plop, {
    name: 'gen-command',
    category: 'meta',
    description: 'Scaffold a new CLI generator command with index, actions, prompts and templates',
    prompts: inquirer => genCommandPrompts(inquirer, { commandsPath }),
    actions: data => getGenCommandActions(data, options),
  })
}

module.exports = registerGenCommand
