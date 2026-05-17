function toWords(name, suffix = '') {
  const base = suffix ? name.replace(new RegExp(`${suffix}$`, 'i'), '') : name
  return base
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/[_\-\s]+/g, ' ')
    .trim()
    .split(' ')
    .filter(Boolean)
    .map(w => w.toLowerCase())
}

function withSuffix(result, suffix) {
  if (!suffix) return result
  return new RegExp(`${suffix}$`, 'i').test(result) ? result : result + suffix
}

function toPascal(name, suffix = '') {
  const words = toWords(name, suffix)
  const result = words.map(w => w[0].toUpperCase() + w.slice(1)).join('')
  return withSuffix(result, suffix)
}

function toCamel(name, suffix = '') {
  const words = toWords(name, suffix)
  const result = words.map((w, i) => (i === 0 ? w : w[0].toUpperCase() + w.slice(1))).join('')
  return withSuffix(result, suffix)
}

function toKebab(name) {
  return toWords(name).join('-')
}

function toSnake(name) {
  return toWords(name).join('_')
}

function parseList(str) {
  return (str || '')
    .replace(/\s/g, '')
    .split(',')
    .map(f => f.trim())
    .filter(Boolean)
}

module.exports = { toPascal, toCamel, toKebab, toSnake, parseList }
