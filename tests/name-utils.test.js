import { describe, it, expect } from 'vitest'
import { toPascal, toCamel, toKebab, toSnake, parseList } from '../src/name-utils.js'

describe('toPascal', () => {
  it('converts kebab-case', () => expect(toPascal('auth-list')).toBe('AuthList'))
  it('converts snake_case', () => expect(toPascal('auth_list')).toBe('AuthList'))
  it('converts camelCase', () => expect(toPascal('authList')).toBe('AuthList'))
  it('handles single word', () => expect(toPascal('auth')).toBe('Auth'))
  it('handles multiple words with spaces', () => expect(toPascal('auth list view')).toBe('AuthListView'))
  it('appends suffix', () => expect(toPascal('auth', 'Store')).toBe('AuthStore'))
  it('is idempotent when suffix already present', () => expect(toPascal('authStore', 'Store')).toBe('AuthStore'))
  it('strips suffix before casing, then reattaches', () => expect(toPascal('auth-store', 'Store')).toBe('AuthStore'))
})

describe('toCamel', () => {
  it('converts kebab-case', () => expect(toCamel('auth-list')).toBe('authList'))
  it('converts PascalCase', () => expect(toCamel('AuthList')).toBe('authList'))
  it('handles single word', () => expect(toCamel('auth')).toBe('auth'))
  it('appends suffix', () => expect(toCamel('auth', 'Store')).toBe('authStore'))
  it('is idempotent when suffix already present', () => expect(toCamel('authStore', 'Store')).toBe('authStore'))
})

describe('toKebab', () => {
  it('converts camelCase', () => expect(toKebab('authList')).toBe('auth-list'))
  it('converts PascalCase', () => expect(toKebab('AuthList')).toBe('auth-list'))
  it('is idempotent', () => expect(toKebab('auth-list')).toBe('auth-list'))
  it('handles single word', () => expect(toKebab('auth')).toBe('auth'))
})

describe('toSnake', () => {
  it('converts camelCase', () => expect(toSnake('authList')).toBe('auth_list'))
  it('converts PascalCase', () => expect(toSnake('AuthList')).toBe('auth_list'))
  it('converts kebab-case', () => expect(toSnake('auth-list')).toBe('auth_list'))
})

describe('parseList', () => {
  it('splits comma-separated string', () => expect(parseList('a,b,c')).toEqual(['a', 'b', 'c']))
  it('trims whitespace around items', () => expect(parseList('a, b, c')).toEqual(['a', 'b', 'c']))
  it('removes whitespace inside items', () => expect(parseList('a b,c')).toEqual(['ab', 'c']))
  it('filters empty parts', () => expect(parseList('a,,b')).toEqual(['a', 'b']))
  it('returns empty array for empty string', () => expect(parseList('')).toEqual([]))
  it('returns empty array for undefined', () => expect(parseList(undefined)).toEqual([]))
})
