function createAppendActions(items) {
  return items.filter(Boolean).map(({ path: filePath, pattern, template, templateFile, data, separator, unique }) => {
    if (!filePath) throw new Error('[plop-kit] createAppendActions: path is required')
    if (pattern === undefined) throw new Error('[plop-kit] createAppendActions: pattern is required')
    if (template === undefined && templateFile === undefined) throw new Error('[plop-kit] createAppendActions: template or templateFile is required')

    const action = { type: 'append', path: filePath, pattern }
    if (templateFile) action.templateFile = templateFile
    else action.template = template
    if (data !== undefined) action.data = data
    if (separator !== undefined) action.separator = separator
    if (unique !== undefined) action.unique = unique
    return action
  })
}

module.exports = { createAppendActions }
