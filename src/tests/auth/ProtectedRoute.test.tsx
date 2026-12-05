import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import { ProtectedRoute } from '../../components/ProtectedRoute';
import {
  checkAuthToken,
  setCachedUser,
  type SessionUser,
  type UserRole,
} from '../../services/jwtSession';

vi.mock('../../services/jwtSession', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../../services/jwtSession')>();
  return { ...actual, checkAuthToken: vi.fn() };
});

const mockCheckAuthToken = vi.mocked(checkAuthToken);

const customer: SessionUser = {
  id: 'USR001',
  customerId: 'CUST001',
  name: 'Rajesh Kumar',
  email: 'rajesh@example.com',
  role: 'customer',
};

function LoginProbe() {
  const location = useLocation();
  return <div>Login page{location.search}</div>;
}

function renderProtected(allowedRoles?: UserRole[]) {
  return render(
    <MemoryRouter initialEntries={['/app']}>
      <Routes>
        <Route
          path="/app"
          element={
            <ProtectedRoute allowedRoles={allowedRoles}>
              <div>Secret content</div>
            </ProtectedRoute>
          }
        />
        <Route path="/login" element={<LoginProbe />} />
      </Routes>
    </MemoryRouter>,
  );
}

beforeEach(() => {
  mockCheckAuthToken.mockReset();
});

describe('ProtectedRoute', () => {
  it('shows a spinner while the session is being checked', () => {
    mockCheckAuthToken.mockReturnValue(new Promise(() => {}));
    renderProtected();

    expect(screen.getByRole('progressbar')).toBeInTheDocument();
    expect(screen.queryByText('Secret content')).not.toBeInTheDocument();
  });

  it('renders the page when the token is valid', async () => {
    mockCheckAuthToken.mockResolvedValue({ valid: true, user: customer });
    renderProtected(['customer', 'admin']);

    expect(await screen.findByText('Secret content')).toBeInTheDocument();
  });

  it('redirects to login with the expired flag when the token is invalid', async () => {
    mockCheckAuthToken.mockResolvedValue({ valid: false, expired: true });
    renderProtected();

    expect(await screen.findByText('Login page?expired=1')).toBeInTheDocument();
    expect(screen.queryByText('Secret content')).not.toBeInTheDocument();
  });

  it('redirects to login when the response has no user', async () => {
    mockCheckAuthToken.mockResolvedValue({ valid: true });
    renderProtected();

    expect(await screen.findByText('Login page?expired=1')).toBeInTheDocument();
  });

  it('denies access when the role is not allowed', async () => {
    mockCheckAuthToken.mockResolvedValue({ valid: true, user: customer });
    renderProtected(['admin']);

    expect(await screen.findByText(/access denied/i)).toHaveTextContent(
      'your role (customer)',
    );
    expect(screen.queryByText('Secret content')).not.toBeInTheDocument();
  });

  describe('when the token check fails (server unreachable)', () => {
    it('uses the cached user', async () => {
      mockCheckAuthToken.mockRejectedValue(new Error('network down'));
      setCachedUser(customer);
      renderProtected(['customer']);

      expect(await screen.findByText('Secret content')).toBeInTheDocument();
    });

    it('still enforces roles on the cached user', async () => {
      mockCheckAuthToken.mockRejectedValue(new Error('network down'));
      setCachedUser(customer);
      renderProtected(['admin']);

      expect(await screen.findByText(/access denied/i)).toBeInTheDocument();
    });

    it('redirects to login when nothing is cached', async () => {
      mockCheckAuthToken.mockRejectedValue(new Error('network down'));
      renderProtected();

      expect(await screen.findByText('Login page?expired=1')).toBeInTheDocument();
    });
  });
});
