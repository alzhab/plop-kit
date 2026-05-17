const fs = require('fs')

function createAddActions(files) {
  return files.filter(Boolean).map(({ dest, template, data, force }) => {
    if (!fs.existsSync(template)) {
      throw new Error(`[plop-kit] Template file not found: ${template}`)
    }
    const action = { type: 'add', path: dest, templateFile: template }
    if (data !== undefined) action.data = data
    if (force) action.force = true
    return action
  })
}

module.exports = { createAddActions }
