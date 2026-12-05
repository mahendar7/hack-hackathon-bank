import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import { configureStore } from '@reduxjs/toolkit';
import authReducer, { setCredentials } from '../../features/auth/authSlice';
import { api } from '../../services/api';
import { ProfilePage } from '../../features/profile/ProfilePage';
import type { Profile } from '../../types/index';

// ---------------------------------------------------------------------------
// A tiny in-memory stand-in for the json-server mock API.
// ---------------------------------------------------------------------------

const seed = (): Profile[] => [
  {
    id: 'PROF001',
    customerId: 'CUST001',
    firstName: 'Rajesh',
    lastName: 'Kumar',
    dateOfBirth: '1990-05-15',
    gender: 'Male',
    phone: '+91 98765 43210',
    email: 'rajesh@example.com',
    address: '123 Main Street',
    city: 'Mumbai',
    state: 'Maharashtra',
    zipCode: '400001',
    country: 'India',
    panNumber: 'ABCDE1234F',
    aadharNumber: '1234 5678 9012',
    updatedAt: '2024-10-20T10:00:00Z',
  },
  {
    id: 'PROF002',
    customerId: 'CUST002',
    firstName: 'Priya',
    lastName: 'Singh',
    dateOfBirth: '1992-01-01',
    gender: 'Female',
    phone: '+91 91234 56789',
    email: 'priya@example.com',
    address: '9 Lake View',
    city: 'Delhi',
    state: 'Delhi',
    zipCode: '110001',
    country: 'India',
    panNumber: 'PQRST6789K',
    aadharNumber: 'XXXX XXXX 4321',
  },
];

let profiles: Profile[];
let failNext: { method: string; status: number; message: string } | null;

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

async function fakeServer(request: Request): Promise<Response> {
  const url = new URL(request.url);
  const path = url.pathname.replace(/^\/api/, '');
  const { method } = request;

  if (failNext && failNext.method === method) {
    const { status, message } = failNext;
    failNext = null;
    return json({ error: 'Failed', message }, status);
  }
  if (method === 'GET' && path === '/profiles') {
    const customerId = url.searchParams.get('customerId');
    return json(profiles.filter((p) => p.customerId === customerId));
  }
  const idMatch = path.match(/^\/profiles\/(.+)$/);
  if (idMatch && method === 'PATCH') {
    const target = profiles.find((p) => p.id === idMatch[1]);
    if (!target) return json({ message: 'Not found' }, 404);
    Object.assign(target, await request.clone().json());
    return json(target);
  }
  return json({ message: `Unhandled ${method} ${path}` }, 500);
}

let fetchMock: ReturnType<typeof vi.fn>;

beforeEach(() => {
  profiles = seed();
  failNext = null;
  fetchMock = vi.fn((input: Request) => fakeServer(input));
  vi.stubGlobal('fetch', fetchMock);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

function requestsFor(method: string) {
  return fetchMock.mock.calls.map(([r]) => r as Request).filter((r) => r.method === method);
}

// ---------------------------------------------------------------------------
// Rendering helpers
// ---------------------------------------------------------------------------

function renderPage({ customerId }: { customerId?: string } = { customerId: 'CUST001' }) {
  const store = configureStore({
    reducer: { auth: authReducer, [api.reducerPath]: api.reducer },
    middleware: (gdm) => gdm().concat(api.middleware),
  });
  // Each test gets a fresh store, so cached results never leak between tests.
  store.dispatch(api.util.resetApiState());
  if (customerId) {
    store.dispatch(
      setCredentials({
        token: 'test-token',
        user: { id: 'USR', customerId, name: 'Test', email: 't@example.com', role: 'customer' },
      })
    );
  }
  render(
    <Provider store={store}>
      <MemoryRouter>
        <ProfilePage />
      </MemoryRouter>
    </Provider>
  );
  return { user: userEvent.setup() };
}

const contactCard = () => screen.getByRole('region', { name: 'Contact details' });
const personalCard = () => screen.getByRole('region', { name: 'Personal details' });

async function startEditing(user: ReturnType<typeof userEvent.setup>) {
  await screen.findByText('Rajesh Kumar');
  await user.click(within(contactCard()).getByRole('button', { name: /edit/i }));
}

async function replace(user: ReturnType<typeof userEvent.setup>, label: RegExp, value: string) {
  const input = screen.getByLabelText(label);
  await user.clear(input);
  if (value) await user.type(input, value);
}

// ---------------------------------------------------------------------------

describe('ProfilePage', () => {
  it('shows a spinner, then the logged-in customer’s profile', async () => {
    renderPage();
    expect(screen.getByRole('status', { name: 'Loading profile' })).toBeInTheDocument();
    expect(await screen.findByText('Rajesh Kumar')).toBeInTheDocument();
    expect(screen.getByText('CUST001')).toBeInTheDocument();
    expect(screen.getByText(/last updated 20 Oct 2024/i)).toBeInTheDocument();

    const url = new URL((fetchMock.mock.calls[0][0] as Request).url);
    expect(url.pathname).toBe('/api/profiles');
    expect(url.searchParams.get('customerId')).toBe('CUST001');
    expect(screen.queryByText('Priya Singh')).not.toBeInTheDocument();
  });

  it('shows personal details read-only, with PAN and Aadhaar masked', async () => {
    renderPage();
    await screen.findByText('Rajesh Kumar');
    const card = personalCard();
    expect(within(card).getByText('15 May 1990')).toBeInTheDocument();
    expect(within(card).getByText('Male')).toBeInTheDocument();
    expect(within(card).getByText('XXXXXX234F')).toBeInTheDocument();
    expect(within(card).getByText('XXXX XXXX 9012')).toBeInTheDocument();
    expect(within(card).queryByRole('button')).not.toBeInTheDocument();
    expect(within(card).queryByRole('textbox')).not.toBeInTheDocument();

    // The full numbers never reach the page.
    expect(document.body).not.toHaveTextContent('ABCDE1234F');
    expect(document.body).not.toHaveTextContent('1234 5678 9012');
  });

  it('shows the contact details', async () => {
    renderPage();
    await screen.findByText('Rajesh Kumar');
    const card = contactCard();
    expect(within(card).getByText('+91 98765 43210')).toBeInTheDocument();
    expect(within(card).getByText('rajesh@example.com')).toBeInTheDocument();
    expect(within(card).getByText('123 Main Street')).toBeInTheDocument();
    expect(within(card).getByText('400001')).toBeInTheDocument();
  });

  it('uses the customer cached at login when Redux has no user', async () => {
    sessionStorage.setItem(
      'mybank_user',
      JSON.stringify({ id: 'U2', customerId: 'CUST002', name: 'Priya', email: 'p@x.com', role: 'customer' })
    );
    renderPage({});
    expect(await screen.findByText('Priya Singh')).toBeInTheDocument();
  });

  it('opens the form pre-filled, with Save disabled until something changes', async () => {
    const { user } = renderPage();
    await startEditing(user);
    expect(screen.getByLabelText(/mobile number/i)).toHaveValue('+91 98765 43210');
    expect(screen.getByLabelText(/^email/i)).toHaveValue('rajesh@example.com');
    expect(screen.getByLabelText(/country/i)).toHaveAttribute('readonly');
    expect(screen.getByRole('button', { name: /save changes/i })).toBeDisabled();
    // Name and KYC fields are never in the form.
    expect(screen.queryByLabelText(/first name|pan|aadhaar|date of birth/i)).not.toBeInTheDocument();
  });

  it('saves only the changed fields and shows a success message', async () => {
    const { user } = renderPage();
    await startEditing(user);
    await replace(user, /mobile number/i, '9123456780');
    await replace(user, /^city/i, 'Navi Mumbai');
    await user.click(screen.getByRole('button', { name: /save changes/i }));

    expect(await screen.findByText('Your contact details have been updated.')).toBeInTheDocument();
    const [patch] = requestsFor('PATCH');
    expect(new URL(patch.url).pathname).toBe('/api/profiles/PROF001');
    const body = await patch.clone().json();
    expect(body).toEqual({
      phone: '+91 91234 56780',
      city: 'Navi Mumbai',
      updatedAt: expect.any(String),
    });

    // Back in view mode with the new values.
    expect(screen.queryByRole('form', { name: /edit contact details/i })).not.toBeInTheDocument();
    expect(within(contactCard()).getByText('+91 91234 56780')).toBeInTheDocument();
    expect(within(contactCard()).getByText('Navi Mumbai')).toBeInTheDocument();
  });

  it('shows validation errors and does not save invalid details', async () => {
    const { user } = renderPage();
    await startEditing(user);
    await replace(user, /mobile number/i, '12345');
    await replace(user, /^email/i, 'not-an-email');
    await replace(user, /pin code/i, '0123');
    await user.click(screen.getByRole('button', { name: /save changes/i }));

    expect(await screen.findByText('Enter a valid 10-digit Indian mobile number')).toBeInTheDocument();
    expect(screen.getByText('Enter a valid email address')).toBeInTheDocument();
    expect(screen.getByText('PIN code must be 6 digits and cannot start with 0')).toBeInTheDocument();
    expect(requestsFor('PATCH')).toHaveLength(0);
  });

  it('closes without saving when only spacing or case changed', async () => {
    const { user } = renderPage();
    await startEditing(user);
    await replace(user, /^email/i, 'RAJESH@example.com ');
    await user.click(screen.getByRole('button', { name: /save changes/i }));
    await waitFor(() =>
      expect(screen.queryByRole('form', { name: /edit contact details/i })).not.toBeInTheDocument()
    );
    expect(requestsFor('PATCH')).toHaveLength(0);
  });

  it('discards edits on Cancel', async () => {
    const { user } = renderPage();
    await startEditing(user);
    await replace(user, /^city/i, 'Pune');
    await user.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(within(contactCard()).getByText('Mumbai')).toBeInTheDocument();
    expect(requestsFor('PATCH')).toHaveLength(0);
  });

  it('shows the server error and keeps the form open when saving fails', async () => {
    const { user } = renderPage();
    await startEditing(user);
    await replace(user, /^city/i, 'Pune');
    failNext = { method: 'PATCH', status: 500, message: 'Profile service unavailable' };
    await user.click(screen.getByRole('button', { name: /save changes/i }));
    expect(await screen.findByText('Profile service unavailable')).toBeInTheDocument();
    expect(screen.getByLabelText(/^city/i)).toHaveValue('Pune');
  });

  it('shows an error with Retry when the profile cannot be loaded', async () => {
    failNext = { method: 'GET', status: 500, message: 'down' };
    const { user } = renderPage();
    expect(await screen.findByText('Could not load your profile.')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Retry' }));
    expect(await screen.findByText('Rajesh Kumar')).toBeInTheDocument();
  });

  it('explains when no profile exists for the customer', async () => {
    renderPage({ customerId: 'CUST999' });
    expect(await screen.findByText(/no profile details were found/i)).toBeInTheDocument();
  });
});
