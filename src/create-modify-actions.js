const fs = require('fs')

function createModifyActions(items) {
  return items.filter(Boolean).map(({ path: filePath, pattern, template, templateFile, data }) => {
    if (!filePath) throw new Error('[plop-kit] createModifyActions: path is required')
    if (pattern === undefined) throw new Error('[plop-kit] createModifyActions: pattern is required')
    if (templateFile && !fs.existsSync(templateFile)) {
      throw new Error(`[plop-kit] Template file not found: ${templateFile}`)
    }

    const action = { type: 'modify', path: filePath, pattern }
    if (templateFile) action.templateFile = templateFile
    else if (template !== undefined) action.template = template
    if (data !== undefined) action.data = data
    return action
  })
}

module.exports = { createModifyActions }
