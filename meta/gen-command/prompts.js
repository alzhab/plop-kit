const fs = require('fs')
const path = require('path')
const { parseList } = require('../../src/name-utils')

function getAvailableCategories(commandsPath) {
  if (!commandsPath || !fs.existsSync(commandsPath)) return ['blm', 'ui', 'tools']

  return fs.readdirSync(commandsPath).filter(name => {
    const dir = path.join(commandsPath, name)
    return (
      fs.statSync(dir).isDirectory() &&
      (fs.existsSync(path.join(dir, 'plopfile.js')) ||
       fs.existsSync(path.join(dir, 'plopfile.ts')))
    )
  })
}

function getCategoryExtension(commandsPath, category) {
  if (!commandsPath) return 'js'
  const dir = path.join(commandsPath, category)
  return fs.existsSync(path.join(dir, 'plopfile.ts')) ? 'ts' : 'js'
}

const genCommandPrompts = async (inquirer, { commandsPath } = {}) => {
  const categories = getAvailableCategories(commandsPath)

  const { category, new_category } = await inquirer.prompt([
    {
      type: 'list',
      name: 'category',
      message: 'Command category:',
      choices: [...categories, 'New Category'],
    },
    {
      type: 'input',
      name: 'new_category',
      message: 'New category key (kebab-case):',
      when: answers => answers.category === 'New Category',
      validate: input => !!input.trim() || 'Category is required',
      filter: input => input.trim().toLowerCase(),
    },
  ])

  let categoryMeta = {}

  if (new_category) {
    categoryMeta = await inquirer.prompt([
      {
        type: 'input',
        name: 'emoji',
        message: 'Emoji for the menu (e.g. "🔴"):',
        validate: input => !!input.trim() || 'Emoji is required',
      },
      {
        type: 'input',
        name: 'label',
        message: 'Display label (e.g. "Redux"):',
        validate: input => !!input.trim() || 'Label is required',
        filter: input => input.trim(),
      },
    ])
  }

  const { name, description, templateFiles: templateFilesRaw } = await inquirer.prompt([
    {
      type: 'input',
      name: 'name',
      message: 'Command name (kebab-case, e.g. "my-command"):',
      validate: input => input.trim() !== '' || 'Name is required',
      filter: input => input.trim().toLowerCase(),
    },
    {
      type: 'input',
      name: 'description',
      message: 'Short description:',
      validate: input => input.trim() !== '' || 'Description is required',
      filter: input => input.trim(),
    },
    {
      type: 'input',
      name: 'templateFiles',
      message: 'Template file names (comma-separated, e.g. "index,types"):',
      default: 'index',
    },
  ])

  const resolvedCategory = new_category || category
  const ext = new_category ? 'ts' : getCategoryExtension(commandsPath, resolvedCategory)

  return {
    category: resolvedCategory,
    new_category,
    categoryMeta,
    name,
    description,
    templateFiles: parseList(templateFilesRaw),
    ext,
  }
}

module.exports = { genCommandPrompts }
