# Kireix Playground

The interactive examples use the published `@blcklab/kireix@1.0.1` browser entry.
Start with **Theme Studio**, then explore the gallery, component states, tokens,
scoped themes, inherited themes, lazy registration, and SSR CSS.

Each example has its own readable `index.html`, `style.css`, and `main.js`.
CSS uses Kireix's semantic variables. JavaScript uses the injected package
namespace supplied by Principia, not a mock engine. No package source is changed.

## Verify before publishing

```sh
CHECK_DIR=$(mktemp -d)
npm install --prefix "$CHECK_DIR" --no-save --ignore-scripts @blcklab/kireix@1.0.1
node scripts/verify-principia-kireix.mjs "$CHECK_DIR/node_modules/@blcklab/kireix"
```

The preflight checks the pinned package version, exports, all preset appearances,
CSS generation, inherited registration, and lazy-loader deduplication. It does
not replace real browser acceptance. Open each example in Principia after pushing
and exercise the controls. The SSR example displays generated CSS without
executing bootstrap code; storage is not required in the opaque iframe.

## Portfolio screenshot

Open Theme Studio, choose Aurora / Dark, and expand the preview. Use the gallery
for an alternative showing all twelve presets. Test at narrow widths as well.
