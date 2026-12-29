import '@fontsource/poppins/400.css';
import '@fontsource/poppins/500.css';
import '@fontsource/poppins/600.css';
import '@fontsource/poppins/700.css';
import '@fontsource-variable/playfair-display';
import './index.css';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { SessionProvider, configureClient } from '@merawall/client';
import { PanelApp } from '@merawall/panel';

configureClient({ area: 'super-admin' });

/** Sample people, offered on the sign-in page in demo mode only. */
const DEMO = [
  { label: 'Super Admin', email: 'superadmin@example.com' },
];

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <SessionProvider>
        <PanelApp title="Super Admin Panel" demoPeople={DEMO} />
      </SessionProvider>
    </BrowserRouter>
  </StrictMode>,
);
