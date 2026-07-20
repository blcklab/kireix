# Publishing Kireix

## Release checks

Use Node 20 or Node 22 and run:

```bash
npm ci
npm run check
```

The release check validates:

- Strict TypeScript source checking
- ES2018-compatible ESM and CommonJS builds
- Runtime, SSR, persistence, registry, and contrast tests
- Git tag and package-version consistency
- Publint package metadata checks
- Are the Types Wrong checks for ESM/CommonJS declarations
- A real packed-package ESM and CommonJS consumer
- TypeScript consumer compatibility
- Browser bundling from the installed tarball
- Explicit subpath exports
- Tree-shaken gzip budgets
- Final npm package contents

`package-lock.json` is committed so GitHub Actions can use reproducible `npm ci` installs.

## Publish `1.0.0`

```bash
git add .
git commit -m "release: kireix 1.0.0"
git tag v1.0.0
git push origin main --tags
```

The tag workflow uses the supplied Node 20 publishing pattern, runs `prepublishOnly`, verifies that the tag matches `package.json`, and publishes the public package with npm provenance.

Before pushing a release tag, configure the repository secret `NPM_TOKEN`. For stronger tokenless publishing later, the same workflow can be migrated to npm Trusted Publishing without changing the package build.
