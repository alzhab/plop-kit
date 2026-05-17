# Changelog

## 1.0.0

Initial release.

### Added

- `defineCommand` — registers a plop generator with category prefix, `help` banner, and automatic dry-run wrapping
- `configure` — registers category labels used by `defineCommand`
- `createAddActions` / `createModifyActions` / `createAppendActions` — typed action helpers with template-file validation at call time
- `withTemplates` — resolves template names relative to a directory
- `toPascal` / `toCamel` / `toKebab` / `toSnake` / `parseList` — pure name-transform utilities
- `registerHelpers` — registers name utils + `toJS` / `toProps` as plop handlebars helpers (idempotent)
- `registerMeta` — registers meta generators under the `🔧 Meta` category
- `isDryRun` — detects `--dry-run` / `-n` / `--preview` flag
- **Dry-run mode** — every `defineCommand` generator shows what would be created/modified without writing to disk
- **Bypass args** — pass prompt answers via CLI flags for non-interactive usage
- **`gen-cli`** meta generator — bootstraps the full CLI folder in a new project
- **`gen-command`** meta generator — scaffolds a new command with index, actions, prompts and templates; optionally creates a new category
