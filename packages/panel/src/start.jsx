import '@fontsource/poppins/400.css';
import '@fontsource/poppins/500.css';
import '@fontsource/poppins/600.css';
import '@fontsource/poppins/700.css';
import '@fontsource-variable/playfair-display';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { SessionProvider, configureClient } from '@merawall/client';
import { PanelApp } from './PanelApp.jsx';

/** `panel` is a key of PANELS. It is also the panel's API area, so each panel keeps its own sign-in in the same browser. */
export function startPanel(panel, demoPeople) {
  configureClient({ area: panel });
  createRoot(document.getElementById('root')).render(
    <StrictMode>
      <BrowserRouter basename={import.meta.env.BASE_URL}>
        <SessionProvider>
          <PanelApp panel={panel} demoPeople={demoPeople} />
        </SessionProvider>
      </BrowserRouter>
    </StrictMode>,
  );
}
