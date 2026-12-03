(() => {
  const STORAGE_KEYS = {
    enabled: 'ztu_ext_enabled',
    theme: 'ztu_ext_theme',
    density: 'ztu_ext_density',
    collapsed: 'ztu_ext_sidebar_collapsed',
    customTheme: 'ztu_ext_custom_theme',
    savedThemes: 'ztu_ext_saved_themes',
    fxOverride: 'ztu_ext_fx_override',
    uiPrefs: 'ztu_ext_ui_prefs',
    lastDarkState: 'ztu_ext_last_dark',
    lastLightState: 'ztu_ext_last_light'
  };

  const APPLIED_VAR_KEYS = [];

  const safeJsonParse = (raw, fallback) => {
    if (!raw || typeof raw !== 'string') return fallback;
    try {
      return JSON.parse(raw);
    } catch {
      return fallback;
    }
  };

  const ensureThemeFont = (fontId) => {
    const T = window.__ZTU_THEMES__;
    if (!T || !T.FONTS || !document.head) return;
    const font = T.FONTS[fontId];
    if (!font || !font.href) return;
    const id = `ztu-font-${font.id}`;
    if (document.getElementById(id)) return;
    if (!document.getElementById('ztu-gfonts-pre1')) {
      const pre1 = document.createElement('link');
      pre1.id = 'ztu-gfonts-pre1';
      pre1.rel = 'preconnect';
      pre1.href = 'https://fonts.googleapis.com';
      const pre2 = document.createElement('link');
      pre2.id = 'ztu-gfonts-pre2';
      pre2.rel = 'preconnect';
      pre2.href = 'https://fonts.gstatic.com';
      pre2.crossOrigin = 'anonymous';
      document.head.append(pre1, pre2);
    }
    const link = document.createElement('link');
    link.id = id;
    link.rel = 'stylesheet';
    link.href = font.href;
    document.head.appendChild(link);
  };

  const clearInlineVars = (root) => {
    while (APPLIED_VAR_KEYS.length) {
      root.style.removeProperty(APPLIED_VAR_KEYS.pop());
    }
    root.style.removeProperty('--ztu-bg-gradient');
    root.style.removeProperty('--ztu-bg-image');
    root.style.removeProperty('--ztu-bg-dim-color');
  };

  const applyPrefs = (prefs) => {
    const root = document.documentElement;
    const enabled = prefs.enabled !== false;
    root.setAttribute('data-ztu-enabled', enabled ? 'true' : 'false');
    root.setAttribute('data-ztu-theme-pref', prefs.theme || 'light');
    root.setAttribute('data-ztu-density', prefs.density === 'compact' ? 'compact' : 'comfortable');
    root.setAttribute('data-ztu-sidebar', prefs.collapsed ? 'collapsed' : 'expanded');
    const timeFormat = prefs.uiPrefs?.timeFormat === 'stacked' ? 'stacked' : 'inline';
    root.setAttribute('data-ztu-time-format', timeFormat);

    if (!enabled) {
      clearInlineVars(root);
      root.removeAttribute('data-ztu-preset');
      root.removeAttribute('data-ztu-fx');
      root.removeAttribute('data-ztu-glow');
      root.removeAttribute('data-ztu-glass');
      root.removeAttribute('data-ztu-has-bg');
      return;
    }

    const T = window.__ZTU_THEMES__;
    if (!T) {
      const dark = prefs.theme === 'dark' || (prefs.theme === 'system' && window.matchMedia?.('(prefers-color-scheme: dark)').matches);
      root.setAttribute('data-ztu-theme', dark ? 'dark' : 'light');
      return;
    }

    const config = T.buildActiveConfig(prefs);
    const vars = T.deriveCssVars(config);

    root.setAttribute('data-ztu-theme', config.mode);
    root.setAttribute('data-ztu-preset', config.isCustom ? 'custom' : config.presetId);
    root.setAttribute('data-ztu-fx', config.fx || 'none');
    root.setAttribute('data-ztu-fx-speed', String(config.fxSpeed ?? 1));
    root.setAttribute('data-ztu-fx-density', String(config.fxDensity ?? 100));
    root.setAttribute('data-ztu-glow', config.glow || 'none');
    root.setAttribute('data-ztu-glass', config.glass > 0 ? 'true' : 'false');
    root.setAttribute('data-ztu-has-bg', config.bgImage ? 'true' : 'false');
    root.setAttribute('data-ztu-bg-pattern', config.bgPattern || 'none');
    root.setAttribute('data-ztu-motion', config.uiMotion || 'smooth');

    clearInlineVars(root);
    Object.entries(vars).forEach(([k, v]) => {
      root.style.setProperty(k, v);
      APPLIED_VAR_KEYS.push(k);
    });

    if (config.bgGradient) {
      root.style.setProperty('--ztu-bg-gradient', config.bgGradient);
    } else {
      root.style.removeProperty('--ztu-bg-gradient');
    }

    root.style.setProperty('--ztu-bg-blur', `${config.bgBlur || 0}px`);
    root.style.setProperty('--ztu-bg-saturate', `${config.bgSaturate ?? 100}%`);
    root.style.setProperty('--ztu-bg-scale', String(((config.bgScale || 100) / 100).toFixed(2)));
    root.style.setProperty('--ztu-bg-pos', config.bgPos || 'center center');
    root.style.setProperty('--ztu-bg-vignette', String(((config.bgVignette || 0) / 100).toFixed(2)));

    if (config.bgImage) {
      const safeUrl = config.bgImage.replace(/["'()\\]/g, (ch) => encodeURIComponent(ch));
      root.style.setProperty('--ztu-bg-image', `url("${safeUrl}")`);
      const dimAlpha = (config.bgDim / 100).toFixed(2);
      root.style.setProperty('--ztu-bg-dim-color', T.rgba(config.colors.canvas, Number(dimAlpha)));
    } else {
      root.style.removeProperty('--ztu-bg-image');
      root.style.removeProperty('--ztu-bg-dim-color');
    }

    if (document.head) {
      ensureThemeFont(config.font);
    } else {
      document.addEventListener('DOMContentLoaded', () => ensureThemeFont(config.font), { once: true });
    }
  };

  const readLocal = () => {
    try {
      const enabledRaw = localStorage.getItem(STORAGE_KEYS.enabled);
      const fxRaw = localStorage.getItem(STORAGE_KEYS.fxOverride);
      return {
        enabled: enabledRaw === null ? true : enabledRaw !== 'false',
        theme: localStorage.getItem(STORAGE_KEYS.theme) || 'light',
        density: localStorage.getItem(STORAGE_KEYS.density) || 'comfortable',
        collapsed: localStorage.getItem(STORAGE_KEYS.collapsed) === 'true',
        customTheme: safeJsonParse(localStorage.getItem(STORAGE_KEYS.customTheme), null),
        savedThemes: safeJsonParse(localStorage.getItem(STORAGE_KEYS.savedThemes), []),
        fxOverride: fxRaw === null || fxRaw === '' ? null : fxRaw,
        uiPrefs: safeJsonParse(localStorage.getItem(STORAGE_KEYS.uiPrefs), {}),
        lastDarkState: safeJsonParse(localStorage.getItem(STORAGE_KEYS.lastDarkState), null),
        lastLightState: safeJsonParse(localStorage.getItem(STORAGE_KEYS.lastLightState), null)
      };
    } catch {
      return {
        enabled: true,
        theme: 'light',
        density: 'comfortable',
        collapsed: false,
        customTheme: null,
        savedThemes: [],
        fxOverride: null,
        uiPrefs: {},
        lastDarkState: null,
        lastLightState: null
      };
    }
  };

  const writeLocal = (prefs) => {
    try {
      if (typeof prefs.enabled === 'boolean') localStorage.setItem(STORAGE_KEYS.enabled, String(prefs.enabled));
      if (prefs.theme) localStorage.setItem(STORAGE_KEYS.theme, prefs.theme);
      if (prefs.density) localStorage.setItem(STORAGE_KEYS.density, prefs.density);
      if (typeof prefs.collapsed === 'boolean') localStorage.setItem(STORAGE_KEYS.collapsed, String(prefs.collapsed));
      if ('customTheme' in prefs) {
        if (prefs.customTheme) localStorage.setItem(STORAGE_KEYS.customTheme, JSON.stringify(prefs.customTheme));
        else localStorage.removeItem(STORAGE_KEYS.customTheme);
      }
      if (Array.isArray(prefs.savedThemes)) {
        localStorage.setItem(STORAGE_KEYS.savedThemes, JSON.stringify(prefs.savedThemes));
      }
      if ('fxOverride' in prefs) {
        if (prefs.fxOverride) localStorage.setItem(STORAGE_KEYS.fxOverride, String(prefs.fxOverride));
        else localStorage.removeItem(STORAGE_KEYS.fxOverride);
      }
      if (prefs.uiPrefs && typeof prefs.uiPrefs === 'object') {
        localStorage.setItem(STORAGE_KEYS.uiPrefs, JSON.stringify(prefs.uiPrefs));
      }
      if ('lastDarkState' in prefs) {
        if (prefs.lastDarkState) localStorage.setItem(STORAGE_KEYS.lastDarkState, JSON.stringify(prefs.lastDarkState));
        else localStorage.removeItem(STORAGE_KEYS.lastDarkState);
      }
      if ('lastLightState' in prefs) {
        if (prefs.lastLightState) localStorage.setItem(STORAGE_KEYS.lastLightState, JSON.stringify(prefs.lastLightState));
        else localStorage.removeItem(STORAGE_KEYS.lastLightState);
      }
    } catch {
      // Storage may be restricted in private frames.
    }
  };

  // Synchronous boot before first paint to prevent FOUC
  applyPrefs(readLocal());

  // Sync with extension storage
  const api = typeof browser !== 'undefined' && browser.storage ? browser : (typeof chrome !== 'undefined' && chrome.storage ? chrome : null);
  const storageGet = (keys, cb) => {
    if (!api?.storage?.local) return;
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

  const SYNC_KEYS = ['enabled', 'theme', 'density', 'collapsed', 'customTheme', 'savedThemes', 'fxOverride', 'uiPrefs', 'lastDarkState', 'lastLightState'];

  if (api && api.storage && api.storage.local) {
    storageGet(SYNC_KEYS, (stored) => {
      if (!stored) return;
      const local = readLocal();
      const merged = {
        enabled: typeof stored.enabled === 'boolean' ? stored.enabled : local.enabled,
        theme: stored.theme || local.theme,
        density: stored.density || local.density,
        collapsed: typeof stored.collapsed === 'boolean' ? stored.collapsed : local.collapsed,
        customTheme: 'customTheme' in stored ? stored.customTheme : local.customTheme,
        savedThemes: Array.isArray(stored.savedThemes) ? stored.savedThemes : local.savedThemes,
        fxOverride: 'fxOverride' in stored ? stored.fxOverride : local.fxOverride,
        uiPrefs: stored.uiPrefs && typeof stored.uiPrefs === 'object' ? stored.uiPrefs : local.uiPrefs,
        lastDarkState: 'lastDarkState' in stored ? stored.lastDarkState : local.lastDarkState,
        lastLightState: 'lastLightState' in stored ? stored.lastLightState : local.lastLightState
      };
      writeLocal(merged);
      applyPrefs(merged);
      document.dispatchEvent(new CustomEvent('ztu:prefs-changed', { detail: merged }));
    });

    if (api.storage.onChanged) {
      api.storage.onChanged.addListener((changes, area) => {
        try {
          if (area !== 'local' || !api.runtime?.id) return;
          const current = readLocal();
          let touched = false;
          SYNC_KEYS.forEach((k) => {
            if (changes[k]) {
              current[k] = changes[k].newValue;
              touched = true;
            }
          });
          if (!touched) return;
          writeLocal(current);
          applyPrefs(current);
          document.dispatchEvent(new CustomEvent('ztu:prefs-changed', { detail: current }));
        } catch {
          // Ignore invalidated extension context after extension reload.
        }
      });
    }
  }

  // React to OS color-scheme changes when theme preference is "system"
  if (window.matchMedia) {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const onMqChange = () => {
      const current = readLocal();
      if (current.theme === 'system') applyPrefs(current);
    };
    if (mq.addEventListener) mq.addEventListener('change', onMqChange);
  }

  window.__ZTU_PREFS__ = {
    read: readLocal,
    applyPreview(previewPrefs) {
      applyPrefs(previewPrefs);
    },
    save(patch) {
      const next = { ...readLocal(), ...patch };
      writeLocal(next);
      applyPrefs(next);
      try {
        if (api?.runtime?.id && api.storage?.local) {
          const p = api.storage.local.set(next);
          if (p && typeof p.catch === 'function') p.catch(() => {});
        }
      } catch {
        // Ignore invalidated extension context when tab wasn't refreshed after reload.
      }
      document.dispatchEvent(new CustomEvent('ztu:prefs-changed', { detail: next }));
      return next;
    }
  };
})();
