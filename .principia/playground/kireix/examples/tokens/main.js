export function run({ module }) {
  const {
    createKireix,
    createThemeRegistry,
    premiumThemePlugin,
    KIREIX_PREMIUM_THEME_IDS,
  } = module;

  const registry = createThemeRegistry();
  registry.register(premiumThemePlugin);

  const themeSelect = document.getElementById('kx-theme');
  const modeSelect = document.getElementById('kx-mode');
  const status = document.getElementById('kx-status');

  for (const id of KIREIX_PREMIUM_THEME_IDS) {
    const option = document.createElement('option');
    option.value = id;
    option.textContent = registry.get(id).label;
    themeSelect.append(option);
  }

  themeSelect.value = 'kireix-aurora';
  modeSelect.value = 'dark';

  const controller = createKireix({
    registry,
    target: document.documentElement,
    theme: themeSelect.value,
    mode: modeSelect.value,
    clearOnDestroy: true,
  });

  controller.apply();

  function reportError(error) {
    status.textContent = `Error: ${error.message ?? error}`;
  }

  const filter = document.getElementById('kx-filter');
  const tokenGrid = document.getElementById('kx-tokens');
  const names = [
    'canvas', 'surface', 'surface-subtle', 'surface-muted', 'surface-elevated',
    'text', 'text-secondary', 'text-muted', 'border', 'border-strong', 'focus',
    'accent', 'accent-hover', 'accent-soft', 'on-accent', 'success', 'warning',
    'danger', 'info', 'code-background', 'code-toolbar', 'code-border',
  ];

  function renderTokens() {
    const computed = getComputedStyle(document.documentElement);
    tokenGrid.replaceChildren();

    for (const name of names.filter(name => name.includes(filter.value.toLowerCase()))) {
      const variable = `--kireix-${name}`;
      const value = computed.getPropertyValue(variable).trim();
      const row = document.createElement('div');
      const swatch = document.createElement('div');
      const detail = document.createElement('div');
      const title = document.createElement('code');
      const text = document.createElement('p');

      row.className = 'kx-token';
      swatch.className = 'kx-swatch';
      swatch.style.backgroundColor = value;
      title.textContent = variable;
      text.textContent = value || 'Not defined';
      detail.append(title, text);
      row.append(swatch, detail);
      tokenGrid.append(row);
    }
  }

  filter.addEventListener('input', renderTokens);

  function refresh() {
    status.textContent = `${themeSelect.value} · ${modeSelect.value} · Kireix 1.0.1`;
    renderTokens();
    const theme = registry.get(themeSelect.value);
    const declarations = module.serializeThemeVariables(theme, modeSelect.value);
    document.getElementById('kx-css').textContent = declarations
      .split(';')
      .filter(Boolean)
      .map(declaration => `${declaration.trim()};`)
      .join('\n');
  }

  async function changeTheme() {
    try {
      await controller.setTheme(themeSelect.value);
      refresh();
    } catch (error) {
      reportError(error);
    }
  }

  function changeMode() {
    controller.setMode(modeSelect.value);
    refresh();
  }

  themeSelect.addEventListener('change', changeTheme);
  modeSelect.addEventListener('change', changeMode);
  refresh();

  return () => {
    themeSelect.removeEventListener('change', changeTheme);
    modeSelect.removeEventListener('change', changeMode);
    controller.destroy();
  };
}
