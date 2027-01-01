/* Color and appearance policy aligned with Heating Topology Card v0.7.3.
 * Auto follows hass.themes.darkMode. The palette never changes opacity.
 * Outer card and each internal section are configured independently.
 */
const HUB_PALETTES = Object.freeze({
  light: Object.freeze({
    text: '#25313b', muted: '#5e6d79', accent: '#2874ad',
    divider: 'rgba(100, 113, 126, .38)',
    subtle: '#e8edf0', strong: '#fafbfc',
    success: '#24784b', successBackground: 'rgba(36, 120, 75, .09)',
    successBorder: 'rgba(36, 120, 75, .22)',
    themeTile: 'rgba(100, 113, 126, .09)',
    themeInner: 'rgba(100, 113, 126, .06)',
    subtleTile: 'rgba(100, 113, 126, .055)',
    subtleInner: 'rgba(100, 113, 126, .04)',
    panel: '#e9ebed',
  }),
  dark: Object.freeze({
    text: '#e0e6eb', muted: '#a6b0bb', accent: '#629bce',
    divider: 'rgba(166, 176, 187, .28)',
    subtle: '#202831', strong: '#1b222a',
    success: '#82cba1', successBackground: 'rgba(130, 203, 161, .09)',
    successBorder: 'rgba(130, 203, 161, .24)',
    themeTile: 'rgba(166, 176, 187, .08)',
    themeInner: 'rgba(166, 176, 187, .06)',
    subtleTile: 'rgba(166, 176, 187, .055)',
    subtleInner: 'rgba(166, 176, 187, .04)',
    panel: '#202326',
  }),
});
function isHassDark(hass) {
  // The actual Heating Topology Card contract: hass.themes.darkMode.
  const themes = hass?.themes;
  if (typeof themes?.darkMode === 'boolean') return themes.darkMode;
  if (typeof themes?.dark_mode === 'boolean') return themes.dark_mode;
  if (typeof themes?.mode === 'string') return themes.mode === 'dark';
  // Heating Topology defaults to light until HA explicitly reports dark mode.
  return false;
}
function themeSignature(hass) {
  return `${isHassDark(hass)}:${String(hass?.themes?.theme || '')}:${String(hass?.themes?.darkMode ?? '')}`;
}
// Aligned with Heating Topology's independent background/opacity contract.
function resolveCardAppearance(config, hass) {
  const forced = config.theme_mode === 'light' || config.theme_mode === 'dark';
  const paletteName = forced ? config.theme_mode : (isHassDark(hass) ? 'dark' : 'light');
  const palette = HUB_PALETTES[paletteName];
  // Light/Dark selects text tokens only; it never changes the chosen opacity.
  const background = rgba(config.background_color, config.background_opacity);

  const text = config.use_custom_colors ? config.theme_text_color : palette.text;
  const muted = config.use_custom_colors ? config.theme_secondary_color : palette.muted;
  const accent = config.use_custom_colors ? config.theme_accent_color : palette.accent;
  const divider = config.use_custom_colors ? config.theme_divider_color : palette.divider;
  // Exactly like Heating Topology's .shell.light/.shell.dark, choose tokens in
  // ALL three modes, even Auto. Outer backgrounds and shadows remain independent.
  // Keep the proven Room Card shadow geometry (not a configurable effect stack).
  const shadow = config.show_shadow ? '0 0 5px black' : 'none';
  return { preset: paletteName, forced, fullPalette: true, background,
    text, muted, accent, divider, palette, shadow };
}
