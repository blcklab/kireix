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

  const accent = document.getElementById('kx-accent');

  function buildPlugin(color) {
    // Choose contrasting black or white text using relative luminance.
    const channels = [1, 3, 5].map(offset => {
      const channel = parseInt(color.slice(offset, offset + 2), 16) / 255;
      return channel <= 0.04045
        ? channel / 12.92
        : ((channel + 0.055) / 1.055) ** 2.4;
    });
    const luminance = channels[0] * 0.2126
      + channels[1] * 0.7152
      + channels[2] * 0.0722;
    const tokens = {
      accent: color,
      accentHover: color,
      focus: color,
      onAccent: luminance > 0.179 ? '#000000' : '#ffffff',
    };

    return module.defineThemePlugin({
      apiVersion: 1,
      id: 'studio-brand-plugin',
      version: '1.0.1',
      themes: [{
        id: 'studio-brand',
        label: 'Studio Brand',
        extends: 'kireix',
        light: { tokens },
        dark: { tokens },
      }],
    });
  }

  accent.addEventListener('input', refresh);

  document.getElementById('kx-register').addEventListener('click', async () => {
    try {
      registry.register(buildPlugin(accent.value), {
        replace: registry.has('studio-brand'),
      });

      if (!Array.from(themeSelect.options).some(option => option.value === 'studio-brand')) {
        const option = document.createElement('option');
        option.value = 'studio-brand';
        option.textContent = 'Studio Brand';
        themeSelect.append(option);
      }

      themeSelect.value = 'studio-brand';
      await changeTheme();
    } catch (error) {
      reportError(error);
    }
  });

  function refresh() {
    status.textContent = `${themeSelect.value} · ${modeSelect.value} · Kireix 1.0.1`;
    document.getElementById('kx-definition').textContent = JSON.stringify(
      buildPlugin(accent.value), null, 2,
    );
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
