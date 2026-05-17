const path = require('path')
const { createAddActions } = require('../../src/create-add-actions')
const { createModifyActions } = require('../../src/create-modify-actions')

const metaTemplates = path.join(__dirname, 'templates')

function getGenCommandActions({ name, new_category, category, categoryMeta, description, templateFiles, ext = 'js' }, options = {}) {
  const { commandsPath, rootPath, nodePath, anchorScript } = options

  if (!commandsPath) {
    throw new Error('[plop-kit] registerMeta requires options: { commandsPath }')
  }

  const commandDir = path.join(commandsPath, category, name)
  const isTs = ext === 'ts'

  const scaffoldFiles = createAddActions([
    {
      dest: path.join(commandDir, `index.${ext}`),
      template: path.join(metaTemplates, isTs ? 'index.ts.hbs' : 'index.hbs'),
      data: { name, category, description },
    },
    {
      dest: path.join(commandDir, `actions.${ext}`),
      template: path.join(metaTemplates, isTs ? 'actions.ts.hbs' : 'actions.hbs'),
      data: { name, firstTemplate: templateFiles[0] || 'index' },
    },
    {
      dest: path.join(commandDir, `prompts.${ext}`),
      template: path.join(metaTemplates, isTs ? 'prompts.ts.hbs' : 'prompts.hbs'),
      data: { name },
    },
  ])

  const hbsStarter = path.join(metaTemplates, 'output.hbs')
  const hbsFiles = templateFiles.map(tplName => ({
    type: 'add',
    path: path.join(commandDir, 'templates', `${tplName}.hbs`),
    templateFile: hbsStarter,
  }))

  if (!new_category) {
    return [...scaffoldFiles, ...hbsFiles]
  }

  const { emoji, label } = categoryMeta
  const configsRelPath = path.relative(rootPath, path.join(commandsPath, '..')).replace(/\\/g, '/')
  const nodePathPrefix = nodePath ? `NODE_PATH=${nodePath} ` : ''
  // new categories always get a .ts plopfile (matching gen-cli convention)
  const scriptValue = `${nodePathPrefix}plop --plopfile ${configsRelPath}/commands/${new_category}/bootstrap.cjs`

  const newPlopfile = createAddActions([
    {
      dest: path.join(commandsPath, new_category, 'plopfile.ts'),
      template: path.join(metaTemplates, 'plopfile.hbs'),
      data: { name: new_category, emoji, label },
    },
  ])

  const addNpmScript = createModifyActions([
    {
      path: path.join(rootPath, 'package.json'),
      pattern: new RegExp(`("${anchorScript}":[^\\n]+\\n)`),
      template: `$1    "gen:${new_category}": "${scriptValue}",\n`,
    },
  ])

  return [...scaffoldFiles, ...hbsFiles, ...newPlopfile, ...addNpmScript]
}

module.exports = { getGenCommandActions }
