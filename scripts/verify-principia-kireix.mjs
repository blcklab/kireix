import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

// Run against a clean installation of the pinned package, not repository source.
const packageDir = resolve(process.argv[2] ?? 'node_modules/@blcklab/kireix');
const metadata = JSON.parse(await readFile(resolve(packageDir, 'package.json'), 'utf8'));
assert.equal(metadata.name, '@blcklab/kireix');
assert.equal(metadata.version, '1.0.1');

const api = await import(pathToFileURL(resolve(packageDir, 'dist/index.js')).href);
const required = [
  'createKireix', 'createThemeRegistry', 'defineThemePlugin',
  'applyTheme', 'serializeThemeVariables', 'createThemeStyle',
];

for (const name of required) {
  assert.equal(typeof api[name], 'function', `Missing export: ${name}`);
}

const registry = api.createThemeRegistry();
registry.register(api.premiumThemePlugin);
assert.equal(api.KIREIX_PREMIUM_THEME_IDS.length, 12);

for (const id of api.KIREIX_PREMIUM_THEME_IDS) {
  const theme = registry.get(id);
  assert.ok(theme, `Missing preset: ${id}`);

  for (const appearance of ['light', 'dark']) {
    const declarations = api.serializeThemeVariables(theme, appearance);
    assert.ok(declarations.includes('--kireix-canvas:'), `${id}: canvas`);
    assert.ok(declarations.includes('--kireix-accent:'), `${id}: accent`);
    assert.ok(api.createThemeStyle(theme, appearance).includes('--kireix-text:'));
  }
}

let loads = 0;
registry.registerLoader(['studio-lazy'], async () => {
  loads += 1;
  return api.defineThemePlugin({
    apiVersion: 1,
    id: 'studio-lazy-plugin',
    version: '1.0.1',
    themes: [{
      id: 'studio-lazy',
      label: 'Lazy Observatory',
      extends: 'kireix-midnight',
      light: { tokens: {} },
      dark: { tokens: {} },
    }],
  });
});

const results = await Promise.all([
  registry.ensure('studio-lazy'),
  registry.ensure('studio-lazy'),
]);
assert.ok(results.every(Boolean));
assert.equal(loads, 1);
assert.equal(await registry.ensure('studio-not-allowlisted'), undefined);

registry.register(api.defineThemePlugin({
  apiVersion: 1,
  id: 'studio-brand-plugin',
  version: '1.0.1',
  themes: [{
    id: 'studio-brand',
    label: 'Studio Brand',
    extends: 'kireix',
    light: { tokens: { accent: '#526bd6', accentHover: '#526bd6', focus: '#526bd6', onAccent: '#ffffff' } },
    dark: { tokens: { accent: '#526bd6', accentHover: '#526bd6', focus: '#526bd6', onAccent: '#ffffff' } },
  }],
}));
assert.ok(registry.get('studio-brand'));
console.log('Kireix 1.0.1: exports, 24 appearances, CSS, lazy loading and inherited plugin verified.');
