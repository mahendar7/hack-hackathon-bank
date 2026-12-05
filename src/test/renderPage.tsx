import type { ReactNode } from 'react';
import { render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createStore, Provider } from 'jotai';
import { MemoryRouter, Route, Routes } from 'react-router-dom';

/** Renders a page at the given address with a fresh Jotai store, so tests share no state. */
export function renderPage(page: ReactNode, options: { path?: string; url?: string } = {}) {
  const { path = '/', url = path } = options;
  const user = userEvent.setup();
  const view = render(
    <Provider store={createStore()}>
      <MemoryRouter initialEntries={[url]}>
        <Routes>
          <Route path={path} element={page} />
        </Routes>
      </MemoryRouter>
    </Provider>,
  );
  return { user, ...view };
}
