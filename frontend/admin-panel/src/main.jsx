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
  { label: 'Admin', email: 'admin@example.com' },
  { label: 'Branch Manager, Jaipur', email: 'manager.jaipur@example.com' },
  { label: 'Field Executive, Jaipur', email: 'field.jaipur@example.com' },
  { label: 'Branch Manager, Indore', email: 'manager.indore@example.com' },
  { label: 'Field Executive, Indore', email: 'field.indore@example.com' },
];

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <SessionProvider>
        <PanelApp title="Admin Panel" demoPeople={DEMO} />
      </SessionProvider>
    </BrowserRouter>
  </StrictMode>,
);
