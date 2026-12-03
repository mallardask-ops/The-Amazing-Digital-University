(() => {
  const api = typeof browser !== 'undefined' && browser.storage ? browser : (typeof chrome !== 'undefined' && chrome.storage ? chrome : null);
  const T = window.__ZTU_THEMES__;

  const toggleEnabled = document.getElementById('toggle-enabled');
  const densityBtns = [...document.querySelectorAll('[data-density]')];
  const catTabs = [...document.querySelectorAll('.pop-cat-tab')];
  const presetGrid = document.getElementById('pop-preset-grid');
  const openStudioBtn = document.getElementById('btn-open-studio');

  let activeCat = 'anime';
  let currentState = { enabled: true, theme: 'light', density: 'comfortable', customTheme: null };

  const storageGet = (keys, cb) => {
    if (!api?.storage?.local) return cb({});
    let done = false;
    const finish = (res) => {
      if (done) return;
      done = true;
      cb(res || {});
    };
    try {
      const p = api.storage.local.get(keys, finish);
      if (p && typeof p.then === 'function') p.then(finish).catch(() => finish({}));
    } catch {
      finish({});
    }
  };

  const renderPresets = () => {
    if (!presetGrid || !T?.PRESETS) return;
    const activeTheme = currentState.customTheme?.enabled ? 'custom' : (currentState.theme || 'light');
    const list = T.PRESETS.filter((p) => p.category === activeCat);
    presetGrid.innerHTML = '';
    list.forEach((preset) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'pop-preset-btn';
      btn.setAttribute('aria-pressed', String(activeTheme === preset.id));
      btn.innerHTML = `
        <span class="pop-preset-dots">
          <span class="pop-preset-dot" style="background:${preset.colors.canvas}"></span>
          <span class="pop-preset-dot" style="background:${preset.colors.sidebarBg}"></span>
          <span class="pop-preset-dot" style="background:${preset.colors.accent}"></span>
          <span class="pop-preset-dot" style="background:${preset.colors.secondary}"></span>
        </span>
        <span class="pop-preset-name">${preset.name}</span>
      `;
      btn.addEventListener('click', () => {
        save({ theme: preset.id, customTheme: null, fxOverride: null });
      });
      presetGrid.appendChild(btn);
    });
  };

  const applyPopupTheme = (state) => {
    if (!T?.buildActiveConfig || !T?.deriveCssVars) return;
    const cfg = T.buildActiveConfig(state);
    const vars = T.deriveCssVars(cfg);
    const root = document.documentElement.style;
    root.setProperty('--p-bg', vars['--ztu-canvas']);
    root.setProperty('--p-surface', vars['--ztu-surface-solid']);
    root.setProperty('--p-ink', vars['--ztu-ink']);
    root.setProperty('--p-muted', vars['--ztu-ink-secondary']);
    root.setProperty('--p-blue', vars['--ztu-blue']);
    root.setProperty('--p-blue-deep', vars['--ztu-blue-deep']);
    root.setProperty('--p-on-accent', vars['--ztu-on-accent']);
    root.setProperty('--p-orange', vars['--ztu-orange']);
    root.setProperty('--p-border', vars['--ztu-border']);
    root.setProperty('--p-border-ctrl', vars['--ztu-border-control']);
    root.setProperty('--p-sidebar', vars['--ztu-sidebar-bg-solid']);
    root.setProperty('--p-sidebar-ink', vars['--ztu-sidebar-ink']);

    const badge = document.getElementById('pop-active-badge');
    if (badge) {
      badge.textContent = cfg.isCustom
        ? 'Власна тема'
        : (T.PRESET_MAP?.[cfg.presetId]?.name || cfg.presetId);
    }
  };

  const syncUI = (state) => {
    currentState = state;
    toggleEnabled.checked = state.enabled !== false;
    const density = state.density || 'comfortable';
    densityBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.density === density)));
    catTabs.forEach((t) => t.setAttribute('aria-selected', String(t.dataset.cat === activeCat)));
    applyPopupTheme(state);
    renderPresets();
  };

  const defaults = { enabled: true, theme: 'light', density: 'comfortable', customTheme: null, fxOverride: null };

  const load = () => {
    storageGet(['enabled', 'theme', 'density', 'customTheme', 'fxOverride'], (res) => {
      const merged = { ...defaults, ...(res || {}) };
      if (T?.PRESET_MAP?.[merged.theme]?.category) {
        activeCat = T.PRESET_MAP[merged.theme].category;
      }
      syncUI(merged);
    });
  };

  const save = (patch) => {
    storageGet(['enabled', 'theme', 'density', 'customTheme', 'fxOverride'], (res) => {
      const next = { ...defaults, ...(res || {}), ...patch };
      if (api?.storage?.local) api.storage.local.set(next);
      syncUI(next);
    });
  };

  toggleEnabled.addEventListener('change', () => save({ enabled: toggleEnabled.checked }));
  densityBtns.forEach((b) => b.addEventListener('click', () => save({ density: b.dataset.density })));
  catTabs.forEach((t) => t.addEventListener('click', () => {
    activeCat = t.dataset.cat;
    syncUI(currentState);
  }));

  if (openStudioBtn) {
    openStudioBtn.addEventListener('click', () => {
      if (!api?.tabs?.query) return;
      let handled = false;
      const onTabs = (tabs) => {
        if (handled) return;
        handled = true;
        const tab = tabs?.[0];
        const isCabinet = tab?.url && /^https:\/\/((new)?cabinet\.ztu\.edu\.ua|cabinet\.(kai|nau)\.edu\.ua)\//i.test(tab.url);
        if (isCabinet && api.tabs.sendMessage) {
          let msgDone = false;
          const finishMsg = (err) => {
            if (msgDone) return;
            msgDone = true;
            if (err || api.runtime?.lastError) {
              openStudioBtn.textContent = 'Оновіть вкладку кабінету (F5) і спробуйте ще раз';
              return;
            }
            window.close();
          };
          try {
            const p = api.tabs.sendMessage(tab.id, { type: 'ztu:open-studio' }, () => finishMsg(null));
            if (p && typeof p.then === 'function') p.then(() => finishMsg(null)).catch((e) => finishMsg(e));
          } catch (e) {
            finishMsg(e);
          }
        } else if (api.tabs.create) {
          api.tabs.create({ url: 'https://cabinet.ztu.edu.ua/student/individual-plan' });
          window.close();
        }
      };
      try {
        const p = api.tabs.query({ active: true, currentWindow: true }, onTabs);
        if (p && typeof p.then === 'function') p.then(onTabs).catch(() => {});
      } catch {}
    });
  }

  // GitHub release update check
  const updateBox = document.getElementById('pop-update');
  const updateVer = document.getElementById('pop-update-ver');
  const updateLink = document.getElementById('pop-update-link');
  const checkBtn = document.getElementById('btn-check-update');
  const versionLabel = document.getElementById('pop-version');

  const currentVer = api?.runtime?.getManifest?.()?.version || '';
  if (versionLabel && currentVer) {
    versionLabel.textContent = `Версія v${currentVer}`;
  }

  const renderUpdate = (info, manual) => {
    if (!info) return;
    if (info.available && updateBox && updateVer && updateLink) {
      updateBox.hidden = false;
      updateVer.textContent = `v${info.currentVersion} -> v${info.latestVersion}`;
      updateLink.href = info.url;
      if (versionLabel) versionLabel.textContent = `Доступна v${info.latestVersion}`;
    } else if (manual && versionLabel) {
      versionLabel.textContent = info.error
        ? 'Не вдалося перевірити оновлення'
        : `Встановлено актуальну версію v${info.currentVersion || currentVer}`;
    }
  };

  const requestUpdateCheck = (force) => {
    if (!api?.runtime?.sendMessage) return;
    if (force && checkBtn) checkBtn.disabled = true;
    let done = false;
    const finish = (info) => {
      if (done) return;
      done = true;
      if (checkBtn) checkBtn.disabled = false;
      renderUpdate(info, force);
    };
    try {
      const p = api.runtime.sendMessage({ type: 'ztu:check-update', force }, finish);
      if (p && typeof p.then === 'function') p.then(finish).catch(() => finish({ error: true }));
    } catch {
      finish({ error: true });
    }
  };

  if (checkBtn) {
    checkBtn.addEventListener('click', () => requestUpdateCheck(true));
  }

  load();
  requestUpdateCheck(false);

  // Adapt popup header and quick links when the active tab is KAI / NAU
  if (api?.tabs?.query) {
    const adaptForTab = (tabs) => {
      const url = tabs?.[0]?.url || '';
      const m = url.match(/^(https:\/\/cabinet\.(kai|nau)\.edu\.ua)\//i);
      if (!m) return;
      const origin = m[1];
      const h1 = document.querySelector('.pop-header h1');
      if (h1) h1.textContent = 'Київський авіаційний інститут';
      document.querySelectorAll('.pop-link[href]').forEach((a) => {
        a.href = a.href.replace(/^https:\/\/cabinet\.ztu\.edu\.ua/i, origin);
      });
    };
    try {
      const p = api.tabs.query({ active: true, currentWindow: true }, adaptForTab);
      if (p && typeof p.then === 'function') p.then(adaptForTab).catch(() => {});
    } catch {}
  }
})();
