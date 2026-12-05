import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { LoginPage } from '../../features/auth/LoginPage';
import { loginWithJsonServer } from '../../services/authApi';
import { clearCachedUser } from '../../services/jwtSession';

vi.mock('../../services/authApi', () => ({
  loginWithJsonServer: vi.fn(),
}));

vi.mock('../../services/jwtSession', () => ({
  clearCachedUser: vi.fn(),
}));

const mockLogin = vi.mocked(loginWithJsonServer);
const mockClearCachedUser = vi.mocked(clearCachedUser);

const customer = {
  id: 'USR001',
  customerId: 'CUST001',
  name: 'Rajesh Kumar',
  email: 'rajesh@example.com',
  role: 'customer' as const,
};

function renderLogin(url = '/login') {
  const user = userEvent.setup();
  render(
    <MemoryRouter initialEntries={[url]}>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/" element={<div>Home page</div>} />
        <Route path="/app" element={<div>Customer dashboard</div>} />
        <Route path="/admin" element={<div>Admin dashboard</div>} />
      </Routes>
    </MemoryRouter>,
  );
  return {
    user,
    customerId: () => screen.getByPlaceholderText(/customer id/i),
    password: () => screen.getByPlaceholderText('Password'),
    loginButton: () => screen.getByRole('button', { name: /login/i }),
  };
}

beforeEach(() => {
  mockLogin.mockReset();
  mockClearCachedUser.mockReset();
});

describe('LoginPage', () => {
  it('renders the login form', () => {
    const { customerId, password, loginButton } = renderLogin();

    expect(customerId()).toBeInTheDocument();
    expect(password()).toHaveAttribute('type', 'password');
    expect(loginButton()).toBeEnabled();
    expect(screen.getByRole('button', { name: /cancel/i })).toBeInTheDocument();
    expect(screen.queryByText(/session has expired/i)).not.toBeInTheDocument();
  });

  describe('validation', () => {
    it('shows required errors and does not call the API when submitted empty', async () => {
      const { user, loginButton } = renderLogin();

      await user.click(loginButton());

      expect(await screen.findByText('Customer ID is required')).toBeInTheDocument();
      expect(screen.getByText('Password is required')).toBeInTheDocument();
      expect(mockLogin).not.toHaveBeenCalled();
    });

    it('rejects a customer ID that is too short', async () => {
      const { user, customerId, password, loginButton } = renderLogin();

      await user.type(customerId(), 'CU1');
      await user.type(password(), 'secret123');
      await user.click(loginButton());

      expect(
        await screen.findByText('Customer ID must be at least 4 characters'),
      ).toBeInTheDocument();
      expect(mockLogin).not.toHaveBeenCalled();
    });

    it('rejects a customer ID with special characters', async () => {
      const { user, customerId, password, loginButton } = renderLogin();

      await user.type(customerId(), 'CUST-001');
      await user.type(password(), 'secret123');
      await user.click(loginButton());

      expect(
        await screen.findByText(/must contain only letters and numbers/i),
      ).toBeInTheDocument();
      expect(mockLogin).not.toHaveBeenCalled();
    });

    it('rejects a password shorter than 6 characters', async () => {
      const { user, customerId, password, loginButton } = renderLogin();

      await user.type(customerId(), 'CUST001');
      await user.type(password(), '123');
      await user.click(loginButton());

      expect(
        await screen.findByText('Password must be at least 6 characters'),
      ).toBeInTheDocument();
      expect(mockLogin).not.toHaveBeenCalled();
    });

    it('rejects a password made only of spaces', async () => {
      const { user, customerId, password, loginButton } = renderLogin();

      await user.type(customerId(), 'CUST001');
      await user.type(password(), '       ');
      await user.click(loginButton());

      expect(
        await screen.findByText('Password cannot be only spaces'),
      ).toBeInTheDocument();
      expect(mockLogin).not.toHaveBeenCalled();
    });

    it('validates a field when it loses focus', async () => {
      const { user, customerId } = renderLogin();

      await user.click(customerId());
      await user.tab();

      expect(await screen.findByText('Customer ID is required')).toBeInTheDocument();
    });
  });

  describe('submitting', () => {
    it('logs a customer in and goes to the customer dashboard', async () => {
      mockLogin.mockResolvedValue({ user: customer, token: 'jwt' });
      const { user, customerId, password, loginButton } = renderLogin();

      await user.type(customerId(), '  CUST001  ');
      await user.type(password(), 'secret123');
      await user.click(loginButton());

      expect(await screen.findByText('Customer dashboard')).toBeInTheDocument();
      // The schema trims the customer ID before it is sent.
      expect(mockLogin).toHaveBeenCalledWith('CUST001', 'secret123');
    });

    it('sends an admin to the admin dashboard', async () => {
      mockLogin.mockResolvedValue({ user: { ...customer, role: 'admin' } });
      const { user, customerId, password, loginButton } = renderLogin();

      await user.type(customerId(), 'ADMIN01');
      await user.type(password(), 'admin123');
      await user.click(loginButton());

      expect(await screen.findByText('Admin dashboard')).toBeInTheDocument();
    });

    it('shows the error message when login fails', async () => {
      mockLogin.mockRejectedValue(new Error('Invalid Customer ID and/or Password.'));
      const { user, customerId, password, loginButton } = renderLogin();

      await user.type(customerId(), 'CUST001');
      await user.type(password(), 'wrongpass');
      await user.click(loginButton());

      expect(await screen.findByRole('alert')).toHaveTextContent(
        'Invalid Customer ID and/or Password.',
      );
      expect(screen.queryByText('Customer dashboard')).not.toBeInTheDocument();
    });

    it('shows a generic message when the failure is not an Error', async () => {
      mockLogin.mockRejectedValue('boom');
      const { user, customerId, password, loginButton } = renderLogin();

      await user.type(customerId(), 'CUST001');
      await user.type(password(), 'wrongpass');
      await user.click(loginButton());

      expect(await screen.findByRole('alert')).toHaveTextContent(
        'Invalid Customer ID and/or Password. Please try again.',
      );
    });

    it('clears the previous error when the user tries again', async () => {
      mockLogin
        .mockRejectedValueOnce(new Error('Invalid Customer ID and/or Password.'))
        .mockResolvedValueOnce({ user: customer });
      const { user, customerId, password, loginButton } = renderLogin();

      await user.type(customerId(), 'CUST001');
      await user.type(password(), 'wrongpass');
      await user.click(loginButton());
      expect(await screen.findByRole('alert')).toBeInTheDocument();

      await user.clear(password());
      await user.type(password(), 'secret123');
      await user.click(loginButton());

      expect(await screen.findByText('Customer dashboard')).toBeInTheDocument();
    });

    it('disables the buttons and shows progress while signing in', async () => {
      let resolveLogin!: (value: { user: typeof customer }) => void;
      mockLogin.mockReturnValue(
        new Promise((resolve) => {
          resolveLogin = resolve;
        }),
      );
      const { user, customerId, password } = renderLogin();

      await user.type(customerId(), 'CUST001');
      await user.type(password(), 'secret123');
      await user.click(screen.getByRole('button', { name: /login/i }));

      const submitting = await screen.findByRole('button', { name: /signing in/i });
      expect(submitting).toBeDisabled();
      expect(screen.getByRole('button', { name: /cancel/i })).toBeDisabled();

      resolveLogin({ user: customer });
      expect(await screen.findByText('Customer dashboard')).toBeInTheDocument();
    });
  });

  it('toggles password visibility', async () => {
    const { user, password } = renderLogin();

    await user.click(screen.getByRole('button', { name: 'Show password' }));
    expect(password()).toHaveAttribute('type', 'text');

    await user.click(screen.getByRole('button', { name: 'Hide password' }));
    expect(password()).toHaveAttribute('type', 'password');
  });

  it('cancel clears the form and goes to the home page', async () => {
    const { user, customerId } = renderLogin();

    await user.type(customerId(), 'CUST001');
    await user.click(screen.getByRole('button', { name: /cancel/i }));

    expect(await screen.findByText('Home page')).toBeInTheDocument();
    expect(mockLogin).not.toHaveBeenCalled();
  });

  it('clicking the brand in the header goes to the home page', async () => {
    const { user } = renderLogin();

    // The first "My Bank" is the app bar title.
    await user.click(screen.getAllByText('My Bank')[0]);

    expect(await screen.findByText('Home page')).toBeInTheDocument();
  });

  describe('expired session', () => {
    it('shows the expired banner and clears the cached user', async () => {
      renderLogin('/login?expired=1');

      expect(
        screen.getByText('Your session has expired. Please log in again.'),
      ).toBeInTheDocument();
      await waitFor(() => expect(mockClearCachedUser).toHaveBeenCalledTimes(1));
    });

    it('does not clear the cached user on a normal visit', () => {
      renderLogin('/login');

      expect(mockClearCachedUser).not.toHaveBeenCalled();
    });
  });
});
