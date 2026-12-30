import { defineClient } from '@merawall/client/vite';

/** Green, so nobody mistakes it for another panel. */
const theme = {
  colors: {
    brand: { DEFAULT: '#2F6B46', ticker: '#4F8C66', dark: '#1F4D31', deep: '#1F4D31', tint: '#E0F0E5' },
    cream: { DEFAULT: '#FCFEFC', card: '#FFFFFF', deep: '#F1F8F3', line: '#CDE3D3' },
    ink: { DEFAULT: '#1A2920', soft: '#50665A' },
    sand: { DEFAULT: '#94BFA2', light: '#D5E9DB' },
    nav: { DEFAULT: '#F6FBF7', on: '#CDE7D5', off: '#5A7C67' },
    side: { DEFAULT: '#17392A', label: '#B5DDBF' },
  },
};

export default defineClient('field-executive-panel', { theme });
