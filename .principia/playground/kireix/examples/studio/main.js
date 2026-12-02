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

  const palette = document.getElementById('kx-palette');
  const tokens = ['canvas', 'surface', 'surface-muted', 'accent', 'success', 'warning'];

  function renderPalette() {
    const styles = getComputedStyle(document.documentElement);
    palette.replaceChildren();

    for (const token of tokens) {
      const item = document.createElement('div');
      const swatch = document.createElement('div');
      const label = document.createElement('p');
      const value = styles.getPropertyValue(`--kireix-${token}`).trim();

      swatch.className = 'kx-swatch';
      swatch.style.backgroundColor = value;
      label.className = 'kx-swatch-label';
      label.textContent = token;
      swatch.title = value;
      item.append(swatch, label);
      palette.append(item);
    }
  }

  const workspace = document.getElementById('kx-workspace');
  const message = document.getElementById('kx-message');

  document.getElementById('kx-action').addEventListener('click', () => {
    message.textContent = `${workspace.value || 'Workspace'} activated.`;
  });

  document.getElementById('kx-reset').addEventListener('click', () => {
    workspace.value = 'Observatory';
    message.textContent = 'Workspace name restored.';
  });

  function refresh() {
    status.textContent = `${themeSelect.value} · ${modeSelect.value} · Kireix 1.0.1`;
    renderPalette();
    document.getElementById('kx-count').textContent = registry.list().length;
    document.getElementById('kx-selected').textContent = registry.get(themeSelect.value).label;
    document.getElementById('kx-appearance').textContent = modeSelect.value;
    document.getElementById('kx-code').textContent = [
      `await controller.setTheme('${themeSelect.value}');`,
      `controller.setMode('${modeSelect.value}');`,
      '',
      '/* CSS: color: var(--kireix-text); */',
      '/* background: var(--kireix-canvas); */',
    ].join('\n');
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
