/**
 * Curated theme presets for Inspectra.
 * Arctic — Slate & Mint is the default official identity.
 * Presets override CSS custom properties on document.documentElement safely.
 */
export const THEME_PRESETS = [
  {
    id: 'arctic',
    name: 'Arctic Slate & Mint',
    description: 'Default cool slate workspace with restrained mint accents.',
    swatches: ['#11191D', '#1D2A30', '#8CC9B5'],
    dark: {}, // Uses canonical :root / [data-theme="dark"] CSS tokens
    light: {}, // Uses canonical [data-theme="light"] CSS tokens
  },
  {
    id: 'graphite',
    name: 'Midnight Graphite',
    description: 'Neutral charcoal surfaces with muted steel accents.',
    swatches: ['#121417', '#1C1F24', '#8DA7C9'],
    dark: {
      '--bg-primary': '#121417',
      '--bg-sidebar': '#16191D',
      '--bg-secondary': '#1C1F24',
      '--bg-tertiary': '#181B20',
      '--bg-elevated': '#23272E',
      '--bg-hover': '#252A32',
      '--bg-active': '#2C323B',
      '--border-subtle': '#252930',
      '--border-default': '#323842',
      '--border-strong': '#434B58',
      '--text-primary': '#ECEFF4',
      '--text-secondary': '#A3ACB9',
      '--text-muted': '#747E8C',
      '--accent': '#8DA7C9',
      '--accent-strong': '#6D8AAF',
      '--accent-hover': '#9DB5D4',
      '--accent-light': '#A9BEDA',
      '--accent-ink': '#11151B',
      '--accent-dim': 'rgba(141, 167, 201, 0.13)',
      '--accent-border': 'rgba(141, 167, 201, 0.34)',
      '--accent-glow': 'rgba(141, 167, 201, 0.22)',
    },
    light: {
      '--bg-primary': '#F4F5F7',
      '--bg-sidebar': '#ECEEF1',
      '--bg-secondary': '#FFFFFF',
      '--bg-tertiary': '#F7F8FA',
      '--border-default': '#D8DCE3',
      '--accent': '#406088',
      '--accent-strong': '#304C6F',
      '--accent-light': '#304C6F',
      '--accent-ink': '#FFFFFF',
      '--accent-dim': 'rgba(64, 96, 136, 0.10)',
      '--accent-border': 'rgba(64, 96, 136, 0.28)',
    },
  },
  {
    id: 'forest',
    name: 'Forest & Ivory',
    description: 'Deep pine tones paired with warm ivory and sage.',
    swatches: ['#151B16', '#1F2820', '#9DC09A'],
    dark: {
      '--bg-primary': '#151B16',
      '--bg-sidebar': '#1A211B',
      '--bg-secondary': '#1F2820',
      '--bg-tertiary': '#1B231C',
      '--bg-elevated': '#273128',
      '--bg-hover': '#29342A',
      '--bg-active': '#313E32',
      '--border-subtle': '#283229',
      '--border-default': '#364438',
      '--border-strong': '#485A4A',
      '--text-primary': '#F0F1E8',
      '--text-secondary': '#A7B1A2',
      '--text-muted': '#7D8878',
      '--accent': '#9DC09A',
      '--accent-strong': '#7DA27A',
      '--accent-hover': '#ACCBA9',
      '--accent-light': '#B6D2B3',
      '--accent-ink': '#141B14',
      '--accent-dim': 'rgba(157, 192, 154, 0.13)',
      '--accent-border': 'rgba(157, 192, 154, 0.34)',
      '--accent-glow': 'rgba(157, 192, 154, 0.22)',
    },
    light: {
      '--bg-primary': '#F3F4EC',
      '--bg-sidebar': '#E9ECE1',
      '--bg-secondary': '#FAFAF4',
      '--bg-tertiary': '#F4F5EE',
      '--border-default': '#D6DACB',
      '--accent': '#4F704C',
      '--accent-strong': '#3D5B3B',
      '--accent-light': '#3D5B3B',
      '--accent-ink': '#FFFFFF',
      '--accent-dim': 'rgba(79, 112, 76, 0.10)',
      '--accent-border': 'rgba(79, 112, 76, 0.28)',
    },
  },
  {
    id: 'obsidian',
    name: 'Obsidian & Sand',
    description: 'Warm dark neutral canvas with subdued sandstone highlights.',
    swatches: ['#181715', '#23211E', '#CBB088'],
    dark: {
      '--bg-primary': '#181715',
      '--bg-sidebar': '#1E1C19',
      '--bg-secondary': '#23211E',
      '--bg-tertiary': '#1F1D1A',
      '--bg-elevated': '#2C2925',
      '--bg-hover': '#2E2B27',
      '--bg-active': '#37332E',
      '--border-subtle': '#2E2B26',
      '--border-default': '#3D3933',
      '--border-strong': '#514B43',
      '--text-primary': '#F2EFE9',
      '--text-secondary': '#B0A99D',
      '--text-muted': '#857E73',
      '--accent': '#CBB088',
      '--accent-strong': '#B2966D',
      '--accent-hover': '#D6BE9B',
      '--accent-light': '#DEC9AA',
      '--accent-ink': '#1B1712',
      '--accent-dim': 'rgba(203, 176, 136, 0.13)',
      '--accent-border': 'rgba(203, 176, 136, 0.34)',
      '--accent-glow': 'rgba(203, 176, 136, 0.22)',
    },
    light: {
      '--bg-primary': '#F5F3EE',
      '--bg-sidebar': '#ECE9E2',
      '--bg-secondary': '#FFFFFF',
      '--bg-tertiary': '#F7F5F0',
      '--border-default': '#DCD7CD',
      '--accent': '#83673F',
      '--accent-strong': '#6B522F',
      '--accent-light': '#6B522F',
      '--accent-ink': '#FFFFFF',
      '--accent-dim': 'rgba(131, 103, 63, 0.10)',
      '--accent-border': 'rgba(131, 103, 63, 0.28)',
    },
  },
  {
    id: 'high-contrast',
    name: 'High Contrast',
    description: 'Elevated edge definition and foreground contrast for accessibility.',
    swatches: ['#0B0E10', '#14191D', '#7CE6C3'],
    dark: {
      '--bg-primary': '#0B0E10',
      '--bg-sidebar': '#101518',
      '--bg-secondary': '#14191D',
      '--bg-tertiary': '#11161A',
      '--bg-elevated': '#1B2227',
      '--border-subtle': '#35434A',
      '--border-default': '#4F626B',
      '--border-strong': '#6C848F',
      '--text-primary': '#FFFFFF',
      '--text-secondary': '#D8E2E0',
      '--text-muted': '#AAB9B8',
      '--accent': '#7CE6C3',
      '--accent-strong': '#56CFA8',
      '--accent-hover': '#96F0D2',
      '--accent-light': '#A6F4DA',
      '--accent-ink': '#06120F',
      '--accent-dim': 'rgba(124, 230, 195, 0.16)',
      '--accent-border': 'rgba(124, 230, 195, 0.55)',
      '--accent-glow': 'rgba(124, 230, 195, 0.30)',
    },
    light: {
      '--bg-primary': '#FFFFFF',
      '--bg-sidebar': '#F1F4F3',
      '--bg-secondary': '#FFFFFF',
      '--bg-tertiary': '#F6F8F7',
      '--border-subtle': '#9FB0AC',
      '--border-default': '#6B7E7A',
      '--border-strong': '#3D4D4A',
      '--text-primary': '#0C1213',
      '--text-secondary': '#233032',
      '--text-muted': '#3F5052',
      '--accent': '#176653',
      '--accent-strong': '#0F4F3F',
      '--accent-light': '#0F4F3F',
      '--accent-ink': '#FFFFFF',
      '--accent-dim': 'rgba(23, 102, 83, 0.12)',
      '--accent-border': 'rgba(23, 102, 83, 0.55)',
    },
  },
];

const MANAGED_VARS = Array.from(
  new Set(
    THEME_PRESETS.flatMap((p) => [
      ...Object.keys(p.dark || {}),
      ...Object.keys(p.light || {}),
    ])
  )
);

export function getSavedPresetId() {
  try {
    const id = localStorage.getItem('inspectra-preset');
    return THEME_PRESETS.some((p) => p.id === id) ? id : 'arctic';
  } catch {
    return 'arctic';
  }
}

export function applyThemePreset(presetId, resolvedTheme = 'dark') {
  if (typeof document === 'undefined') return;
  const preset = THEME_PRESETS.find((p) => p.id === presetId) || THEME_PRESETS[0];
  const root = document.documentElement;

  // Clear previously injected custom overrides so canonical tokens cleanly apply
  for (const v of MANAGED_VARS) {
    root.style.removeProperty(v);
  }

  const overrides = resolvedTheme === 'light' ? preset.light : preset.dark;
  for (const [key, value] of Object.entries(overrides || {})) {
    root.style.setProperty(key, value);
  }

  try {
    localStorage.setItem('inspectra-preset', preset.id);
  } catch { /* ignore storage restrictions */ }
}
