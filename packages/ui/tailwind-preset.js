/** Mera Wall design tokens. Colours, fonts and sizes follow jaipurio.in. */
export default {
  theme: {
    extend: {
      colors: {
        brand: { DEFAULT: '#8B2E3A', ticker: '#B84E5D', dark: '#6F241D', deep: '#6F241D', tint: '#FBE4DF' },
        cream: { DEFAULT: '#FFFDFB', card: '#FFFFFF', deep: '#FFF6F2', line: '#F3D5D0' },
        ink: { DEFAULT: '#2B1E1A', soft: '#74584C' },
        sand: { DEFAULT: '#D9A58C', light: '#F6DCC8' },
        nav: { DEFAULT: '#FFF8F5', on: '#F8D0C8', off: '#94695F' },
        side: { DEFAULT: '#4A1712', label: '#F3C9A0' },
        leaf: { DEFAULT: '#6B8F5E', light: '#82977A', rule: '#C4B5A0', title: '#3F261B' },
      },
      fontFamily: {
        heading: ['var(--font-heading, "Playfair Display Variable")', 'Georgia', 'serif'],
        body: ['var(--font-body, Poppins)', '"DM Sans Variable"', 'system-ui', 'sans-serif'],
      },
      boxShadow: { card: '0 2px 8px -2px rgba(111, 36, 29, 0.08)', bar: '0 -4px 18px rgba(117, 27, 37, 0.08)' },
    },
  },
};
