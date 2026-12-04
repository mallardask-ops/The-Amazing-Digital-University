(() => {
  const clamp = (n, min, max) => Math.min(max, Math.max(min, n));

  const normalizeHex = (hex, fallback = '#224A98') => {
    if (typeof hex !== 'string') return fallback;
    let h = hex.trim();
    if (!h.startsWith('#')) h = '#' + h;
    if (/^#[0-9a-fA-F]{3}$/.test(h)) {
      h = '#' + h[1] + h[1] + h[2] + h[2] + h[3] + h[3];
    }
    return /^#[0-9a-fA-F]{6}$/.test(h) ? h.toUpperCase() : fallback;
  };

  const hexToRgb = (hex) => {
    const h = normalizeHex(hex);
    return {
      r: parseInt(h.slice(1, 3), 16),
      g: parseInt(h.slice(3, 5), 16),
      b: parseInt(h.slice(5, 7), 16)
    };
  };

  const rgbToHex = (r, g, b) =>
    '#' + [r, g, b].map((v) => clamp(Math.round(v), 0, 255).toString(16).padStart(2, '0')).join('').toUpperCase();

  const rgba = (hex, alpha) => {
    const { r, g, b } = hexToRgb(hex);
    return `rgba(${r}, ${g}, ${b}, ${clamp(alpha, 0, 1)})`;
  };

  const mix = (hexA, hexB, weightB = 0.5) => {
    const a = hexToRgb(hexA);
    const b = hexToRgb(hexB);
    const w = clamp(weightB, 0, 1);
    return rgbToHex(
      a.r + (b.r - a.r) * w,
      a.g + (b.g - a.g) * w,
      a.b + (b.b - a.b) * w
    );
  };

  const luminance = (hex) => {
    const { r, g, b } = hexToRgb(hex);
    const lin = [r, g, b].map((c) => {
      const s = c / 255;
      return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * lin[0] + 0.7152 * lin[1] + 0.0722 * lin[2];
  };

  const contrastRatio = (hexA, hexB) => {
    const l1 = luminance(hexA);
    const l2 = luminance(hexB);
    const bright = Math.max(l1, l2);
    const dark = Math.min(l1, l2);
    return (bright + 0.05) / (dark + 0.05);
  };

  const isColorDark = (hex) => luminance(hex) < 0.36;

  const bestTextOn = (bgHex) => {
    const cWhite = contrastRatio(bgHex, '#FFFFFF');
    const cDark = contrastRatio(bgHex, '#141D2E');
    return cWhite >= cDark ? '#FFFFFF' : '#141D2E';
  };

  const hslToHex = (h, s, l) => {
    const ss = clamp(s, 0, 100) / 100;
    const ll = clamp(l, 0, 100) / 100;
    const k = (n) => (n + h / 30) % 12;
    const a = ss * Math.min(ll, 1 - ll);
    const f = (n) => ll - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
    return rgbToHex(f(0) * 255, f(8) * 255, f(4) * 255);
  };

  const FONTS = {
    montserrat: {
      id: 'montserrat',
      name: 'Montserrat (Стандарт)',
      stack: '"Montserrat", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
      href: 'https://fonts.googleapis.com/css2?family=Montserrat:wght@400;500;600;700&display=swap'
    },
    nunito: {
      id: 'nunito',
      name: 'Nunito (М’який аніме)',
      stack: '"Nunito", "Montserrat", -apple-system, BlinkMacSystemFont, sans-serif',
      href: 'https://fonts.googleapis.com/css2?family=Nunito:wght@400;600;700;800&display=swap'
    },
    comfortaa: {
      id: 'comfortaa',
      name: 'Comfortaa (Округлий)',
      stack: '"Comfortaa", "Montserrat", -apple-system, BlinkMacSystemFont, sans-serif',
      href: 'https://fonts.googleapis.com/css2?family=Comfortaa:wght@400;500;600;700&display=swap'
    },
    jetbrains: {
      id: 'jetbrains',
      name: 'JetBrains Mono (Кібер)',
      stack: '"JetBrains Mono", "Consolas", monospace',
      href: 'https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600;700&display=swap'
    },
    system: {
      id: 'system',
      name: 'Системний шрифт',
      stack: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
      href: ''
    }
  };

  const PRESETS = [
    // --- CLASSIC PRESETS ---
    {
      id: 'light',
      name: 'Політехніка Світла',
      category: 'classic',
      mode: 'light',
      fx: 'none',
      glow: 'none',
      glass: 0,
      radius: 12,
      font: 'montserrat',
      bgGradient: '',
      colors: {
        canvas: '#F4F6FA',
        surface: '#FFFFFF',
        sidebarBg: '#162E63',
        accent: '#224A98',
        secondary: '#EE781C',
        ink: '#141D2E',
        inkSecondary: '#4B5870',
        border: '#D8E0EC',
        success: '#4CAD3B',
        danger: '#E53E23'
      }
    },
    {
      id: 'dark',
      name: 'Політехніка Темна',
      category: 'classic',
      mode: 'dark',
      fx: 'none',
      glow: 'none',
      glass: 0,
      radius: 12,
      font: 'montserrat',
      bgGradient: '',
      colors: {
        canvas: '#0E1420',
        surface: '#151E30',
        sidebarBg: '#0B1220',
        accent: '#7FA7FF',
        secondary: '#F59445',
        ink: '#EEF2F9',
        inkSecondary: '#BAC6DA',
        border: '#25334F',
        success: '#6FD060',
        danger: '#FF7966'
      }
    },
    {
      id: 'system',
      name: 'Системна (Авто)',
      category: 'classic',
      mode: 'system',
      fx: 'none',
      glow: 'none',
      glass: 0,
      radius: 12,
      font: 'montserrat',
      bgGradient: '',
      colors: {
        canvas: '#F4F6FA',
        surface: '#FFFFFF',
        sidebarBg: '#162E63',
        accent: '#224A98',
        secondary: '#EE781C',
        ink: '#141D2E',
        inkSecondary: '#4B5870',
        border: '#D8E0EC',
        success: '#4CAD3B',
        danger: '#E53E23'
      }
    },
    {
      id: 'oled',
      name: 'AMOLED Чорна',
      category: 'classic',
      mode: 'dark',
      fx: 'none',
      glow: 'subtle',
      glass: 0,
      radius: 12,
      font: 'montserrat',
      bgGradient: '',
      colors: {
        canvas: '#000000',
        surface: '#0C0E14',
        sidebarBg: '#050609',
        accent: '#5B9BFF',
        secondary: '#FF9E44',
        ink: '#F5F7FA',
        inkSecondary: '#A8B3C5',
        border: '#1E2430',
        success: '#4ADE80',
        danger: '#FB7185'
      }
    },
    {
      id: 'nord',
      name: 'Nord Frost',
      category: 'classic',
      mode: 'dark',
      fx: 'snow',
      glow: 'none',
      glass: 4,
      radius: 12,
      font: 'montserrat',
      bgGradient: 'radial-gradient(circle at 85% 10%, rgba(136,192,208,0.12), transparent 45%)',
      colors: {
        canvas: '#242933',
        surface: '#2E3440',
        sidebarBg: '#1E222A',
        accent: '#88C0D0',
        secondary: '#EBCB8B',
        ink: '#ECEFF4',
        inkSecondary: '#B8C2D4',
        border: '#3B4252',
        success: '#A3BE8C',
        danger: '#BF616A'
      }
    },
    {
      id: 'catppuccin',
      name: 'Catppuccin Mocha',
      category: 'classic',
      mode: 'dark',
      fx: 'none',
      glow: 'subtle',
      glass: 4,
      radius: 14,
      font: 'nunito',
      bgGradient: 'radial-gradient(circle at 80% 0%, rgba(203,166,247,0.12), transparent 50%)',
      colors: {
        canvas: '#181825',
        surface: '#1E1E2E',
        sidebarBg: '#11111B',
        accent: '#CBA6F7',
        secondary: '#FAB387',
        ink: '#CDD6F4',
        inkSecondary: '#A6ADC8',
        border: '#313244',
        success: '#A6E3A1',
        danger: '#F38BA8'
      }
    },
    {
      id: 'dracula',
      name: 'Dracula',
      category: 'classic',
      mode: 'dark',
      fx: 'none',
      glow: 'subtle',
      glass: 0,
      radius: 12,
      font: 'montserrat',
      bgGradient: '',
      colors: {
        canvas: '#21222C',
        surface: '#282A36',
        sidebarBg: '#191A21',
        accent: '#BD93F9',
        secondary: '#FF79C6',
        ink: '#F8F8F2',
        inkSecondary: '#B8C0E0',
        border: '#44475A',
        success: '#50FA7B',
        danger: '#FF5555'
      }
    },
    {
      id: 'emerald',
      name: 'Смарагдовий ліс',
      category: 'classic',
      mode: 'dark',
      fx: 'none',
      glow: 'subtle',
      glass: 4,
      radius: 12,
      font: 'montserrat',
      bgGradient: 'radial-gradient(circle at 90% 10%, rgba(52,211,153,0.11), transparent 45%)',
      colors: {
        canvas: '#0A1412',
        surface: '#11201C',
        sidebarBg: '#07100E',
        accent: '#34D399',
        secondary: '#FBBF24',
        ink: '#ECFDF5',
        inkSecondary: '#A7C7BC',
        border: '#1E3831',
        success: '#4ADE80',
        danger: '#F87171'
      }
    },
    {
      id: 'tokyo-night',
      name: 'Tokyo Night (Dev)',
      category: 'classic',
      mode: 'dark',
      fx: 'none',
      glow: 'subtle',
      glass: 4,
      radius: 12,
      font: 'jetbrains',
      bgGradient: 'radial-gradient(circle at 82% 14%, rgba(122,162,247,0.14), transparent 48%)',
      colors: {
        canvas: '#16161E',
        surface: '#1A1B26',
        sidebarBg: '#13141C',
        accent: '#7AA2F7',
        secondary: '#BB9AF7',
        ink: '#E2E8FF',
        inkSecondary: '#A9B1D6',
        border: '#292E42',
        success: '#9ECE6A',
        danger: '#F7768E'
      }
    },
    {
      id: 'gruvbox',
      name: 'Gruvbox Тепла',
      category: 'classic',
      mode: 'dark',
      fx: 'none',
      glow: 'none',
      glass: 0,
      radius: 10,
      font: 'montserrat',
      bgGradient: '',
      colors: {
        canvas: '#1D2021',
        surface: '#282828',
        sidebarBg: '#161819',
        accent: '#FABD2F',
        secondary: '#FE8019',
        ink: '#FBF1C7',
        inkSecondary: '#D5C4A1',
        border: '#3C3836',
        success: '#B8BB26',
        danger: '#FB4934'
      }
    },
    {
      id: 'rose-pine',
      name: 'Rosé Pine',
      category: 'classic',
      mode: 'dark',
      fx: 'none',
      glow: 'subtle',
      glass: 6,
      radius: 14,
      font: 'nunito',
      bgGradient: 'radial-gradient(circle at 80% 10%, rgba(235,188,186,0.14), transparent 48%)',
      colors: {
        canvas: '#191724',
        surface: '#1F1D2E',
        sidebarBg: '#14121E',
        accent: '#EBBCBA',
        secondary: '#C4A7E7',
        ink: '#E0DEF4',
        inkSecondary: '#B2AECB',
        border: '#312E47',
        success: '#9CCFD8',
        danger: '#EB6F92'
      }
    },
    {
      id: 'solarized-light',
      name: 'Solarized Світла',
      category: 'classic',
      mode: 'light',
      fx: 'none',
      glow: 'none',
      glass: 0,
      radius: 10,
      font: 'montserrat',
      bgGradient: '',
      colors: {
        canvas: '#F5EFE0',
        surface: '#FDF6E3',
        sidebarBg: '#073642',
        accent: '#268BD2',
        secondary: '#CB4B16',
        ink: '#1E3138',
        inkSecondary: '#586E75',
        border: '#DDD5C0',
        success: '#2AA198',
        danger: '#DC322F'
      }
    },
    {
      id: 'latte',
      name: 'Catppuccin Latte',
      category: 'classic',
      mode: 'light',
      fx: 'none',
      glow: 'none',
      glass: 4,
      radius: 14,
      font: 'nunito',
      bgGradient: 'radial-gradient(circle at 85% 15%, rgba(136,57,239,0.10), transparent 48%)',
      colors: {
        canvas: '#EFF1F5',
        surface: '#FFFFFF',
        sidebarBg: '#302D41',
        accent: '#8839EF',
        secondary: '#FE640B',
        ink: '#24273A',
        inkSecondary: '#5C5F77',
        border: '#CCD0DA',
        success: '#40A02B',
        danger: '#D20F39'
      }
    },
    {
      id: 'synthwave',
      name: 'Synthwave 84',
      category: 'classic',
      mode: 'dark',
      fx: 'rain',
      glow: 'vibrant',
      glass: 8,
      radius: 10,
      font: 'jetbrains',
      bgGradient: 'radial-gradient(circle at 85% 10%, rgba(255,126,219,0.22), transparent 45%), radial-gradient(circle at 15% 88%, rgba(54,249,246,0.14), transparent 48%)',
      colors: {
        canvas: '#1A132B',
        surface: '#241B3B',
        sidebarBg: '#140E23',
        accent: '#FF7EDB',
        secondary: '#36F9F6',
        ink: '#FFF2FD',
        inkSecondary: '#CBB8E6',
        border: '#3F3063',
        success: '#72F1B8',
        danger: '#FE4450'
      }
    },
    {
      id: 'ocean-deep',
      name: 'Глибокий Океан',
      category: 'classic',
      mode: 'dark',
      fx: 'bubbles',
      glow: 'subtle',
      glass: 8,
      radius: 14,
      font: 'montserrat',
      bgGradient: 'radial-gradient(circle at 80% 10%, rgba(34,211,238,0.16), transparent 50%)',
      colors: {
        canvas: '#06131F',
        surface: '#0B1E30',
        sidebarBg: '#040D16',
        accent: '#22D3EE',
        secondary: '#38BDF8',
        ink: '#ECFEFF',
        inkSecondary: '#9CC7DA',
        border: '#163550',
        success: '#34D399',
        danger: '#FB7185'
      }
    },
    {
      id: 'coffee-cream',
      name: 'Кава з молоком',
      category: 'classic',
      mode: 'dark',
      fx: 'none',
      glow: 'none',
      glass: 0,
      radius: 12,
      font: 'nunito',
      bgGradient: 'radial-gradient(circle at 85% 12%, rgba(212,163,115,0.12), transparent 48%)',
      colors: {
        canvas: '#171210',
        surface: '#221A17',
        sidebarBg: '#120D0B',
        accent: '#E0B080',
        secondary: '#E9C46A',
        ink: '#F8EFE6',
        inkSecondary: '#C7B5A7',
        border: '#382B25',
        success: '#8AB17D',
        danger: '#E76F51'
      }
    },
    {
      id: 'matcha-light',
      name: 'Матча Латте (Світла)',
      category: 'classic',
      mode: 'light',
      fx: 'fireflies',
      glow: 'none',
      glass: 4,
      radius: 14,
      font: 'nunito',
      bgGradient: 'radial-gradient(circle at 86% 14%, rgba(132,186,120,0.22), transparent 50%)',
      colors: {
        canvas: '#F3F7EE',
        surface: '#FFFFFF',
        sidebarBg: '#233B27',
        accent: '#3F7D4C',
        secondary: '#D97706',
        ink: '#1A291D',
        inkSecondary: '#526656',
        border: '#D5E2CC',
        success: '#2E8B57',
        danger: '#D93B3B'
      }
    },
    {
      id: 'lavender-dream',
      name: 'Лавандовий Сон',
      category: 'classic',
      mode: 'light',
      fx: 'bubbles',
      glow: 'subtle',
      glass: 6,
      radius: 16,
      font: 'comfortaa',
      bgGradient: 'radial-gradient(circle at 18% 16%, rgba(167,139,250,0.22), transparent 48%), radial-gradient(circle at 86% 82%, rgba(244,114,182,0.18), transparent 48%)',
      colors: {
        canvas: '#F6F3FF',
        surface: '#FFFFFF',
        sidebarBg: '#2E1F54',
        accent: '#7C3AED',
        secondary: '#EC4899',
        ink: '#201538',
        inkSecondary: '#5E4D80',
        border: '#E1D6FA',
        success: '#16A34A',
        danger: '#E11D48'
      }
    },
    {
      id: 'royal-gold',
      name: 'Чорне Золото (Luxury)',
      category: 'classic',
      mode: 'dark',
      fx: 'stars',
      glow: 'subtle',
      glass: 4,
      radius: 10,
      font: 'montserrat',
      bgGradient: 'radial-gradient(circle at 84% 12%, rgba(245,196,81,0.16), transparent 48%)',
      colors: {
        canvas: '#0A0907',
        surface: '#14120E',
        sidebarBg: '#070605',
        accent: '#F5C451',
        secondary: '#F59E0B',
        ink: '#FAF5E8',
        inkSecondary: '#C8BDA3',
        border: '#302A1D',
        success: '#4ADE80',
        danger: '#F87171'
      }
    },
    {
      id: 'arctic-ice',
      name: 'Арктичний Лід',
      category: 'classic',
      mode: 'light',
      fx: 'snow',
      glow: 'none',
      glass: 8,
      radius: 14,
      font: 'montserrat',
      bgGradient: 'radial-gradient(circle at 82% 14%, rgba(56,189,248,0.20), transparent 50%)',
      colors: {
        canvas: '#EFF6FC',
        surface: '#FFFFFF',
        sidebarBg: '#0F2B46',
        accent: '#0284C7',
        secondary: '#0D9488',
        ink: '#0F2233',
        inkSecondary: '#4B667D',
        border: '#CFE0EE',
        success: '#0F9D58',
        danger: '#DC2626'
      }
    },

    // --- ANIME PRESETS ---
    {
      id: 'sakura-light',
      name: 'Сакура (Світла)',
      category: 'anime',
      mode: 'light',
      fx: 'sakura',
      glow: 'subtle',
      glass: 8,
      radius: 16,
      font: 'nunito',
      bgGradient: 'radial-gradient(circle at 15% 15%, rgba(255,183,206,0.38), transparent 48%), radial-gradient(circle at 88% 82%, rgba(255,214,229,0.45), transparent 52%)',
      colors: {
        canvas: '#FFF5F8',
        surface: '#FFFFFF',
        sidebarBg: '#5C223B',
        accent: '#E0487B',
        secondary: '#FF9A5C',
        ink: '#2D1623',
        inkSecondary: '#734B60',
        border: '#F3D0DE',
        success: '#2EA66F',
        danger: '#E5485B'
      }
    },
    {
      id: 'sakura-night',
      name: 'Нічна Сакура',
      category: 'anime',
      mode: 'dark',
      fx: 'sakura',
      glow: 'vibrant',
      glass: 10,
      radius: 16,
      font: 'nunito',
      bgGradient: 'radial-gradient(circle at 20% 10%, rgba(255,126,179,0.18), transparent 46%), radial-gradient(circle at 85% 90%, rgba(167,139,250,0.18), transparent 52%)',
      colors: {
        canvas: '#161020',
        surface: '#21182F',
        sidebarBg: '#120B1B',
        accent: '#FF7EB3',
        secondary: '#C084FC',
        ink: '#FDF2F8',
        inkSecondary: '#D4B8CE',
        border: '#3A2A52',
        success: '#6EE7B7',
        danger: '#FB7185'
      }
    },
    {
      id: 'cyber-tokyo',
      name: 'Неоновий Токіо',
      category: 'anime',
      mode: 'dark',
      fx: 'rain',
      glow: 'vibrant',
      glass: 8,
      radius: 10,
      font: 'jetbrains',
      bgGradient: 'radial-gradient(circle at 85% 12%, rgba(255,42,133,0.18), transparent 44%), radial-gradient(circle at 12% 85%, rgba(0,240,255,0.14), transparent 48%)',
      colors: {
        canvas: '#0B0914',
        surface: '#141126',
        sidebarBg: '#090711',
        accent: '#00E5FF',
        secondary: '#FF2A85',
        ink: '#F4F7FF',
        inkSecondary: '#AEB8D9',
        border: '#2B2450',
        success: '#39FF88',
        danger: '#FF3864'
      }
    },
    {
      id: 'evangelion',
      name: 'EVA-01 (Євангеліон)',
      category: 'anime',
      mode: 'dark',
      fx: 'stars',
      glow: 'vibrant',
      glass: 4,
      radius: 8,
      font: 'jetbrains',
      bgGradient: 'radial-gradient(circle at 88% 15%, rgba(124,58,237,0.22), transparent 46%), radial-gradient(circle at 15% 88%, rgba(132,255,58,0.11), transparent 45%)',
      colors: {
        canvas: '#120C1E',
        surface: '#1C142E',
        sidebarBg: '#0D0817',
        accent: '#84FF3A',
        secondary: '#FF7A00',
        ink: '#F3EEFF',
        inkSecondary: '#BEB0DC',
        border: '#362659',
        success: '#84FF3A',
        danger: '#FF4757'
      }
    },
    {
      id: 'miku',
      name: 'Hatsune Miku',
      category: 'anime',
      mode: 'dark',
      fx: 'stars',
      glow: 'vibrant',
      glass: 8,
      radius: 14,
      font: 'nunito',
      bgGradient: 'radial-gradient(circle at 82% 14%, rgba(57,197,187,0.2), transparent 48%), radial-gradient(circle at 15% 88%, rgba(255,92,168,0.15), transparent 46%)',
      colors: {
        canvas: '#0D171C',
        surface: '#14232A',
        sidebarBg: '#091115',
        accent: '#39C5BB',
        secondary: '#FF5CA8',
        ink: '#EEFCFB',
        inkSecondary: '#A8CED1',
        border: '#223D47',
        success: '#4ADE80',
        danger: '#FF5C8D'
      }
    },
    {
      id: 'ghibli',
      name: 'Ghibli Ліс',
      category: 'anime',
      mode: 'light',
      fx: 'fireflies',
      glow: 'subtle',
      glass: 4,
      radius: 14,
      font: 'nunito',
      bgGradient: 'radial-gradient(circle at 85% 15%, rgba(167,201,147,0.32), transparent 50%), radial-gradient(circle at 10% 85%, rgba(242,204,143,0.28), transparent 48%)',
      colors: {
        canvas: '#F6F3EA',
        surface: '#FFFDF8',
        sidebarBg: '#2B463C',
        accent: '#3E7B5E',
        secondary: '#D97742',
        ink: '#1F2B24',
        inkSecondary: '#58695E',
        border: '#DDD5C4',
        success: '#3E8E5A',
        danger: '#D14949'
      }
    },
    {
      id: 'your-name',
      name: 'Твоє Ім’я (Сутінки)',
      category: 'anime',
      mode: 'dark',
      fx: 'aurora',
      glow: 'vibrant',
      glass: 10,
      radius: 16,
      font: 'nunito',
      bgGradient: 'linear-gradient(155deg, rgba(30,41,82,0.55) 0%, rgba(17,24,48,0.4) 55%, rgba(244,114,182,0.16) 100%)',
      colors: {
        canvas: '#10162B',
        surface: '#192240',
        sidebarBg: '#0C1022',
        accent: '#7DD3FC',
        secondary: '#FB7185',
        ink: '#F3F7FF',
        inkSecondary: '#B5C5E6',
        border: '#2B3A67',
        success: '#6EE7B7',
        danger: '#FB7185'
      }
    },
    {
      id: 'akatsuki',
      name: 'Акацукі (Crimson)',
      category: 'anime',
      mode: 'dark',
      fx: 'stars',
      glow: 'vibrant',
      glass: 4,
      radius: 10,
      font: 'montserrat',
      bgGradient: 'radial-gradient(circle at 86% 12%, rgba(230,57,70,0.22), transparent 48%)',
      colors: {
        canvas: '#0D0B0E',
        surface: '#171319',
        sidebarBg: '#09070A',
        accent: '#EF4444',
        secondary: '#F59E0B',
        ink: '#F7F3F5',
        inkSecondary: '#C2B3BA',
        border: '#33232B',
        success: '#4ADE80',
        danger: '#FF4D6D'
      }
    },
    {
      id: 'zero-two',
      name: 'Zero Two (Darling)',
      category: 'anime',
      mode: 'dark',
      fx: 'sakura',
      glow: 'vibrant',
      glass: 8,
      radius: 14,
      font: 'nunito',
      bgGradient: 'radial-gradient(circle at 84% 14%, rgba(255,77,141,0.22), transparent 46%), radial-gradient(circle at 14% 86%, rgba(125,226,255,0.14), transparent 48%)',
      colors: {
        canvas: '#120C14',
        surface: '#1D1420',
        sidebarBg: '#0D080F',
        accent: '#FF4D8D',
        secondary: '#7DE2FF',
        ink: '#FFF1F6',
        inkSecondary: '#D4B3C2',
        border: '#3A253F',
        success: '#6EE7B7',
        danger: '#FF3864'
      }
    },
    {
      id: 'gojo',
      name: 'Gojo Hollow (JJK)',
      category: 'anime',
      mode: 'dark',
      fx: 'stars',
      glow: 'vibrant',
      glass: 10,
      radius: 14,
      font: 'nunito',
      bgGradient: 'radial-gradient(circle at 82% 14%, rgba(56,189,248,0.20), transparent 46%), radial-gradient(circle at 18% 85%, rgba(192,132,252,0.20), transparent 48%)',
      colors: {
        canvas: '#0A0D1C',
        surface: '#121830',
        sidebarBg: '#070A16',
        accent: '#38BDF8',
        secondary: '#C084FC',
        ink: '#F0F7FF',
        inkSecondary: '#B2C4E6',
        border: '#243159',
        success: '#4ADE80',
        danger: '#FB7185'
      }
    },
    {
      id: 'demon-slayer',
      name: 'Клинок (Танджіро)',
      category: 'anime',
      mode: 'dark',
      fx: 'fireflies',
      glow: 'vibrant',
      glass: 6,
      radius: 10,
      font: 'montserrat',
      bgGradient: 'radial-gradient(circle at 86% 12%, rgba(16,185,129,0.20), transparent 46%), radial-gradient(circle at 12% 88%, rgba(249,115,22,0.16), transparent 46%)',
      colors: {
        canvas: '#091210',
        surface: '#11211C',
        sidebarBg: '#060D0B',
        accent: '#10B981',
        secondary: '#F97316',
        ink: '#ECFDF5',
        inkSecondary: '#A8CFC0',
        border: '#1F3B32',
        success: '#34D399',
        danger: '#F43F5E'
      }
    },
    {
      id: 'chainsaw',
      name: 'Chainsaw Man (Почіта)',
      category: 'anime',
      mode: 'dark',
      fx: 'rain',
      glow: 'vibrant',
      glass: 4,
      radius: 8,
      font: 'jetbrains',
      bgGradient: 'radial-gradient(circle at 85% 15%, rgba(255,107,26,0.22), transparent 48%)',
      colors: {
        canvas: '#121011',
        surface: '#1C181A',
        sidebarBg: '#0D0B0C',
        accent: '#FF7B29',
        secondary: '#F43F5E',
        ink: '#FDF5F2',
        inkSecondary: '#CBB9B4',
        border: '#382B2D',
        success: '#4ADE80',
        danger: '#FF3B5C'
      }
    },
    {
      id: 'solo-leveling',
      name: 'Solo Leveling (Монарх)',
      category: 'anime',
      mode: 'dark',
      fx: 'aurora',
      glow: 'vibrant',
      glass: 10,
      radius: 12,
      font: 'jetbrains',
      bgGradient: 'radial-gradient(circle at 82% 12%, rgba(168,85,247,0.24), transparent 48%), radial-gradient(circle at 15% 86%, rgba(59,130,246,0.18), transparent 48%)',
      colors: {
        canvas: '#080812',
        surface: '#111124',
        sidebarBg: '#05050C',
        accent: '#A855F7',
        secondary: '#60A5FA',
        ink: '#F5F3FF',
        inkSecondary: '#B9B4DC',
        border: '#27244D',
        success: '#4ADE80',
        danger: '#FB7185'
      }
    },
    {
      id: 'frieren',
      name: 'Фрірен (Зоряна Ніч)',
      category: 'anime',
      mode: 'dark',
      fx: 'stars',
      glow: 'subtle',
      glass: 10,
      radius: 16,
      font: 'nunito',
      bgGradient: 'radial-gradient(circle at 20% 15%, rgba(147,197,253,0.18), transparent 48%), radial-gradient(circle at 85% 82%, rgba(252,211,77,0.12), transparent 46%)',
      colors: {
        canvas: '#111626',
        surface: '#192136',
        sidebarBg: '#0D111F',
        accent: '#93C5FD',
        secondary: '#FCD34D',
        ink: '#F4F8FF',
        inkSecondary: '#B8C6E0',
        border: '#2B3759',
        success: '#6EE7B7',
        danger: '#FDA4AF'
      }
    },
    {
      id: 'bocchi',
      name: 'Bocchi (Пастель)',
      category: 'anime',
      mode: 'light',
      fx: 'bubbles',
      glow: 'subtle',
      glass: 6,
      radius: 16,
      font: 'comfortaa',
      bgGradient: 'radial-gradient(circle at 18% 18%, rgba(244,114,182,0.22), transparent 46%), radial-gradient(circle at 86% 80%, rgba(56,189,248,0.20), transparent 48%)',
      colors: {
        canvas: '#FFF7FB',
        surface: '#FFFFFF',
        sidebarBg: '#3B234A',
        accent: '#D9468F',
        secondary: '#0EA5E9',
        ink: '#28172E',
        inkSecondary: '#6A4E73',
        border: '#F0D4E6',
        success: '#16A34A',
        danger: '#E11D48'
      }
    },
    {
      id: 'persona5',
      name: 'Persona 5 (Phantom)',
      category: 'anime',
      mode: 'dark',
      fx: 'matrix',
      glow: 'vibrant',
      glass: 2,
      radius: 6,
      font: 'jetbrains',
      bgGradient: 'radial-gradient(circle at 88% 12%, rgba(230,0,18,0.22), transparent 46%)',
      colors: {
        canvas: '#0A090C',
        surface: '#151318',
        sidebarBg: '#070608',
        accent: '#FF2E3B',
        secondary: '#FACC15',
        ink: '#FAFAFA',
        inkSecondary: '#BDB8C2',
        border: '#342429',
        success: '#4ADE80',
        danger: '#FF2E3B'
      }
    },
    {
      id: 'cyberpunk-2077',
      name: 'Cyberpunk 2077 (Night City)',
      category: 'anime',
      mode: 'dark',
      fx: 'glitch',
      glow: 'vibrant',
      glass: 6,
      radius: 4,
      borderWidth: 2,
      font: 'jetbrains',
      bgGradient: 'linear-gradient(to right, rgba(252,238,10,0.05) 1px, transparent 1px), linear-gradient(to bottom, rgba(0,240,255,0.05) 1px, transparent 1px), radial-gradient(circle at 86% 12%, rgba(252,238,10,0.16), transparent 44%), radial-gradient(circle at 14% 88%, rgba(0,240,255,0.16), transparent 46%)',
      colors: {
        canvas: '#09090E',
        surface: '#12121D',
        sidebarBg: '#06060B',
        accent: '#FCEE0A',
        secondary: '#00F0FF',
        ink: '#F8FAFC',
        inkSecondary: '#B8C1D6',
        border: '#2E2D4A',
        success: '#39FF88',
        danger: '#FF2A55'
      }
    },
    {
      id: 'netrunner',
      name: 'Netrunner (Blackwall)',
      category: 'anime',
      mode: 'dark',
      fx: 'netrunner',
      glow: 'vibrant',
      glass: 8,
      radius: 8,
      font: 'jetbrains',
      bgGradient: 'radial-gradient(circle at 82% 14%, rgba(255,46,84,0.22), transparent 46%), radial-gradient(circle at 16% 86%, rgba(0,240,255,0.14), transparent 48%)',
      colors: {
        canvas: '#07080D',
        surface: '#10121C',
        sidebarBg: '#05060A',
        accent: '#FF2E54',
        secondary: '#00F0FF',
        ink: '#F4F7FF',
        inkSecondary: '#B2BCD4',
        border: '#2A2236',
        success: '#34D399',
        danger: '#FF2E54'
      }
    },
    {
      id: 'vaporwave',
      name: 'Vaporwave 95',
      category: 'anime',
      mode: 'dark',
      fx: 'aurora',
      glow: 'vibrant',
      glass: 10,
      radius: 14,
      font: 'nunito',
      bgGradient: 'linear-gradient(145deg, rgba(255,113,206,0.18) 0%, rgba(26,16,46,0.3) 50%, rgba(1,205,254,0.18) 100%)',
      colors: {
        canvas: '#160E28',
        surface: '#21163B',
        sidebarBg: '#110A20',
        accent: '#FF71CE',
        secondary: '#01CDFE',
        ink: '#FFF2FB',
        inkSecondary: '#CFB9E8',
        border: '#3E2B66',
        success: '#05FFA1',
        danger: '#FF4D79'
      }
    },
    {
      id: 'sunset-miami',
      name: 'Захід у Маямі',
      category: 'anime',
      mode: 'dark',
      fx: 'aurora',
      glow: 'vibrant',
      glass: 8,
      radius: 14,
      font: 'montserrat',
      bgGradient: 'radial-gradient(circle at 84% 16%, rgba(255,122,61,0.22), transparent 48%), radial-gradient(circle at 16% 84%, rgba(255,77,141,0.18), transparent 48%)',
      colors: {
        canvas: '#150D1C',
        surface: '#21152B',
        sidebarBg: '#100916',
        accent: '#FF7A3D',
        secondary: '#FF4D8D',
        ink: '#FFF4F0',
        inkSecondary: '#D4B8C4',
        border: '#3E274D',
        success: '#4ADE80',
        danger: '#FF3B6B'
      }
    }
  ];

  const PRESET_MAP = Object.fromEntries(PRESETS.map((p) => [p.id, p]));

  const getPreset = (id) => PRESET_MAP[id] || PRESET_MAP.light;

  const resolveEffectivePreset = (presetId) => {
    if (presetId === 'system') {
      const dark = typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
      return dark ? PRESET_MAP.dark : PRESET_MAP.light;
    }
    return getPreset(presetId);
  };

  const buildActiveConfig = (prefs) => {
    const presetId = prefs?.theme || 'light';
    const base = resolveEffectivePreset(presetId);
    const custom = prefs?.customTheme && typeof prefs.customTheme === 'object' ? prefs.customTheme : null;
    const uiPrefs = prefs?.uiPrefs && typeof prefs.uiPrefs === 'object' ? prefs.uiPrefs : {};
    const useCustom = Boolean(custom && custom.enabled);

    const colors = { ...base.colors };
    if (useCustom && custom.colors) {
      Object.keys(colors).forEach((k) => {
        if (custom.colors[k]) colors[k] = normalizeHex(custom.colors[k], colors[k]);
      });
    }
    // Optional schedule badge colors (default to semantic theme colors if unset)
    const badgeDefaults = {
      badgeSelective: colors.danger,
      badgeFlow: colors.accent,
      badgeLecture: colors.accent,
      badgeLab: colors.secondary,
      badgePractice: colors.success
    };
    Object.keys(badgeDefaults).forEach((k) => {
      colors[k] = useCustom && custom.colors?.[k]
        ? normalizeHex(custom.colors[k], badgeDefaults[k])
        : badgeDefaults[k];
    });

    const fx = useCustom && typeof custom.fx === 'string' ? custom.fx : (prefs?.fxOverride ?? base.fx ?? 'none');
    const fxSpeed = useCustom && typeof custom.fxSpeed === 'number'
      ? clamp(custom.fxSpeed, 0.2, 3.0)
      : (typeof uiPrefs.fxSpeed === 'number' ? clamp(uiPrefs.fxSpeed, 0.2, 3.0) : 1.0);
    const fxDensity = useCustom && typeof custom.fxDensity === 'number'
      ? clamp(custom.fxDensity, 20, 200)
      : (typeof uiPrefs.fxDensity === 'number' ? clamp(uiPrefs.fxDensity, 20, 200) : 100);
    const glow = useCustom && typeof custom.glow === 'string' ? custom.glow : (base.glow || 'none');
    const defaultNeon = glow === 'vibrant' ? 75 : (glow === 'subtle' ? 35 : 0);
    const neonIntensity = useCustom && typeof custom.neonIntensity === 'number'
      ? clamp(custom.neonIntensity, 0, 100)
      : defaultNeon;
    const glass = useCustom && typeof custom.glass === 'number' ? clamp(custom.glass, 0, 20) : (base.glass || 0);
    const cardOpacity = useCustom && typeof custom.cardOpacity === 'number' ? clamp(custom.cardOpacity, 25, 100) : 100;
    const studioOpacity = useCustom && typeof custom.studioOpacity === 'number' ? clamp(custom.studioOpacity, 15, 100) : 82;
    const studioBlur = useCustom && typeof custom.studioBlur === 'number' ? clamp(custom.studioBlur, 0, 24) : 10;
    const studioWidth = useCustom && typeof custom.studioWidth === 'number' ? clamp(custom.studioWidth, 340, 520) : 410;
    const studioSide = useCustom && custom.studioSide === 'left' ? 'left' : 'right';
    const studioDimBg = useCustom && typeof custom.studioDimBg === 'boolean' ? custom.studioDimBg : true;
    const borderWidth = useCustom && (custom.borderWidth === 1 || custom.borderWidth === 2)
      ? custom.borderWidth
      : (base.borderWidth || 1);
    const uiMotion = useCustom && ['smooth', 'fast', 'off'].includes(custom.uiMotion) ? custom.uiMotion : 'smooth';
    const radius = useCustom && typeof custom.radius === 'number' ? clamp(custom.radius, 4, 20) : (base.radius || 12);
    const contentWidth = useCustom && typeof custom.contentWidth === 'number'
      ? clamp(custom.contentWidth, 0, 2600)
      : (typeof uiPrefs.contentWidth === 'number' ? clamp(uiPrefs.contentWidth, 0, 2600) : 0);
    const fontScale = useCustom && typeof custom.fontScale === 'number'
      ? clamp(custom.fontScale, 90, 115)
      : (typeof uiPrefs.fontScale === 'number' ? clamp(uiPrefs.fontScale, 90, 115) : 100);
    const font = useCustom && FONTS[custom.font] ? custom.font : (base.font || 'montserrat');
    const bgImage = useCustom && typeof custom.bgImage === 'string' ? custom.bgImage.trim() : '';
    const bgDim = useCustom && typeof custom.bgDim === 'number' ? clamp(custom.bgDim, 0, 95) : 65;
    const bgBlur = useCustom && typeof custom.bgBlur === 'number' ? clamp(custom.bgBlur, 0, 24) : 0;
    const bgSaturate = useCustom && typeof custom.bgSaturate === 'number' ? clamp(custom.bgSaturate, 0, 200) : 100;
    const bgScale = useCustom && typeof custom.bgScale === 'number' ? clamp(custom.bgScale, 100, 150) : 100;
    const bgVignette = useCustom && typeof custom.bgVignette === 'number' ? clamp(custom.bgVignette, 0, 100) : 0;
    const allowedPos = ['center center', 'center top', 'center bottom', 'left center', 'right center'];
    const bgPos = useCustom && allowedPos.includes(custom.bgPos) ? custom.bgPos : 'center center';
    const allowedPatterns = ['none', 'gradient', 'cyber-grid', 'anime-sky', 'dots', 'waves'];
    const bgPattern = useCustom && allowedPatterns.includes(custom.bgPattern) ? custom.bgPattern : 'none';
    const bgColor1 = useCustom && custom.bgColor1 ? normalizeHex(custom.bgColor1, colors.accent) : colors.accent;
    const bgColor2 = useCustom && custom.bgColor2 ? normalizeHex(custom.bgColor2, colors.secondary) : colors.secondary;
    const bgAngle = useCustom && typeof custom.bgAngle === 'number' ? clamp(custom.bgAngle, 0, 360) : 145;
    const bgPatternOpacity = useCustom && typeof custom.bgPatternOpacity === 'number' ? clamp(custom.bgPatternOpacity, 15, 100) : 75;
    const bgGradient = (bgImage || bgPattern !== 'none')
      ? ''
      : (useCustom && custom.bgGradient === '' ? '' : (base.bgGradient || ''));

    const dark = isColorDark(colors.canvas);

    return {
      presetId,
      isCustom: useCustom,
      mode: dark ? 'dark' : 'light',
      colors,
      fx,
      fxSpeed,
      fxDensity,
      glow: neonIntensity >= 60 ? 'vibrant' : (neonIntensity > 0 ? 'subtle' : 'none'),
      neonIntensity,
      glass,
      cardOpacity,
      studioOpacity,
      studioBlur,
      studioWidth,
      studioSide,
      studioDimBg,
      borderWidth,
      uiMotion,
      radius,
      contentWidth,
      fontScale,
      font,
      bgImage,
      bgDim,
      bgBlur,
      bgSaturate,
      bgScale,
      bgVignette,
      bgPos,
      bgPattern,
      bgColor1,
      bgColor2,
      bgAngle,
      bgPatternOpacity,
      bgGradient
    };
  };

  const THEME_PAIRS = {
    'sakura-night': 'sakura-light',
    'sakura-light': 'sakura-night',
    dark: 'light',
    light: 'dark'
  };

  const computeTogglePatch = (prefs) => {
    const active = buildActiveConfig(prefs);
    const currentSnapshot = {
      theme: prefs?.theme || active.presetId || 'light',
      customTheme: prefs?.customTheme?.enabled ? prefs.customTheme : null
    };

    if (active.mode === 'dark') {
      const savedLight = prefs?.lastLightState;
      const fallbackLight = THEME_PAIRS[currentSnapshot.theme] && getPreset(THEME_PAIRS[currentSnapshot.theme]).mode === 'light'
        ? THEME_PAIRS[currentSnapshot.theme]
        : 'light';
      return {
        theme: savedLight?.theme || fallbackLight,
        customTheme: savedLight ? (savedLight.customTheme || null) : null,
        fxOverride: null,
        lastDarkState: currentSnapshot
      };
    }

    const savedDark = prefs?.lastDarkState;
    const fallbackDark = THEME_PAIRS[currentSnapshot.theme] && getPreset(THEME_PAIRS[currentSnapshot.theme]).mode === 'dark'
      ? THEME_PAIRS[currentSnapshot.theme]
      : 'dark';
    return {
      theme: savedDark?.theme || fallbackDark,
      customTheme: savedDark ? (savedDark.customTheme || null) : null,
      fxOverride: null,
      lastLightState: currentSnapshot
    };
  };

  const deriveCssVars = (config) => {
    const c = config.colors;
    const dark = config.mode === 'dark';

    const accent = normalizeHex(c.accent, '#224A98');
    const secondary = normalizeHex(c.secondary, '#EE781C');
    const canvas = normalizeHex(c.canvas, dark ? '#0E1420' : '#F4F6FA');
    const surface = normalizeHex(c.surface, dark ? '#151E30' : '#FFFFFF');
    const sidebarBg = normalizeHex(c.sidebarBg, dark ? '#0B1220' : '#162E63');
    const ink = normalizeHex(c.ink, dark ? '#EEF2F9' : '#141D2E');
    const inkSecondary = normalizeHex(c.inkSecondary, dark ? '#BAC6DA' : '#4B5870');
    const border = normalizeHex(c.border, dark ? '#25334F' : '#D8E0EC');
    const success = normalizeHex(c.success, dark ? '#6FD060' : '#4CAD3B');
    const danger = normalizeHex(c.danger, dark ? '#FF7966' : '#E53E23');

    const surfaceSubtle = dark ? mix(surface, '#FFFFFF', 0.055) : mix(surface, canvas, 0.55);
    const surfaceHover = dark ? mix(surface, '#FFFFFF', 0.11) : mix(surface, accent, 0.08);

    const accentDeep = dark
      ? (contrastRatio(accent, '#FFFFFF') >= 4.2 ? accent : mix(accent, '#000000', 0.35))
      : mix(accent, '#000000', 0.18);
    const accentHover = mix(accentDeep, dark ? '#FFFFFF' : '#000000', 0.14);
    const accentSoft = dark ? rgba(accent, 0.15) : mix('#FFFFFF', accent, 0.11);
    const accentRing = rgba(accent, dark ? 0.34 : 0.24);
    const onAccent = bestTextOn(accentDeep);

    const secondaryInk = dark ? secondary : mix(secondary, '#000000', 0.22);
    const secondaryBorder = dark ? secondary : mix(secondary, '#000000', 0.16);
    const secondarySoft = dark ? rgba(secondary, 0.16) : mix('#FFFFFF', secondary, 0.12);

    const successInk = dark ? success : mix(success, '#000000', 0.38);
    const successSoft = dark ? rgba(success, 0.15) : mix('#FFFFFF', success, 0.12);

    const dangerInk = dark ? danger : mix(danger, '#000000', 0.22);
    const dangerSoft = dark ? rgba(danger, 0.16) : mix('#FFFFFF', danger, 0.11);

    const sidebarDark = isColorDark(sidebarBg);
    const sidebarInk = sidebarDark ? '#FFFFFF' : '#141D2E';
    const sidebarMuted = sidebarDark ? mix('#FFFFFF', sidebarBg, 0.26) : mix('#141D2E', sidebarBg, 0.36);
    const sidebarSurface = sidebarDark ? 'rgba(255, 255, 255, 0.07)' : 'rgba(20, 29, 46, 0.06)';
    const sidebarHover = sidebarDark ? 'rgba(255, 255, 255, 0.12)' : 'rgba(20, 29, 46, 0.10)';
    const sidebarActiveBg = sidebarDark ? rgba(accent, 0.22) : rgba(accent, 0.16);
    const sidebarDivider = sidebarDark ? 'rgba(255, 255, 255, 0.12)' : 'rgba(20, 29, 46, 0.12)';

    const borderControl = dark ? mix(border, '#FFFFFF', 0.28) : mix(border, '#141D2E', 0.35);

    const autoAlpha = config.glass > 0
      ? (config.bgImage ? clamp(0.88 - config.glass * 0.018, 0.56, 0.88) : clamp(0.96 - config.glass * 0.012, 0.72, 0.96))
      : 1;
    const userAlpha = typeof config.cardOpacity === 'number' && config.cardOpacity < 100
      ? clamp(config.cardOpacity / 100, 0.4, 1)
      : autoAlpha;
    const surfaceRendered = userAlpha < 1 ? rgba(surface, userAlpha) : surface;
    const sidebarRendered = (config.glass > 0 && config.bgImage) || userAlpha < 0.92
      ? rgba(sidebarBg, clamp(Math.max(userAlpha, 0.78), 0.78, 0.95))
      : sidebarBg;

    const badgeSelective = normalizeHex(c.badgeSelective, danger);
    const badgeFlow = normalizeHex(c.badgeFlow, accent);
    const badgeLecture = normalizeHex(c.badgeLecture, accent);
    const badgeLab = normalizeHex(c.badgeLab, secondary);
    const badgePractice = normalizeHex(c.badgePractice, success);

    const rPanel = clamp(config.radius || 12, 4, 20);
    const rControl = Math.max(4, Math.round(rPanel * 0.67));
    const rTag = Math.max(4, Math.round(rPanel * 0.5));

    const neon = clamp((config.neonIntensity ?? 0) / 100, 0, 1);
    const glowShadow = neon > 0
      ? `0 0 0 1px ${rgba(accent, 0.14 + neon * 0.42)}, 0 0 ${Math.round(10 + neon * 26)}px -4px ${rgba(accent, 0.14 + neon * 0.44)}, 0 0 ${Math.round(6 + neon * 18)}px -6px ${rgba(secondary, neon * 0.34)}`
      : 'none';
    const neonActiveGlow = neon > 0
      ? `0 0 ${Math.round(8 + neon * 18)}px ${rgba(accent, 0.22 + neon * 0.45)}`
      : 'none';
    const neonTextGlow = neon >= 0.35
      ? `0 0 ${Math.round(6 + neon * 12)}px ${rgba(accent, 0.2 + neon * 0.45)}`
      : 'none';

    const contentMaxWidth = config.contentWidth && config.contentWidth >= 1000
      ? `${config.contentWidth}px`
      : '1360px';

    const fontObj = FONTS[config.font] || FONTS.montserrat;

    const studioAlpha = clamp((config.studioOpacity ?? 82) / 100, 0.15, 1);
    const studioCardAlpha = clamp(studioAlpha * 0.72, 0.12, 0.94);
    const studioBgRendered = studioAlpha < 1 ? rgba(surface, studioAlpha) : surface;
    const studioCardRendered = studioAlpha < 1 ? rgba(surfaceSubtle, studioCardAlpha) : surfaceSubtle;
    const studioHeadRendered = studioAlpha < 1 ? rgba(sidebarBg, clamp(studioAlpha + 0.08, 0.25, 1)) : sidebarBg;
    const studioBackdropAlpha = config.studioDimBg === false ? 0 : (studioAlpha < 0.75 ? 0.10 : 0.28);

    return {
      '--ztu-blue': accent,
      '--ztu-blue-deep': accentDeep,
      '--ztu-blue-hover': accentHover,
      '--ztu-blue-soft': accentSoft,
      '--ztu-blue-ring': accentRing,
      '--ztu-on-accent': onAccent,

      '--ztu-orange': secondary,
      '--ztu-orange-border': secondaryBorder,
      '--ztu-orange-ink': secondaryInk,
      '--ztu-orange-soft': secondarySoft,

      '--ztu-green': success,
      '--ztu-green-ink': successInk,
      '--ztu-green-soft': successSoft,

      '--ztu-red': danger,
      '--ztu-red-ink': dangerInk,
      '--ztu-red-soft': dangerSoft,

      '--ztu-badge-selective': badgeSelective,
      '--ztu-badge-selective-ink': bestTextOn(badgeSelective),
      '--ztu-badge-flow': badgeFlow,
      '--ztu-badge-flow-ink': bestTextOn(badgeFlow),
      '--ztu-badge-lecture': badgeLecture,
      '--ztu-badge-lecture-soft': dark ? rgba(badgeLecture, 0.16) : mix('#FFFFFF', badgeLecture, 0.12),
      '--ztu-badge-lab': badgeLab,
      '--ztu-badge-lab-soft': dark ? rgba(badgeLab, 0.16) : mix('#FFFFFF', badgeLab, 0.12),
      '--ztu-badge-practice': badgePractice,
      '--ztu-badge-practice-soft': dark ? rgba(badgePractice, 0.16) : mix('#FFFFFF', badgePractice, 0.12),
      '--ztu-border-w': `${config.borderWidth === 2 ? 2 : 1}px`,

      '--ztu-canvas': canvas,
      '--ztu-surface': surfaceRendered,
      '--ztu-surface-solid': surface,
      '--ztu-studio-bg': studioBgRendered,
      '--ztu-studio-card-bg': studioCardRendered,
      '--ztu-studio-head': studioHeadRendered,
      '--ztu-studio-blur': `${config.studioBlur ?? 10}px`,
      '--ztu-studio-width': `${config.studioWidth || 410}px`,
      '--ztu-studio-backdrop': `rgba(8, 12, 22, ${studioBackdropAlpha})`,
      '--ztu-surface-subtle': surfaceSubtle,
      '--ztu-surface-hover': surfaceHover,

      '--ztu-sidebar-bg': sidebarRendered,
      '--ztu-sidebar-bg-solid': sidebarBg,
      '--ztu-sidebar-surface': sidebarSurface,
      '--ztu-sidebar-hover': sidebarHover,
      '--ztu-sidebar-active-bg': sidebarActiveBg,
      '--ztu-sidebar-ink': sidebarInk,
      '--ztu-sidebar-muted': sidebarMuted,
      '--ztu-sidebar-divider': sidebarDivider,

      '--ztu-ink': ink,
      '--ztu-ink-secondary': inkSecondary,
      '--ztu-border': border,
      '--ztu-border-control': borderControl,

      '--ztu-bg-c1': normalizeHex(config.bgColor1, accent),
      '--ztu-bg-c2': normalizeHex(config.bgColor2, secondary),
      '--ztu-bg-c1-soft': rgba(normalizeHex(config.bgColor1, accent), dark ? 0.42 : 0.30),
      '--ztu-bg-c2-soft': rgba(normalizeHex(config.bgColor2, secondary), dark ? 0.42 : 0.30),
      '--ztu-bg-c1-line': rgba(normalizeHex(config.bgColor1, accent), dark ? 0.46 : 0.32),
      '--ztu-bg-angle': `${clamp(config.bgAngle ?? 145, 0, 360)}deg`,
      '--ztu-bg-pattern-opacity': String((clamp(config.bgPatternOpacity ?? 75, 15, 100) / 100).toFixed(2)),

      '--ztu-radius-panel': `${rPanel}px`,
      '--ztu-radius-control': `${rControl}px`,
      '--ztu-radius-tag': `${rTag}px`,
      '--ztu-glass-blur': `${config.glass || 0}px`,
      '--ztu-card-glow': glowShadow,
      '--ztu-neon-active-glow': neonActiveGlow,
      '--ztu-neon-text-glow': neonTextGlow,
      '--ztu-neon-intensity': String(neon.toFixed(2)),
      '--ztu-content-max-width': config.contentWidth === 2600 ? '100%' : contentMaxWidth,
      '--ztu-font-scale': `${clamp(config.fontScale || 100, 90, 115)}%`,
      '--ztu-font': fontObj.stack,

      '--ztu-shadow-float': dark
        ? '0 20px 48px -12px rgba(0, 0, 0, 0.68)'
        : '0 16px 40px -12px rgba(20, 29, 46, 0.22), 0 4px 12px -4px rgba(20, 29, 46, 0.1)',
      '--ztu-shadow-popover': dark
        ? '0 10px 28px -6px rgba(0, 0, 0, 0.54)'
        : '0 8px 24px -6px rgba(20, 29, 46, 0.16)',

      // Legacy host variable remapping
      '--strong-blue': accent,
      '--dark-blue': accent,
      '--primary': accentDeep,
      '--mandarine': secondary,
      '--magnolia': surfaceSubtle,
      '--dark-white': canvas,
      '--lighter-gray': surfaceSubtle,
      '--success': success,
      '--danger-cabinet': danger
    };
  };

  const generateHarmoniousPalette = (dark = true) => {
    const h = Math.floor(Math.random() * 360);
    const secH = (h + 35 + Math.floor(Math.random() * 110)) % 360;
    if (dark) {
      return {
        canvas: hslToHex(h, 28, 7),
        surface: hslToHex(h, 26, 12),
        sidebarBg: hslToHex(h, 32, 5),
        accent: hslToHex(h, 85, 68),
        secondary: hslToHex(secH, 88, 64),
        ink: hslToHex(h, 25, 95),
        inkSecondary: hslToHex(h, 18, 74),
        border: hslToHex(h, 24, 22),
        success: '#5CE08A',
        danger: '#FF6B7A'
      };
    }
    return {
      canvas: hslToHex(h, 35, 96),
      surface: '#FFFFFF',
      sidebarBg: hslToHex(h, 46, 22),
      accent: hslToHex(h, 68, 44),
      secondary: hslToHex(secH, 76, 52),
      ink: hslToHex(h, 30, 14),
      inkSecondary: hslToHex(h, 18, 38),
      border: hslToHex(h, 25, 86),
      success: '#32965D',
      danger: '#DC3E42'
    };
  };

  const sanitizeCustomTheme = (raw) => {
    if (!raw || typeof raw !== 'object') return null;
    const base = PRESET_MAP.dark.colors;
    const colors = {};
    if (raw.colors && typeof raw.colors === 'object') {
      const allKeys = [...Object.keys(base), 'badgeSelective', 'badgeFlow', 'badgeLecture', 'badgeLab', 'badgePractice'];
      allKeys.forEach((k) => {
        if (typeof raw.colors[k] === 'string') {
          colors[k] = normalizeHex(raw.colors[k], base[k] || '#7FA7FF');
        }
      });
    }
    const allowedFx = ['none', 'sakura', 'stars', 'rain', 'snow', 'fireflies', 'matrix', 'bubbles', 'aurora', 'glitch', 'netrunner'];
    const allowedGlow = ['none', 'subtle', 'vibrant'];
    const rawBg = typeof raw.bgImage === 'string' ? raw.bgImage.trim() : '';
    const bgImage = /^data:image\/(png|jpe?g|webp|gif|avif);base64,/i.test(rawBg)
      ? rawBg.slice(0, 6000000)
      : (/^https?:\/\//i.test(rawBg) ? rawBg.slice(0, 2048) : '');
    const glow = allowedGlow.includes(raw.glow) ? raw.glow : 'none';
    const fallbackNeon = glow === 'vibrant' ? 75 : (glow === 'subtle' ? 35 : 0);
    return {
      enabled: Boolean(raw.enabled),
      colors,
      fx: allowedFx.includes(raw.fx) ? raw.fx : 'none',
      fxSpeed: clamp(Number(raw.fxSpeed) || 1.0, 0.2, 3.0),
      fxDensity: clamp(Number(raw.fxDensity) || 100, 20, 200),
      glow,
      neonIntensity: typeof raw.neonIntensity === 'number' ? clamp(raw.neonIntensity, 0, 100) : fallbackNeon,
      glass: clamp(Number(raw.glass) || 0, 0, 20),
      cardOpacity: typeof raw.cardOpacity === 'number' ? clamp(raw.cardOpacity, 25, 100) : 100,
      studioOpacity: typeof raw.studioOpacity === 'number' ? clamp(raw.studioOpacity, 15, 100) : 82,
      studioBlur: typeof raw.studioBlur === 'number' ? clamp(raw.studioBlur, 0, 24) : 10,
      studioWidth: typeof raw.studioWidth === 'number' ? clamp(raw.studioWidth, 340, 520) : 410,
      studioSide: raw.studioSide === 'left' ? 'left' : 'right',
      studioDimBg: typeof raw.studioDimBg === 'boolean' ? raw.studioDimBg : true,
      borderWidth: raw.borderWidth === 2 ? 2 : 1,
      uiMotion: ['smooth', 'fast', 'off'].includes(raw.uiMotion) ? raw.uiMotion : 'smooth',
      radius: clamp(Number(raw.radius) || 12, 4, 20),
      contentWidth: typeof raw.contentWidth === 'number' ? clamp(raw.contentWidth, 0, 2600) : 0,
      fontScale: clamp(Number(raw.fontScale) || 100, 90, 115),
      font: FONTS[raw.font] ? raw.font : 'montserrat',
      bgImage,
      bgDim: typeof raw.bgDim === 'number' ? clamp(raw.bgDim, 0, 95) : 65,
      bgBlur: clamp(Number(raw.bgBlur) || 0, 0, 24),
      bgSaturate: typeof raw.bgSaturate === 'number' ? clamp(raw.bgSaturate, 0, 200) : 100,
      bgScale: clamp(Number(raw.bgScale) || 100, 100, 150),
      bgVignette: clamp(Number(raw.bgVignette) || 0, 0, 100),
      bgPos: ['center center', 'center top', 'center bottom', 'left center', 'right center'].includes(raw.bgPos) ? raw.bgPos : 'center center',
      bgPattern: ['none', 'gradient', 'cyber-grid', 'anime-sky', 'dots', 'waves'].includes(raw.bgPattern) ? raw.bgPattern : 'none',
      bgColor1: typeof raw.bgColor1 === 'string' ? normalizeHex(raw.bgColor1, '#00E5FF') : '',
      bgColor2: typeof raw.bgColor2 === 'string' ? normalizeHex(raw.bgColor2, '#FF2A85') : '',
      bgAngle: typeof raw.bgAngle === 'number' ? clamp(raw.bgAngle, 0, 360) : 145,
      bgPatternOpacity: typeof raw.bgPatternOpacity === 'number' ? clamp(raw.bgPatternOpacity, 15, 100) : 75
    };
  };

  window.__ZTU_THEMES__ = {
    PRESETS,
    PRESET_MAP,
    FONTS,
    getPreset,
    resolveEffectivePreset,
    buildActiveConfig,
    computeTogglePatch,
    deriveCssVars,
    generateHarmoniousPalette,
    sanitizeCustomTheme,
    contrastRatio,
    normalizeHex,
    rgba,
    mix,
    isColorDark
  };
})();
