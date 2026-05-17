import { describe, it, expect, vi, afterEach } from 'vitest'
import { isDryRun, wrapActionsForDryRun } from '../src/dry-run.js'

const originalArgv = process.argv.slice()

afterEach(() => {
  process.argv = originalArgv.slice()
  vi.restoreAllMocks()
})

describe('isDryRun', () => {
  it('returns false when no flags present', () => {
    process.argv = ['node', 'script.js', 'gen']
    expect(isDryRun()).toBe(false)
  })

  it('returns true with --dry-run', () => {
    process.argv = ['node', 'script.js', '--dry-run']
    expect(isDryRun()).toBe(true)
  })

  it('returns true with -n', () => {
    process.argv = ['node', 'script.js', '-n']
    expect(isDryRun()).toBe(true)
  })

  it('returns true with --preview', () => {
    process.argv = ['node', 'script.js', '--preview']
    expect(isDryRun()).toBe(true)
  })

  it('returns false with unrelated flags', () => {
    process.argv = ['node', 'script.js', '--name', 'foo']
    expect(isDryRun()).toBe(false)
  })
})

describe('wrapActionsForDryRun', () => {
  const mockPlop = {
    renderString: (tpl, data) =>
      tpl.replace(/\{\{(\w+)\}\}/g, (_, k) => String(data[k] ?? '')),
  }

  it('returns original actions array when not in dry-run', () => {
    process.argv = ['node', 'script.js']
    const actions = [{ type: 'add', path: '/foo', template: '' }]
    expect(wrapActionsForDryRun(actions)).toBe(actions)
  })

  it('returns a function in dry-run mode', () => {
    process.argv = ['node', 'script.js', '--dry-run']
    const result = wrapActionsForDryRun([{ type: 'add', path: '/foo', template: '' }])
    expect(typeof result).toBe('function')
  })

  it('dry-run wrapper produces one action per original action', () => {
    process.argv = ['node', 'script.js', '--dry-run']
    vi.spyOn(process.stdout, 'write').mockReturnValue(true)

    const actions = [
      { type: 'add',    path: '/a', template: '' },
      { type: 'modify', path: '/b', pattern: /x/, template: '' },
    ]
    const result = wrapActionsForDryRun(actions)({})
    expect(result).toHaveLength(2)
    result.forEach(a => expect(typeof a).toBe('function'))
  })

  it('dry-run action returns a string starting with "dry-run:"', async () => {
    process.argv = ['node', 'script.js', '--dry-run']
    vi.spyOn(process.stdout, 'write').mockReturnValue(true)
    vi.spyOn(console, 'log').mockReturnValue(undefined)

    const [action] = wrapActionsForDryRun([{ type: 'add', path: '/out/{{name}}.ts' }])({})
    const result = await action({ name: 'auth' }, {}, mockPlop)
    expect(result).toMatch(/^dry-run:/)
  })

  it('resolves handlebars in path using answers', async () => {
    process.argv = ['node', 'script.js', '--dry-run']
    vi.spyOn(process.stdout, 'write').mockReturnValue(true)
    const logged = []
    vi.spyOn(console, 'log').mockImplementation(msg => logged.push(msg))

    const [action] = wrapActionsForDryRun([{ type: 'add', path: '/src/{{name}}/index.ts' }])({})
    await action({ name: 'profile' }, {}, mockPlop)
    expect(logged.join('')).toContain('/src/profile/index.ts')
  })

  it('filters falsy actions', () => {
    process.argv = ['node', 'script.js', '--dry-run']
    vi.spyOn(process.stdout, 'write').mockReturnValue(true)

    const result = wrapActionsForDryRun([
      { type: 'add', path: '/a' },
      null,
      false,
      undefined,
    ])({})
    expect(result).toHaveLength(1)
  })

  it('wraps function actions with a no-op', async () => {
    process.argv = ['node', 'script.js', '--dry-run']
    vi.spyOn(process.stdout, 'write').mockReturnValue(true)
    vi.spyOn(console, 'log').mockReturnValue(undefined)

    const [action] = wrapActionsForDryRun([async () => 'real work'])({})
    const result = await action()
    expect(result).toBe('dry-run: skipped')
  })
})
