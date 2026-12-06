<p align="center">
 <img
  src="https://cdn.jsdelivr.net/gh/blcklab/kireix@master/docs/logo.png"
  alt="Kireix logo"
  width="110"
/>
</p>

# Kireix

<p align="left">
  <img src="https://img.shields.io/npm/v/@blcklab/kireix?style=flat-square" alt="npm version" />
  <img src="https://img.shields.io/npm/dm/@blcklab/kireix?style=flat-square" alt="downloads" />
  <img src="https://github.com/blcklab/kireix/actions/workflows/test.yml/badge.svg?style=flat-square" alt="tests" />
  <img src="https://img.shields.io/github/license/blcklab/kireix?style=flat-square" alt="license" />
</p>

Kireix gives your site light and dark themes through CSS variables. Pick one of 12 built-in themes or make your own. It works with plain JavaScript, Vue, and React and has zero runtime dependencies.

## Install

```bash
npm install @blcklab/kireix
```

## Apply a theme

```js
import { createKireix, createThemeRegistry, premiumThemePlugin } from '@blcklab/kireix'

const registry = createThemeRegistry()
registry.register(premiumThemePlugin)

const kireix = createKireix({ registry, theme: 'kireix-aurora', mode: 'system' })
kireix.apply()
```

Kireix sets variables on `<html>`. Use them in your CSS so the page follows the active theme.

```css
body {
  background: var(--kireix-canvas);
  color: var(--kireix-text);
  font-family: var(--kireix-font-sans);
}
```

## Read more

- Apply your first theme and switch it at runtime. [Getting started](https://github.com/blcklab/kireix/blob/master/docs/getting-started.md)
- Try the presets, tokens, and scoped themes. [Playground](https://github.com/blcklab/kireix/blob/master/docs/PRINCIPIA_PLAYGROUND.md)
- Find framework guides, server rendering, and the API. [Documentation](https://github.com/blcklab/kireix/blob/master/docs/index.md)

## License

[MIT](https://github.com/blcklab/kireix/blob/master/LICENSE)
