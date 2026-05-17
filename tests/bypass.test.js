import { describe, it, expect, afterEach, vi } from 'vitest'
import { parseBypassArgs, createBypassInquirer } from '../src/bypass.js'

const originalArgv = process.argv.slice()

afterEach(() => {
  process.argv = originalArgv.slice()
})

describe('parseBypassArgs', () => {
  it('returns empty object when no extra args', () => {
    process.argv = ['node', 'script.js']
    expect(parseBypassArgs()).toEqual({})
  })

  it('parses --key value', () => {
    process.argv = ['node', 'script.js', 'gen', '--name', 'foo']
    expect(parseBypassArgs()).toEqual({ name: 'foo' })
  })

  it('parses --key=value', () => {
    process.argv = ['node', 'script.js', '--name=foo']
    expect(parseBypassArgs()).toEqual({ name: 'foo' })
  })

  it('treats a standalone flag as "true"', () => {
    process.argv = ['node', 'script.js', '--withForm']
    expect(parseBypassArgs()).toEqual({ withForm: 'true' })
  })

  it('does not treat a flag followed by another flag as its value', () => {
    process.argv = ['node', 'script.js', '--withForm', '--name', 'auth']
    const result = parseBypassArgs()
    expect(result.withForm).toBe('true')
    expect(result.name).toBe('auth')
  })

  it('excludes known plop flags', () => {
    process.argv = ['node', 'script.js', '--plopfile', 'plopfile.js', '--name', 'foo']
    const result = parseBypassArgs()
    expect(result).not.toHaveProperty('plopfile')
    expect(result).toHaveProperty('name', 'foo')
  })

  it('parses multiple pairs', () => {
    process.argv = ['node', 'script.js', '--blmName', 'auth', '--features', 'login,logout']
    expect(parseBypassArgs()).toEqual({ blmName: 'auth', features: 'login,logout' })
  })
})

describe('createBypassInquirer', () => {
  it('answers from bypass args without prompting', async () => {
    const inquirer = { prompt: () => { throw new Error('should not be called') } }
    const bi = createBypassInquirer(inquirer, { name: 'auth' })
    const result = await bi.prompt([{ type: 'input', name: 'name', message: 'Name:' }])
    expect(result).toEqual({ name: 'auth' })
  })

  it('falls back to interactive for unanswered questions', async () => {
    const inquirer = { prompt: async () => ({ other: 'interactive' }) }
    const bi = createBypassInquirer(inquirer, { name: 'auth' })
    const result = await bi.prompt([
      { type: 'input', name: 'name', message: 'Name:' },
      { type: 'input', name: 'other', message: 'Other:' },
    ])
    expect(result.name).toBe('auth')
    expect(result.other).toBe('interactive')
  })

  it('skips questions where when() is false', async () => {
    const inquirer = { prompt: () => { throw new Error('should not prompt') } }
    const bi = createBypassInquirer(inquirer, {})
    const result = await bi.prompt([
      { type: 'input', name: 'skip', message: 'Skip?', when: () => false },
    ])
    expect(result).not.toHaveProperty('skip')
  })

  it('evaluates when() with already-collected answers', async () => {
    const inquirer = { prompt: () => { throw new Error('should not prompt') } }
    const bi = createBypassInquirer(inquirer, { first: 'yes', second: 'value' })
    const result = await bi.prompt([
      { type: 'input', name: 'first', message: 'First:' },
      { type: 'input', name: 'second', message: 'Second:', when: a => a.first === 'yes' },
    ])
    expect(result.second).toBe('value')
  })

  it('casts confirm type to boolean', async () => {
    const inquirer = { prompt: () => ({}) }
    const bi = createBypassInquirer(inquirer, { confirmed: 'true' })
    const result = await bi.prompt([{ type: 'confirm', name: 'confirmed', message: '?' }])
    expect(result.confirmed).toBe(true)
  })

  it('casts "false" confirm to false', async () => {
    const inquirer = { prompt: () => ({}) }
    const bi = createBypassInquirer(inquirer, { confirmed: 'false' })
    const result = await bi.prompt([{ type: 'confirm', name: 'confirmed', message: '?' }])
    expect(result.confirmed).toBe(false)
  })

  it('casts checkbox type to array', async () => {
    const inquirer = { prompt: () => ({}) }
    const bi = createBypassInquirer(inquirer, { items: 'a,b,c' })
    const result = await bi.prompt([{ type: 'checkbox', name: 'items', message: '?' }])
    expect(result.items).toEqual(['a', 'b', 'c'])
  })

  it('throws if validate() fails for a bypass value', async () => {
    const inquirer = { prompt: () => ({}) }
    const bi = createBypassInquirer(inquirer, { name: '' })
    await expect(
      bi.prompt([{ type: 'input', name: 'name', message: 'Name:', validate: v => v !== '' || 'Required' }])
    ).rejects.toThrow('Required')
  })
})
