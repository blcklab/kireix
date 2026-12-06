# Changelog

## 1.0.1

- Published the 1.0 release as `1.0.1` on npm.

## 1.0.0

- Stabilized plugin API version 1. A theme can extend a parent declared later in the same plugin. The registry detects cycles, tracks which plugin owns each theme, and reports when it uses the fallback.
- Added plugin replacement and removal with inheritance checks. Lazy loaders share in-flight requests and verify that a plugin provides every promised theme.
- Made the latest theme request win when changes overlap. Controllers now follow system appearance changes, synchronize `color-scheme`, and can clean up the applied theme on destroy. Registry and controller subscribers can report listener errors.
- Added helpers for server-rendered CSS, applying a theme before hydration, and saving preferences to local storage.
- Added `core`, `catalog`, `presets`, `ssr`, and `persistence` imports with TypeScript declarations for ESM and CommonJS.
- Kept the 12 presets, zero runtime dependencies, and compatibility with the original registry, controller, and DOM helpers.

## 0.1.0

- Added the registry, theme inheritance, lazy plugin loading, and CSS variable helpers.
- Shipped 12 light and dark presets with ESM, CommonJS, and TypeScript support.
