/**
 * Design of the Advertiser App: the Mera Wall colours in a plainer style, without the serif font, skyline and leaves.
 * Replaces the tokens of packages/ui/tailwind-preset.js with the same names. Restart the dev server after a change.
 */
export default {
  colors: {
    nav: { DEFAULT: '#FFFFFF' },
    sand: { light: 'transparent' },
    leaf: { DEFAULT: 'transparent', light: 'transparent', rule: 'transparent', title: '#2B1E1A' },
  },
  fontFamily: { heading: ['var(--font-heading, Poppins)', 'system-ui', 'sans-serif'] },
};
