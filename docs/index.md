# Kireix Documentation

Kireix is a framework-agnostic theme engine for applications, documentation sites, component libraries, and static websites. It combines a validated theme registry, semantic CSS variables, light and dark appearances, safe lazy loading, persistence helpers, and SSR utilities without adding runtime dependencies.

## Start here

- [Getting started](./getting-started.md) — install Kireix and apply your first theme.
- [Core concepts](./core-concepts.md) — understand themes, appearances, modes, registries, and controllers.
- [Themes and presets](./themes.md) — use the included premium themes or build your own.
- [Design tokens](./design-tokens.md) — style an application with the generated CSS variables.
- [Production guide](./production.md) — recommended setup for stable applications.

## Integration guides

- [Vanilla JavaScript](./frameworks/vanilla.md)
- [Vue 3](./frameworks/vue.md)
- [React](./frameworks/react.md)
- [Server rendering and no-flash setup](./ssr.md)

## Advanced use

- [Registry](./registry.md)
- [Controller](./controller.md)
- [Plugins](./plugins.md)
- [Lazy loading](./lazy-loading.md)
- [Persistence](./persistence.md)
- [Package entry points](./package-exports.md)
- [API reference](./api-reference.md)

## Operations and support

- [Security model](./security.md)
- [Troubleshooting](./troubleshooting.md)
- [Versioning and compatibility](./versioning.md)

## Runtime support

Kireix publishes ESM, CommonJS, and TypeScript declarations. The package requires Node.js 20.11 or newer for installation and tooling. Browser code is emitted with an ES2018 target and has no runtime dependencies.
