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

  let loadCount = 0;
  const log = document.getElementById('kx-log');
  const loadButton = document.getElementById('kx-load');

  registry.registerLoader(['studio-lazy'], async () => {
    loadCount += 1;
    // Simulate asynchronous module resolution without requesting a URL.
    await Promise.resolve();

    return module.defineThemePlugin({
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

  loadButton.addEventListener('click', async () => {
    loadButton.disabled = true;
    try {
      const [first, second] = await Promise.all([
        registry.ensure('studio-lazy'),
        registry.ensure('studio-lazy'),
      ]);

      if (!first || !second) {
        throw new Error('The allowlisted theme was not registered.');
      }

      if (!Array.from(themeSelect.options).some(option => option.value === 'studio-lazy')) {
        const option = document.createElement('option');
        option.value = 'studio-lazy';
        option.textContent = first.label;
        themeSelect.append(option);
      }

      themeSelect.value = 'studio-lazy';
      await changeTheme();
      log.textContent = `Two requests resolved. Loader calls: ${loadCount}.`;
    } catch (error) {
      reportError(error);
    } finally {
      loadButton.disabled = false;
      refresh();
    }
  });

  document.getElementById('kx-unknown').addEventListener('click', async () => {
    try {
      const result = await registry.ensure('studio-not-allowlisted');
      log.textContent = result === undefined
        ? 'Unknown ID returned undefined. No loader executed.'
        : 'Unexpected result: ' + JSON.stringify(result);
    } catch (error) {
      reportError(error);
    }
  });

  function refresh() {
    status.textContent = `${themeSelect.value} · ${modeSelect.value} · Kireix 1.0.1`;
    document.getElementById('kx-load-count').textContent = loadCount;
    document.getElementById('kx-registry-state').textContent = registry.has('studio-lazy')
      ? 'Registered'
      : 'Not loaded';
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
