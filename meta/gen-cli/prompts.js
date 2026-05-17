async function genCliPrompts(inquirer) {
  return inquirer.prompt([
    {
      type: 'input',
      name: 'cliPath',
      message: 'CLI folder path (relative to project root):',
      default: 'packages/configs/cli',
      filter: input => input.trim().replace(/\\/g, '/').replace(/\/$/, ''),
    },
    {
      type: 'input',
      name: 'nodePath',
      message: 'NODE_PATH for module resolution (e.g. "packages"):',
      default: 'packages',
      filter: input => input.trim(),
    },
    {
      type: 'input',
      name: 'plopKitPath',
      message: 'Path to plop-kit relative to CLI folder (e.g. "../../plop-kit"):',
      default: '../../plop-kit',
      filter: input => input.trim().replace(/\\/g, '/').replace(/\/$/, ''),
    },
  ])
}

module.exports = { genCliPrompts }
