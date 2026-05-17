// Dry-run mode: show which files would be created/modified without touching the disk.
// Usage: npm run gen -- --dry-run   (or -n / --preview)
const DRY_RUN_FLAGS = ['--dry-run', '-n', '--preview']

function isDryRun() {
  return process.argv.some(arg => DRY_RUN_FLAGS.includes(arg))
}

function resolve(template, answers, plop) {
  if (!template || typeof template !== 'string') return String(template ?? '?')
  try { return plop.renderString(template, answers) } catch { return template }
}

function makeDryRunAction(action) {
  if (typeof action === 'function') {
    return async () => {
      console.log('  \x1b[90m⚙  custom action (skipped)\x1b[0m')
      return 'dry-run: skipped'
    }
  }

  return async (answers, _config, plop) => {
    const p = resolve(action.path, answers, plop)

    if (action.type === 'add') {
      console.log(`  \x1b[32m+\x1b[0m ${p}`)
    } else if (action.type === 'addMany') {
      const dest = resolve(action.destination, answers, plop)
      console.log(`  \x1b[32m+\x1b[0m ${dest}/**  \x1b[90m(addMany: ${action.templateFiles})\x1b[0m`)
    } else if (action.type === 'modify') {
      console.log(`  \x1b[33m~\x1b[0m ${p}`)
    } else if (action.type === 'append') {
      console.log(`  \x1b[36m~\x1b[0m ${p}  \x1b[90m(append)\x1b[0m`)
    } else {
      console.log(`  \x1b[90m⚙  ${action.type || 'custom'} (skipped)\x1b[0m`)
    }

    return `dry-run: ${action.type || 'custom'}`
  }
}

function wrapActionsForDryRun(actions) {
  if (!isDryRun()) return actions

  return (answers) => {
    const list = typeof actions === 'function' ? actions(answers) : (actions ?? [])
    console.log('\n\x1b[1m📋 Dry run — no files will be written\x1b[0m\n')
    return list.filter(Boolean).map(makeDryRunAction)
  }
}

module.exports = { isDryRun, wrapActionsForDryRun }
