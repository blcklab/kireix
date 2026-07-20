# Changelog

## 1.0.0

### Added

- Stable framework-agnostic theme plugin API version 1.
- Declaration-order-independent inheritance with cycle detection.
- Plugin ownership metadata, detailed fallback diagnostics, and plugin introspection.
- Transactional plugin replacement with descendant recomputation.
- Safe plugin unregistration with fallback protection.
- Complete lazy-loader contract validation and concurrent-load deduplication.
- Race-safe controller updates where the latest theme request wins.
- Reactive operating-system appearance updates and controller cleanup.
- Listener error isolation for registry and controller subscribers.
- Native browser `color-scheme` synchronization.
- Theme cleanup helpers.
- SSR style generation and a no-flash bootstrap helper.
- Optional SSR-safe local-storage preference adapter.
- Dedicated `core`, `catalog`, `presets`, `ssr`, and `persistence` exports.
- Packed-package consumer verification, browser-bundle verification, Publint, Are the Types Wrong, and bundle budgets.
- Condition-specific ESM and CommonJS declaration exports for reliable TypeScript resolution.
- Reproducible npm installs through a committed package lock and hardened Node 20/22 workflows.
- Expanded runtime, inheritance, race, listener, SSR, persistence, and contrast tests.
- Added complete production documentation with framework guides, API reference, deployment guidance, security practices, and automated documentation validation.

### Preserved

- Zero runtime dependencies.
- Twelve premium presets with independent light and dark variants.
- ESM, CommonJS, and TypeScript support.
- Compatibility with the original `0.1.0` registry, controller, and DOM helper usage.

## 0.1.0

- Added the framework-agnostic Kireix theme registry.
- Added transactional plugin registration and theme inheritance.
- Added allowlisted lazy plugin loaders.
- Added DOM/CSS-variable application helpers and a small controller API.
- Added twelve premium presets with coordinated light and dark variants.
- Added ESM, CommonJS, and TypeScript declaration builds.
- Added zero runtime dependencies.
