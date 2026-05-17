import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { configure, defineCommand } from '../src/cli-command-category.js'

const originalArgv = process.argv.slice()

function makePlop() {
  return {
    setGenerator: vi.fn(),
    renderString: (tpl, data) =>
      tpl.replace(/\{\{(\w+)\}\}/g, (_, k) => String(data[k] ?? '')),
  }
}

afterEach(() => {
  process.argv = originalArgv.slice()
  vi.restoreAllMocks()
})

// ─── configure ───────────────────────────────────────────────────────────────

describe('configure', () => {
  it('registers categories used by subsequent defineCommand calls', () => {
    const plop = makePlop()
    configure(plop, { blm: '⚙️ BLM' })
    defineCommand(plop, {
      name: 'store', category: 'blm', description: 'create a store',
      prompts: [], actions: () => [],
    })
    const [, config] = plop.setGenerator.mock.calls[0]
    expect(config.description).toBe('⚙️ BLM — create a store')
  })

  it('falls back to the category key when category is not in registry', () => {
    const plop = makePlop()
    configure(plop, {})
    defineCommand(plop, {
      name: 'store', category: 'blm', description: 'create a store',
      prompts: [], actions: () => [],
    })
    const [, config] = plop.setGenerator.mock.calls[0]
    expect(config.description).toBe('blm — create a store')
  })
})

// ─── defineCommand ───────────────────────────────────────────────────────────

describe('defineCommand', () => {
  it('registers a generator with the correct name', () => {
    const plop = makePlop()
    configure(plop, { blm: '⚙️ BLM' })
    defineCommand(plop, {
      name: 'feature', category: 'blm', description: 'desc',
      prompts: [], actions: () => [],
    })
    expect(plop.setGenerator).toHaveBeenCalledWith('feature', expect.any(Object))
  })

  it('exposes actions that return original results in normal mode', () => {
    process.argv = ['node', 'plop']
    const plop = makePlop()
    configure(plop, { blm: '⚙️ BLM' })
    const myActions = [{ type: 'add', path: '/a', template: '' }]
    defineCommand(plop, {
      name: 'feature', category: 'blm', description: 'desc',
      prompts: [], actions: () => myActions,
    })
    const { actions } = plop.setGenerator.mock.calls[0][1]
    expect(actions({})).toEqual(myActions)
  })

  it('wraps actions into dry-run no-ops when --dry-run is set', () => {
    process.argv = ['node', 'plop', '--dry-run']
    vi.spyOn(process.stdout, 'write').mockReturnValue(true)

    const plop = makePlop()
    configure(plop, { blm: '⚙️ BLM' })
    defineCommand(plop, {
      name: 'feature', category: 'blm', description: 'desc',
      prompts: [], actions: () => [{ type: 'add', path: '/a', template: '' }],
    })
    const { actions } = plop.setGenerator.mock.calls[0][1]
    const result = actions({})
    expect(result).toHaveLength(1)
    expect(typeof result[0]).toBe('function')
  })

  it('does not print banner when bypass args are present', async () => {
    process.argv = ['node', 'plop', '--name', 'auth']
    const writeSpy = vi.spyOn(process.stdout, 'write').mockReturnValue(true)
    const mockInquirer = {
      prompt: async qs => Object.fromEntries(qs.map(q => [q.name, ''])),
    }

    const plop = makePlop()
    configure(plop, { blm: '⚙️ BLM' })
    defineCommand(plop, {
      name: 'feature', category: 'blm', description: 'desc',
      prompts: [{ type: 'input', name: 'name', message: 'Name:' }],
      actions: () => [],
    })

    const { prompts } = plop.setGenerator.mock.calls[0][1]
    await prompts(mockInquirer)

    const bannerOutput = writeSpy.mock.calls.map(c => c[0]).join('')
    expect(bannerOutput).not.toContain('desc')
  })

  it('accepts actions as a plain array — passes it through unchanged', () => {
    process.argv = ['node', 'plop']
    const plop = makePlop()
    configure(plop, { blm: '⚙️ BLM' })
    const myActions = [{ type: 'add', path: '/a', template: '' }]
    defineCommand(plop, {
      name: 'feature', category: 'blm', description: 'desc',
      prompts: [], actions: myActions,
    })
    const { actions } = plop.setGenerator.mock.calls[0][1]
    // plop receives the array directly (not wrapped in a function) in normal mode
    expect(actions).toEqual(myActions)
  })
})
