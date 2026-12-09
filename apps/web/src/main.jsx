import React from 'react';
import ReactDOM from 'react-dom/client';
import App from '@/App';
import '@/index.css';
import CookieBanner from '@/components/CookieBanner.jsx';
import RenderErrorBoundary from '@/components/RenderErrorBoundary.jsx';
import { ThemeProvider } from 'next-themes';

ReactDOM.createRoot(document.getElementById('root')).render(
  <ThemeProvider attribute="class" defaultTheme="light" enableSystem={false}>
    <RenderErrorBoundary name="aplikasi"><App /></RenderErrorBoundary>
    <CookieBanner />
  </ThemeProvider>
);