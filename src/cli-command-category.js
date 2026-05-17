const { parseBypassArgs, createBypassInquirer } = require('./bypass')
const { isDryRun, wrapActionsForDryRun } = require('./dry-run')

const META_CATEGORIES = { meta: '🔧 Meta' }
const registry = new WeakMap()

function configure(plop, customCategories) {
  registry.set(plop, { ...META_CATEGORIES, ...customCategories })
}

function printBanner(title, help) {
  process.stdout.write('\n\x1b[1m\x1b[36m  ' + title + '\x1b[0m\n')
  if (help) process.stdout.write('\x1b[90m  ' + help + '\x1b[0m\n')
  if (!isDryRun()) process.stdout.write('\x1b[90m  Tip: add -n to preview files without writing.\x1b[0m\n')
  process.stdout.write('\n')
}

function defineCommand(plop, { name, category, description, help, prompts: promptsInput, actions }) {
  const categories = registry.get(plop) || META_CATEGORIES
  const prefix = categories[category] || category

  // Register with just `name` (not `prefix | name`) so plop can prefix-match it
  // from CLI args — e.g. `npm run gen:blm -- store --blmName Foo` works.
  // The category label is moved into the description for visibility in the menu.
  const displayDescription = [prefix, description].filter(Boolean).join(' — ')

  const wrappedPrompts = async inquirer => {
    const namedArgs = parseBypassArgs()
    const isBypass = Object.keys(namedArgs).length > 0

    if (!isBypass) printBanner(displayDescription, help)

    const effectiveInquirer = isBypass
      ? createBypassInquirer(inquirer, namedArgs)
      : inquirer

    if (typeof promptsInput === 'function') return promptsInput(effectiveInquirer)
    return effectiveInquirer.prompt(promptsInput)
  }

  plop.setGenerator(name, { description: displayDescription, prompts: wrappedPrompts, actions: wrapActionsForDryRun(actions) })
}

// Internal: used only by plop-kit meta commands
function getCliCommandName(name, type) {
  const prefix = META_CATEGORIES[type] || type
  return [prefix, name].join(' | ')
}

module.exports = { configure, defineCommand, getCliCommandName }
