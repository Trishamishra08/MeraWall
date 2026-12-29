/** The fonts of FONTS. A file is loaded only when the admin has chosen that font. Poppins and Mukta also have Hindi letters. */
const FONT = {
  poppins: ['Poppins', () => Promise.all([import('@fontsource/poppins/400.css'), import('@fontsource/poppins/500.css'), import('@fontsource/poppins/600.css'), import('@fontsource/poppins/700.css')])],
  mukta: ['Mukta', () => Promise.all([import('@fontsource/mukta/400.css'), import('@fontsource/mukta/500.css'), import('@fontsource/mukta/600.css'), import('@fontsource/mukta/700.css')])],
  inter: ['"Inter Variable"', () => import('@fontsource-variable/inter')],
  montserrat: ['"Montserrat Variable"', () => import('@fontsource-variable/montserrat')],
  dmSans: ['"DM Sans Variable"', () => import('@fontsource-variable/dm-sans')],
  playfair: ['"Playfair Display Variable"', () => import('@fontsource-variable/playfair-display')],
};

/** Loads a font and returns its CSS name, or undefined for the original font. */
export function loadFont(key) {
  if (!FONT[key]) return undefined;
  FONT[key][1]().catch(() => {}); // Without the file the browser keeps the next font.
  return FONT[key][0];
}

/** `--font-heading` and `--font-body` are read by the design tokens. */
export function applyFonts({ heading, body } = {}) {
  for (const [name, key] of [['--font-heading', heading], ['--font-body', body]]) {
    const family = loadFont(key);
    if (family) document.documentElement.style.setProperty(name, family);
    else document.documentElement.style.removeProperty(name);
  }
}
