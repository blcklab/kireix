# Compatibility

Kireix follows semantic versioning. Patch releases fix bugs, minor releases add compatible features, and major releases may change public APIs or supported environments. See the [changelog](../CHANGELOG.md) before upgrading.

## Theme plugins

Kireix 1.x uses plugin `apiVersion: 1`. The API version describes the plugin format and has its own numbering.

Treat theme IDs as part of your public API so saved preferences keep working. Add themes in minor releases, fix unintended color or metadata issues in patch releases, and use a new ID for a substantially different palette. Removing a theme ID or making an incompatible change to an extension should be a major release.

When upgrading an app, check both appearances, saved preferences, and any [lazy plugins](./lazy-loading.md) or [server rendering](./ssr.md) you use.

## Runtime support

The package requires Node.js 20.11 or later for installation and tooling. Its browser build targets ES2018. See [package entry points](./package-exports.md) for ESM, CommonJS, and TypeScript imports.
