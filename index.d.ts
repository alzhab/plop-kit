import type { NodePlopAPI, ActionType } from 'node-plop'

export type ActionFileItem =
  | { dest: string; template: string; data?: Record<string, unknown>; force?: boolean }
  | false
  | null
  | undefined

export interface ModifyActionItem {
  path: string
  pattern: RegExp | string
  template?: string
  templateFile?: string
  data?: Record<string, unknown>
}

export interface AppendActionItem {
  path: string
  pattern: RegExp | string
  template?: string
  templateFile?: string
  data?: Record<string, unknown>
  separator?: string
  unique?: boolean
}

export type PlopPromptsFn<T = Record<string, unknown>> = (inquirer: any) => Promise<T>
export type PlopPromptsInput<T = Record<string, unknown>> = PlopPromptsFn<T> | object[]

export interface CommandConfig<TData = Record<string, unknown>> {
  name: string
  category: string
  description: string
  /** Shown below the title banner when the command runs. Use for onboarding hints, file list, or caveats. */
  help?: string
  prompts: PlopPromptsInput<TData>
  actions: ActionType[] | ((data: TData) => ActionType[])
}

export interface MetaOptions {
  commandsPath?: string
  configsPath?: string
  rootPath?: string
  nodePath?: string
  anchorScript?: string
}

export function configure(plop: NodePlopAPI, categories: Record<string, string>): void
export function defineCommand<TData = Record<string, unknown>>(plop: NodePlopAPI, config: CommandConfig<TData>): void

export function createAddActions(items: ActionFileItem[]): ActionType[]
export function createModifyActions(items: ModifyActionItem[]): ActionType[]
export function createAppendActions(items: AppendActionItem[]): ActionType[]

export function withTemplates(dir: string): (name: string) => string

export function toPascal(name: string, suffix?: string): string
export function toCamel(name: string, suffix?: string): string
export function toKebab(name: string): string
export function toSnake(name: string): string
export function parseList(str: string): string[]

export function registerHelpers(plop: NodePlopAPI): void
export function registerMeta(plop: NodePlopAPI, options?: MetaOptions): void

export function isDryRun(): boolean
