import type { ReactNode } from 'react';
import { render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Provider } from 'react-redux';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { setupStore } from '../app/store';
import { setCachedUser } from '../services/jwtSession';

/** Renders a page for a signed-in customer, with a fresh Redux store so tests share no state. */
export function renderPage(
  page: ReactNode,
  options: { path?: string; url?: string; customerId?: string } = {},
) {
  const { path = '/', url = path, customerId = 'CUST001' } = options;
  setCachedUser({
    id: 'USR-TEST',
    customerId,
    name: 'Test User',
    email: 'test@example.com',
    role: 'customer',
  });
  const user = userEvent.setup();
  const view = render(
    <Provider store={setupStore()}>
      <MemoryRouter initialEntries={[url]}>
        <Routes>
          <Route path={path} element={page} />
        </Routes>
      </MemoryRouter>
    </Provider>,
  );
  return { user, ...view };
}
