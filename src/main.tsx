import { StrictMode } from 'react';
import { ThemeProvider } from '@mui/material';
import { createRoot } from 'react-dom/client';
import { Provider } from 'react-redux';
import { RouterProvider } from 'react-router-dom';
import { router } from './app/router';
import { store } from './app/store';
import { rehydrateAuth } from './features/auth/authSlice';
import { theme } from './theme/theme';
import './index.css';

// Restores the token from sessionStorage so a page refresh keeps the session.
store.dispatch(rehydrateAuth());

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Provider store={store}>
      {/* The MUI theme serves the screens built with MUI; the rest use Tailwind. */}
      <ThemeProvider theme={theme}>
        <RouterProvider router={router} />
      </ThemeProvider>
    </Provider>
  </StrictMode>,
);
