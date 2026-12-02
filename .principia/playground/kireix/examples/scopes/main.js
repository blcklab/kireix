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

  const left = document.getElementById('kx-left');
  const right = document.getElementById('kx-right');
  const other = document.getElementById('kx-other');
  const otherMode = document.getElementById('kx-other-mode');

  for (const option of themeSelect.options) {
    other.append(option.cloneNode(true));
  }
  other.value = 'kireix-sakura';
  otherMode.value = 'light';

  function applyRight() {
    module.applyTheme(right, registry.get(other.value), otherMode.value);
  }

  other.addEventListener('change', applyRight);
  otherMode.addEventListener('change', applyRight);

  function refresh() {
    status.textContent = `${themeSelect.value} · ${modeSelect.value} · Kireix 1.0.1`;
    module.applyTheme(left, registry.get(themeSelect.value), modeSelect.value);
    applyRight();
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
