import { describe, it, expect, beforeAll, afterAll } from 'vitest'
import { createAddActions } from '../src/create-add-actions.js'
import { createModifyActions } from '../src/create-modify-actions.js'
import { createAppendActions } from '../src/create-append-actions.js'
import fs from 'fs'
import path from 'path'
import os from 'os'

let tmpDir
let tmpTemplate

beforeAll(() => {
  tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'plop-kit-test-'))
  tmpTemplate = path.join(tmpDir, 'test.hbs')
  fs.writeFileSync(tmpTemplate, 'hello {{name}}')
})

afterAll(() => {
  fs.rmSync(tmpDir, { recursive: true, force: true })
})

// ─── createAddActions ────────────────────────────────────────────────────────

describe('createAddActions', () => {
  it('produces add actions with correct shape', () => {
    const [action] = createAddActions([
      { dest: '/output/file.ts', template: tmpTemplate },
    ])
    expect(action.type).toBe('add')
    expect(action.path).toBe('/output/file.ts')
    expect(action.templateFile).toBe(tmpTemplate)
  })

  it('filters out falsy items (false, null, undefined)', () => {
    const actions = createAddActions([
      { dest: '/a.ts', template: tmpTemplate },
      false,
      null,
      undefined,
      { dest: '/b.ts', template: tmpTemplate },
    ])
    expect(actions).toHaveLength(2)
  })

  it('attaches data when provided', () => {
    const data = { name: 'auth' }
    const [action] = createAddActions([{ dest: '/a.ts', template: tmpTemplate, data }])
    expect(action.data).toEqual(data)
  })

  it('attaches force flag', () => {
    const [action] = createAddActions([{ dest: '/a.ts', template: tmpTemplate, force: true }])
    expect(action.force).toBe(true)
  })

  it('does not set force when not provided', () => {
    const [action] = createAddActions([{ dest: '/a.ts', template: tmpTemplate }])
    expect(action.force).toBeUndefined()
  })

  it('throws immediately when template file does not exist', () => {
    expect(() =>
      createAddActions([{ dest: '/a.ts', template: '/nonexistent/template.hbs' }])
    ).toThrow(/Template file not found/)
  })

  it('returns empty array for empty input', () => {
    expect(createAddActions([])).toEqual([])
  })
})

// ─── createModifyActions ─────────────────────────────────────────────────────

describe('createModifyActions', () => {
  it('produces modify actions with correct shape', () => {
    const [action] = createModifyActions([
      { path: '/output/file.ts', pattern: /foo/, template: 'bar' },
    ])
    expect(action.type).toBe('modify')
    expect(action.path).toBe('/output/file.ts')
    expect(action.pattern).toEqual(/foo/)
    expect(action.template).toBe('bar')
  })

  it('uses templateFile when provided', () => {
    const [action] = createModifyActions([
      { path: '/a.ts', pattern: /x/, templateFile: tmpTemplate },
    ])
    expect(action.templateFile).toBe(tmpTemplate)
    expect(action.template).toBeUndefined()
  })

  it('throws when path is missing', () => {
    expect(() => createModifyActions([{ pattern: /x/, template: '' }])).toThrow(/path is required/)
  })

  it('throws when pattern is missing', () => {
    expect(() => createModifyActions([{ path: '/a.ts', template: '' }])).toThrow(/pattern is required/)
  })

  it('throws when templateFile does not exist', () => {
    expect(() =>
      createModifyActions([{ path: '/a.ts', pattern: /x/, templateFile: '/missing.hbs' }])
    ).toThrow(/Template file not found/)
  })

  it('attaches data', () => {
    const data = { x: 1 }
    const [action] = createModifyActions([{ path: '/a.ts', pattern: /x/, template: '', data }])
    expect(action.data).toEqual(data)
  })
})

// ─── createAppendActions ─────────────────────────────────────────────────────

describe('createAppendActions', () => {
  it('produces append actions with correct shape', () => {
    const [action] = createAppendActions([
      { path: '/file.ts', pattern: /foo/, template: 'bar' },
    ])
    expect(action.type).toBe('append')
    expect(action.path).toBe('/file.ts')
    expect(action.pattern).toEqual(/foo/)
  })

  it('throws when path is missing', () => {
    expect(() => createAppendActions([{ pattern: /x/, template: '' }])).toThrow(/path is required/)
  })

  it('throws when both template and templateFile are missing', () => {
    expect(() => createAppendActions([{ path: '/a.ts', pattern: /x/ }])).toThrow(/template or templateFile/)
  })

  it('passes separator and unique flags', () => {
    const [action] = createAppendActions([
      { path: '/a.ts', pattern: /x/, template: '', separator: '---', unique: true },
    ])
    expect(action.separator).toBe('---')
    expect(action.unique).toBe(true)
  })
})
