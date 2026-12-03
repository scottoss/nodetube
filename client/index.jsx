import React from 'react';
import { createRoot } from 'react-dom/client';
import { PAGES } from './pages';
import { AppShell } from './components/AppShell';
import { ThemeProvider } from './theme';

const pageName = window.__PAGE__ || 'Fallback';
const data = window.__PAGE_DATA__ || {};
const shell = window.__SHELL__ || {};

const Page = PAGES[pageName] || PAGES.Fallback;

createRoot(document.getElementById('root')).render(
  <ThemeProvider>
    <AppShell shell={shell} pageName={pageName}>
      <Page {...data} />
    </AppShell>
  </ThemeProvider>
);
