// Known plop CLI flags to exclude from bypass parsing
const PLOP_FLAGS = new Set(['plopfile', 'p', 'require', 'r', 'completion', 'init', 'i', 'force', 'f', 'show-type-names', 'dest', 'preload'])

function parseBypassArgs() {
  const args = process.argv.slice(2)
  const named = {}

  for (let i = 0; i < args.length; i++) {
    const arg = args[i]
    if (arg === '--') continue

    if (arg.startsWith('--')) {
      const rest = arg.slice(2)
      const eqIdx = rest.indexOf('=')
      let key, value

      if (eqIdx !== -1) {
        key = rest.slice(0, eqIdx)
        value = rest.slice(eqIdx + 1)
      } else {
        key = rest
        const next = args[i + 1]
        if (next !== undefined && !next.startsWith('-')) {
          value = next
          i++
        } else {
          value = 'true'
        }
      }

      if (!PLOP_FLAGS.has(key)) named[key] = value
    } else if (arg.startsWith('-') && arg.length === 2 && PLOP_FLAGS.has(arg.slice(1))) {
      i++ // skip the value of a short plop flag
    }
  }

  return named
}

function castAnswer(value, type) {
  switch (type) {
    case 'confirm':
      return value === 'true' || value === 'y' || value === 'yes' || value === '1'
    case 'checkbox':
      return String(value).split(',').map(s => s.trim()).filter(Boolean)
    case 'number':
      return Number(value)
    default:
      return String(value)
  }
}

function createBypassInquirer(inquirer, namedArgs) {
  return {
    prompt: async (questions) => {
      const qs = [].concat(questions).filter(Boolean)
      const answers = {}

      for (const q of qs) {
        // Evaluate when condition against already-collected answers
        if (q.when !== undefined) {
          const show = typeof q.when === 'function' ? q.when(answers) : q.when
          if (!show) continue
        }

        if (q.name && namedArgs[q.name] !== undefined) {
          const value = castAnswer(namedArgs[q.name], q.type)

          if (q.validate) {
            const result = q.validate(value)
            if (result !== true) throw new Error(`[bypass] "${q.name}": ${result}`)
          }

          answers[q.name] = value
          const label = typeof q.message === 'string' ? q.message : q.name
          console.log(`? ${label} ${value}`)
        } else {
          // Fall back to interactive for questions without bypass values
          const result = await inquirer.prompt([{ ...q, when: undefined }])
          Object.assign(answers, result)
        }
      }

      return answers
    },
  }
}

module.exports = { parseBypassArgs, createBypassInquirer }
