import {StrictMode, useCallback, useEffect, useState} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import NotFoundPage from './components/NotFoundPage.tsx';
import './index.css';

const VALID_ROUTES = new Set(['/', '/index.html']);

function normalizePathname(pathname: string): string {
  if (pathname === '/') return '/';
  return pathname.replace(/\/+$/, '') || '/';
}

function RootRouter() {
  const [pathname, setPathname] = useState(() =>
    normalizePathname(window.location.pathname)
  );

  useEffect(() => {
    const handlePopState = () => {
      setPathname(normalizePathname(window.location.pathname));
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigateHome = useCallback(() => {
    if (normalizePathname(window.location.pathname) !== '/') {
      window.history.pushState({}, '', '/');
    }
    setPathname('/');
  }, []);

  if (!VALID_ROUTES.has(pathname)) {
    return <NotFoundPage onNavigateHome={navigateHome} />;
  }

  return <App />;
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <RootRouter />
  </StrictMode>,
);
