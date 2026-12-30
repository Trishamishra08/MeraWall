import { defineClient } from '@merawall/client/vite';

/** Blue, so nobody mistakes it for another panel. */
const theme = {
  colors: {
    brand: { DEFAULT: '#1F5C8B', ticker: '#3E7DB0', dark: '#173F63', deep: '#173F63', tint: '#E1EDF7' },
    cream: { DEFAULT: '#FBFDFF', card: '#FFFFFF', deep: '#F1F6FB', line: '#CFDFED' },
    ink: { DEFAULT: '#18242E', soft: '#4F6272' },
    sand: { DEFAULT: '#8FB3D1', light: '#D3E3F1' },
    nav: { DEFAULT: '#F5F9FD', on: '#CFE2F3', off: '#58758E' },
    side: { DEFAULT: '#12304B', label: '#A9CDEA' },
  },
};

export default defineClient('branch-manager-panel', { theme });
