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

  function refresh() {
    status.textContent = `${themeSelect.value} · ${modeSelect.value} · Kireix 1.0.1`;
    const gallery = document.getElementById('kx-gallery');
    gallery.replaceChildren();

    for (const id of KIREIX_PREMIUM_THEME_IDS) {
      const theme = registry.get(id);
      const card = document.createElement('article');
      const title = document.createElement('h3');
      const gradient = document.createElement('div');
      const button = document.createElement('button');

      card.className = 'kx-panel kx-stack';
      title.textContent = theme.label;
      gradient.className = 'kx-gradient';
      button.className = 'kx-primary';
      button.textContent = id === themeSelect.value ? 'Selected' : 'Use theme';
      button.disabled = id === themeSelect.value;
      button.addEventListener('click', () => {
        themeSelect.value = id;
        void changeTheme();
      });

      module.applyTheme(card, theme, modeSelect.value);
      card.append(title, gradient, button);
      gallery.append(card);
    }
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
