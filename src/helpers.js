const registered = new WeakSet()

function registerHelpers(plop) {
  if (registered.has(plop)) return
  registered.add(plop)

  plop.setHelper('toJS', obj =>
    JSON.stringify(obj, null, 2).replace(/"([^"]+)":/g, '$1:'),
  )

  plop.setHelper('toProps', obj =>
    JSON.stringify(obj, null, 2)
      .replace(/"([^"]+)":/g, '$1:')
      .replace(/"([^"]+)"/g, '$1'),
  )
}

module.exports = registerHelpers
