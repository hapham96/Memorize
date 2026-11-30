/**
 * Theme accents (Settings → Theme Color). Each one is a palette in globals.css
 * keyed by `data-accent` on <html>; Indigo, the original theme, is the default
 * and needs no attribute. Device-only, like the other appearance settings.
 */
export const ACCENTS = [
  { id: 'indigo', label: 'Indigo', swatch: '#4F46E5' },
  { id: 'ocean', label: 'Xanh biển', swatch: '#0369A1' },
  { id: 'sage', label: 'Sage', swatch: '#A0C878' },
  { id: 'rose', label: 'Hồng', swatch: '#E11D48' },
  { id: 'sunset', label: 'Cam', swatch: '#C2410C' },
] as const;

export type AccentId = (typeof ACCENTS)[number]['id'];

export const DEFAULT_ACCENT: AccentId = 'indigo';

export function isAccentId(value: unknown): value is AccentId {
  return ACCENTS.some((accent) => accent.id === value);
}

/** Puts the accent on <html>. An unknown value falls back to the default. */
export function applyAccent(accent: unknown): void {
  if (typeof document === 'undefined') return;
  const id = isAccentId(accent) ? accent : DEFAULT_ACCENT;
  if (id === DEFAULT_ACCENT) {
    delete document.documentElement.dataset.accent;
  } else {
    document.documentElement.dataset.accent = id;
  }
}

/**
 * Runs in <head> before first paint, so a saved accent and dark mode do not
 * flash the default theme while React hydrates. Reads the same
 * `memorize_settings` key as `loadSettings()`; ids are whitelisted so nothing
 * from storage is ever written into the page unchecked.
 */
export const THEME_BOOTSTRAP_SCRIPT = `(function(){try{var s=JSON.parse(localStorage.getItem('memorize_settings')||'{}');var ok=${JSON.stringify(
  ACCENTS.map((a) => a.id),
)};if(ok.indexOf(s.accent)>0)document.documentElement.setAttribute('data-accent',s.accent);if(s.theme==='dark'&&location.pathname.indexOf('/app')===0)document.documentElement.classList.add('dark');}catch(e){}})();`;
