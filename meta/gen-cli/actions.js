const path = require('path')
const fs = require('fs')
const { createAddActions } = require('../../src/create-add-actions')

const T = name => path.join(__dirname, 'templates', name)

function getGenCliActions({ cliPath, nodePath, plopKitPath }) {
  const rootPath = process.cwd()
  const absCliPath = path.join(rootPath, cliPath)

  // rootRelPath: from constants/ (one level deeper than cliPath) back to project root
  const depth = cliPath.split('/').filter(Boolean).length + 1
  const rootRelPath = Array(depth).fill('..').join('/')

  // plopKitAbsRelPath: plop-kit path relative to project root (for npm scripts)
  const plopKitAbsRelPath = path.join(cliPath, plopKitPath)
    .replace(/\\/g, '/')

  const nodePathPrefix = nodePath ? `NODE_PATH=${nodePath} ` : ''

  const sharedData = { cliPath, nodePath, plopKitPath, rootRelPath }

  const addFiles = createAddActions([
    { dest: path.join(absCliPath, 'bootstrap.cjs'),         template: T('bootstrap.hbs'),         data: sharedData },
    { dest: path.join(absCliPath, 'index.ts'),              template: T('index.hbs'),              data: sharedData },
    { dest: path.join(absCliPath, 'tsconfig.json'),         template: T('tsconfig.hbs'),           data: sharedData },
    { dest: path.join(absCliPath, 'constants/folders.ts'),  template: T('constants-folders.hbs'), data: sharedData },
    { dest: path.join(absCliPath, 'constants/paths.ts'),    template: T('constants-paths.hbs'),   data: sharedData },
    { dest: path.join(absCliPath, 'constants/texts.ts'),    template: T('constants-texts.hbs'),   data: sharedData },
    { dest: path.join(absCliPath, 'constants/index.ts'),    template: T('constants-index.hbs'),   data: sharedData },
    {
      dest: path.join(rootPath, 'plop-kit.config.js'),
      template: T('plop-kit-config.hbs'),
      data: { cliPath, nodePath, plopKitAbsRelPath },
    },
  ])

  const createCommandsDir = {
    type: 'add',
    path: path.join(absCliPath, 'commands', '.gitkeep'),
    template: '',
  }

  const updatePackageJson = async () => {
    const pkgPath = path.join(rootPath, 'package.json')
    if (!fs.existsSync(pkgPath)) return 'package.json not found — skipped'

    const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'))
    pkg.scripts = pkg.scripts || {}

    let changed = false
    if (!pkg.scripts['gen']) {
      pkg.scripts['gen'] = `${nodePathPrefix}plop --plopfile ${cliPath}/bootstrap.cjs`
      changed = true
    }
    if (!pkg.scripts['gen:meta']) {
      pkg.scripts['gen:meta'] = `${nodePathPrefix}plop --plopfile ${plopKitAbsRelPath}/plopfile.js`
      changed = true
    }

    if (changed) fs.writeFileSync(pkgPath, JSON.stringify(pkg, null, 2) + '\n')
    return changed ? 'gen + gen:meta added to package.json scripts' : 'package.json scripts already present — skipped'
  }

  return [...addFiles, createCommandsDir, updatePackageJson]
}

module.exports = { getGenCliActions }
