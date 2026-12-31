/* Visual themes for Calendar Hub. No dependencies or network requests.
 * Auto intentionally keeps the established HA / Room Card appearance; explicit
 * light/dark presets provide complete, legible palettes independent of HA.
 */
const HUB_PALETTES = Object.freeze({
  light: Object.freeze({
    text: '#223047', muted: '#56677f', accent: '#3578c9',
    divider: 'rgba(63, 83, 116, .24)',
    glass: 'rgba(248, 250, 254, .94)', solid: '#f8faff',
    subtle: '#eef3fa', strong: '#ffffff',
    success: '#168664', successBackground: 'rgba(19, 151, 105, .09)',
    successBorder: 'rgba(23, 140, 101, .26)',
    shadow: '0 4px 16px rgba(32, 49, 77, .14)',
    themeTile: 'rgba(227, 234, 245, .65)',
    themeInner: 'rgba(218, 228, 242, .50)',
    subtleTile: 'rgba(60, 94, 148, .055)',
    subtleInner: 'rgba(60, 94, 148, .04)',
  }),
  dark: Object.freeze({
    text: '#edf2fb', muted: '#b0bfd5', accent: '#83baff',
    divider: 'rgba(177, 194, 220, .24)',
    glass: 'rgba(17, 24, 42, .89)', solid: '#111b2e',
    subtle: '#1e2b43', strong: '#17243a',
    success: '#68dbab', successBackground: 'rgba(66, 185, 132, .10)',
    successBorder: 'rgba(89, 205, 153, .28)',
    shadow: '0 5px 18px rgba(0, 0, 0, .38)',
    themeTile: 'rgba(89, 110, 150, .15)',
    themeInner: 'rgba(91, 122, 166, .10)',
    subtleTile: 'rgba(140, 162, 202, .065)',
    subtleInner: 'rgba(140, 162, 202, .04)',
  }),
});
function isHassDark(hass) {
  const themes = hass?.themes;
  if (typeof themes?.darkMode === 'boolean') return themes.darkMode;
  if (typeof themes?.dark_mode === 'boolean') return themes.dark_mode;
  if (typeof themes?.mode === 'string') return themes.mode === 'dark';
  if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  }
  return true;
}
function themeSignature(hass) {
  return `${isHassDark(hass)}:${String(hass?.themes?.theme || '')}:${String(hass?.themes?.darkMode ?? '')}`;
}
function resolveCardAppearance(config, hass) {
  const forced = config.theme_mode === 'light' || config.theme_mode === 'dark';
  const paletteName = forced ? config.theme_mode : (isHassDark(hass) ? 'dark' : 'light');
  const palette = HUB_PALETTES[paletteName];
  const surface = config.theme_surface === 'auto'
    ? (forced ? 'glass' : 'custom') : config.theme_surface;
  let background;
  if (surface === 'glass') background = palette.glass;
  else if (surface === 'solid') background = palette.solid;
  else if (surface === 'transparent') background = 'transparent';
  else background = rgba(config.background_color, config.background_opacity);

  const text = config.use_custom_colors ? config.theme_text_color : palette.text;
  const muted = config.use_custom_colors ? config.theme_secondary_color : palette.muted;
  const accent = config.use_custom_colors ? config.theme_accent_color : palette.accent;
  const divider = config.use_custom_colors ? config.theme_divider_color : palette.divider;
  const fullPalette = forced || config.use_custom_colors;
  // Preserve the tested Room Temp & Humidity Card shadow in auto mode.
  const shadow = !config.show_shadow ? 'none' : forced ? palette.shadow : '0 0 5px black';
  return { preset: paletteName, forced, fullPalette, surface, background,
    text, muted, accent, divider, palette, shadow };
}
