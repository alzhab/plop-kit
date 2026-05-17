const path = require('path')

function withTemplates(dir) {
  return name => path.join(dir, 'templates', name)
}

module.exports = { withTemplates }
