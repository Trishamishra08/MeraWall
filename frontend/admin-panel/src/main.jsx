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

configureClient({ area: 'admin' });

/** Sample people, offered on the sign-in page in demo mode only. */
const DEMO = [
  { label: 'Admin', mobile: '9000000002' },
  { label: 'Branch Manager, Jaipur', mobile: '9000000003' },
  { label: 'Field Executive, Jaipur', mobile: '9000000004' },
  { label: 'Branch Manager, Indore', mobile: '9000000005' },
  { label: 'Field Executive, Indore', mobile: '9000000006' },
];

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <SessionProvider>
        <PanelApp title="Admin Panel" demoNumbers={DEMO} />
      </SessionProvider>
    </BrowserRouter>
  </StrictMode>,
);
