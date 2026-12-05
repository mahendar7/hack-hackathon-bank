import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Provider } from 'react-redux';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import { configureStore } from '@reduxjs/toolkit';
import authReducer, { setCredentials } from '../../features/auth/authSlice';
import { api } from '../../services/api';
import { BeneficiariesPage } from '../../features/beneficiaries/BeneficiariesPage';
import type { Account, Beneficiary } from '../../types/index';

// ---------------------------------------------------------------------------
// A tiny in-memory stand-in for the json-server mock API.
// ---------------------------------------------------------------------------

interface FakeDb {
  beneficiaries: Beneficiary[];
  accounts: (Account & { customerId: string })[];
}

const seed = (): FakeDb => ({
  beneficiaries: [
    {
      id: 'BEN001',
      customerId: 'CUST001',
      name: 'Amit Patel',
      accountNumber: '2345678901',
      bankName: 'My Bank',
      ifscCode: 'MYBK0000001',
      relationship: 'Friend',
      createdAt: '2024-02-10T10:00:00Z',
    },
    {
      id: 'BEN002',
      customerId: 'CUST001',
      name: 'Deepak Sharma',
      accountNumber: '3456789012',
      bankName: 'HDFC Bank',
      ifscCode: 'HDFC0000002',
      relationship: 'Colleague',
      createdAt: '2024-02-15T14:30:00Z',
    },
    {
      id: 'BEN003',
      customerId: 'CUST002',
      name: 'Other Customers Payee',
      accountNumber: '1234567890',
      bankName: 'My Bank',
      ifscCode: 'MYBK0000001',
      relationship: 'Family',
      createdAt: '2024-02-01T09:00:00Z',
    },
  ],
  accounts: [
    {
      id: 'ACC001',
      customerId: 'CUST001',
      accountNumber: '1234567890',
      accountType: 'Savings',
      balance: 50000,
      currency: 'INR',
    },
  ],
});

let db: FakeDb;
/** Set to make the next request to "METHOD /path" fail with this status and message. */
let failNext: { method: string; path: string; status: number; message: string } | null;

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

  if (failNext && failNext.method === method && path.startsWith(failNext.path)) {
    const { status, message } = failNext;
    failNext = null;
    return json({ error: 'Failed', message }, status);
  }

  const customerId = url.searchParams.get('customerId');
  if (method === 'GET' && path === '/beneficiaries') {
    const rows = db.beneficiaries.filter((b) => b.customerId === customerId);
    return json([...rows].sort((a, b) => a.name.localeCompare(b.name)));
  }
  if (method === 'GET' && path === '/accounts') {
    return json(db.accounts.filter((a) => a.customerId === customerId));
  }
  if (method === 'POST' && path === '/beneficiaries') {
    const created = { id: `BEN${Date.now()}`, ...(await request.clone().json()) } as Beneficiary;
    db.beneficiaries.push(created);
    return json(created, 201);
  }
  const idMatch = path.match(/^\/beneficiaries\/(.+)$/);
  if (idMatch && method === 'PATCH') {
    const target = db.beneficiaries.find((b) => b.id === idMatch[1]);
    if (!target) return json({ message: 'Not found' }, 404);
    Object.assign(target, await request.clone().json());
    return json(target);
  }
  if (idMatch && method === 'DELETE') {
    db.beneficiaries = db.beneficiaries.filter((b) => b.id !== idMatch[1]);
    return json({});
  }
  return json({ message: `Unhandled ${method} ${path}` }, 500);
}

let fetchMock: ReturnType<typeof vi.fn>;

beforeEach(() => {
  db = seed();
  failNext = null;
  fetchMock = vi.fn((input: Request) => fakeServer(input));
  vi.stubGlobal('fetch', fetchMock);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

/** The requests the page sent, as "METHOD /path". */
function requests() {
  return fetchMock.mock.calls.map(([r]) => {
    const req = r as Request;
    return `${req.method} ${new URL(req.url).pathname.replace(/^\/api/, '')}`;
  });
}

async function requestBody(method: string) {
  const call = fetchMock.mock.calls.find(([r]) => (r as Request).method === method);
  return (call![0] as Request).clone().json();
}

// ---------------------------------------------------------------------------
// Rendering helpers
// ---------------------------------------------------------------------------

function TransferPageStub() {
  const location = useLocation();
  return (
    <div>
      <h1>Transfer page</h1>
      <p data-testid="search">{location.search}</p>
      <p data-testid="state">{JSON.stringify(location.state)}</p>
    </div>
  );
}

function renderPage({ customerId = 'CUST001' }: { customerId?: string } = {}) {
  const store = configureStore({
    reducer: { auth: authReducer, [api.reducerPath]: api.reducer },
    middleware: (gdm) => gdm().concat(api.middleware),
  });
  store.dispatch(
    setCredentials({
      token: 'test-token',
      user: { id: 'USR', customerId, name: 'Test', email: 't@example.com', role: 'customer' },
    })
  );
  render(
    <Provider store={store}>
      <MemoryRouter initialEntries={['/app/beneficiaries']}>
        <Routes>
          <Route path="/app/beneficiaries" element={<BeneficiariesPage />} />
          <Route path="/app/transfer" element={<TransferPageStub />} />
        </Routes>
      </MemoryRouter>
    </Provider>
  );
  return { user: userEvent.setup() };
}

const cardFor = (name: string) =>
  screen.getByRole('button', { name: `Send money to ${name}` }).closest('.MuiCard-root') as HTMLElement;

async function fillAddForm(
  user: ReturnType<typeof userEvent.setup>,
  { name = 'Neha Rao', account = '998877665544', ifsc = 'HDFC0001234', bank = 'HDFC Bank' } = {}
) {
  const dialog = await screen.findByRole('dialog');
  const d = within(dialog);
  await user.type(d.getByLabelText(/beneficiary name/i), name);
  await user.type(d.getByLabelText(/^account number/i), account);
  await user.type(d.getByLabelText(/confirm account number/i), account);
  await user.type(d.getByLabelText(/ifsc code/i), ifsc);
  await user.type(d.getByLabelText(/bank name/i), bank);
  await user.click(d.getByRole('combobox', { name: /relationship/i }));
  await user.click(await screen.findByRole('option', { name: 'Family' }));
  return d;
}

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

describe('BeneficiariesPage – list', () => {
  it('shows a loading state, then only the logged-in customer’s beneficiaries', async () => {
    renderPage();
    expect(screen.getByLabelText('Loading beneficiaries')).toBeInTheDocument();

    expect(await screen.findByText('Amit Patel')).toBeInTheDocument();
    expect(screen.getByText('Deepak Sharma')).toBeInTheDocument();
    expect(screen.queryByText('Other Customers Payee')).not.toBeInTheDocument();
    expect(screen.queryByLabelText('Loading beneficiaries')).not.toBeInTheDocument();
  });

  it('uses the customer id of the logged-in user', async () => {
    renderPage({ customerId: 'CUST002' });
    expect(await screen.findByText('Other Customers Payee')).toBeInTheDocument();
    expect(screen.queryByText('Amit Patel')).not.toBeInTheDocument();
  });

  it('shows the beneficiary count', async () => {
    renderPage();
    await screen.findByText('Amit Patel');
    const heading = screen.getByRole('heading', { name: 'Beneficiaries' });
    expect(within(heading.parentElement!).getByText('2')).toBeInTheDocument();
  });

  it('masks account numbers on the cards', async () => {
    renderPage();
    await screen.findByText('Amit Patel');
    expect(within(cardFor('Amit Patel')).getByText('•••• 8901')).toBeInTheDocument();
    expect(screen.queryByText('2345678901')).not.toBeInTheDocument();
  });

  it('shows an empty state with a button that opens the add form', async () => {
    db.beneficiaries = [];
    const { user } = renderPage();
    expect(await screen.findByText('No beneficiaries yet')).toBeInTheDocument();
    expect(screen.queryByPlaceholderText(/search/i)).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /add your first beneficiary/i }));
    expect(await screen.findByRole('dialog')).toBeInTheDocument();
  });

  it('shows an error with a Retry button when loading fails', async () => {
    failNext = { method: 'GET', path: '/beneficiaries', status: 500, message: 'down' };
    const { user } = renderPage();
    expect(await screen.findByText('Could not load beneficiaries.')).toBeInTheDocument();
    expect(screen.queryByText('No beneficiaries yet')).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Retry' }));
    expect(await screen.findByText('Amit Patel')).toBeInTheDocument();
  });
});

describe('BeneficiariesPage – search and filters', () => {
  it.each([
    ['name', 'deepak'],
    ['bank', 'hdfc bank'],
    ['IFSC', 'hdfc0000002'],
    ['last digits of the account', '9012'],
  ])('searches by %s', async (_label, query) => {
    const { user } = renderPage();
    await screen.findByText('Amit Patel');
    await user.type(screen.getByPlaceholderText(/search/i), query);
    expect(screen.getByText('Deepak Sharma')).toBeInTheDocument();
    expect(screen.queryByText('Amit Patel')).not.toBeInTheDocument();
  });

  it('does not match digits in the middle of an account number', async () => {
    const { user } = renderPage();
    await screen.findByText('Amit Patel');
    await user.type(screen.getByPlaceholderText(/search/i), '45678');
    expect(screen.getByText('No matching beneficiaries')).toBeInTheDocument();
  });

  it('filters by relationship', async () => {
    const { user } = renderPage();
    await screen.findByText('Amit Patel');
    await user.click(screen.getByRole('button', { name: 'Colleague' }));
    expect(screen.getByText('Deepak Sharma')).toBeInTheDocument();
    expect(screen.queryByText('Amit Patel')).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'All' }));
    expect(screen.getByText('Amit Patel')).toBeInTheDocument();
  });

  it('shows a no-results message and clears filters', async () => {
    const { user } = renderPage();
    await screen.findByText('Amit Patel');
    await user.click(screen.getByRole('button', { name: 'Business' }));
    await user.type(screen.getByPlaceholderText(/search/i), 'zzz');
    expect(screen.getByText('No matching beneficiaries')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Clear filters' }));
    expect(screen.getByPlaceholderText(/search/i)).toHaveValue('');
    expect(screen.getByText('Amit Patel')).toBeInTheDocument();
    expect(screen.getByText('Deepak Sharma')).toBeInTheDocument();
  });
});

describe('BeneficiariesPage – add', () => {
  it('adds a beneficiary for the logged-in customer and shows it in the list', async () => {
    const { user } = renderPage();
    await screen.findByText('Amit Patel');
    await user.click(screen.getByRole('button', { name: 'Add beneficiary' }));
    const d = await fillAddForm(user, { ifsc: 'hdfc0001234' });
    await user.click(d.getByRole('button', { name: 'Add beneficiary' }));

    expect(await screen.findByText('Beneficiary "Neha Rao" added.')).toBeInTheDocument();
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(await screen.findByText('Neha Rao')).toBeInTheDocument();

    const body = await requestBody('POST');
    expect(body).toMatchObject({
      customerId: 'CUST001',
      name: 'Neha Rao',
      accountNumber: '998877665544',
      ifscCode: 'HDFC0001234',
      bankName: 'HDFC Bank',
      relationship: 'Family',
    });
    expect(body).not.toHaveProperty('confirmAccountNumber');
  });

  it('blocks adding one of the customer’s own accounts (loaded from the API)', async () => {
    const { user } = renderPage();
    await screen.findByText('Amit Patel');
    await user.click(screen.getByRole('button', { name: 'Add beneficiary' }));
    const d = await fillAddForm(user, { account: '1234567890' });
    await user.click(d.getByRole('button', { name: 'Add beneficiary' }));

    expect(await d.findByText(/cannot add your own account/i)).toBeInTheDocument();
    expect(requests()).not.toContain('POST /beneficiaries');
  });

  it('blocks a duplicate of a beneficiary already in the list', async () => {
    const { user } = renderPage();
    await screen.findByText('Amit Patel');
    await user.click(screen.getByRole('button', { name: 'Add beneficiary' }));
    const d = await fillAddForm(user, { account: '2345678901', ifsc: 'MYBK0000001' });
    await user.click(d.getByRole('button', { name: 'Add beneficiary' }));

    expect(await d.findByText(/already exists/i)).toBeInTheDocument();
    expect(requests()).not.toContain('POST /beneficiaries');
  });

  it('shows the server’s message and keeps the dialog open when saving fails', async () => {
    const { user } = renderPage();
    await screen.findByText('Amit Patel');
    failNext = { method: 'POST', path: '/beneficiaries', status: 400, message: 'Invalid IFSC code' };
    await user.click(screen.getByRole('button', { name: 'Add beneficiary' }));
    const d = await fillAddForm(user);
    await user.click(d.getByRole('button', { name: 'Add beneficiary' }));

    expect(await d.findByText('Invalid IFSC code')).toBeInTheDocument();
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.queryByText(/added\./)).not.toBeInTheDocument();
  });
});

describe('BeneficiariesPage – edit', () => {
  it('saves only the editable fields and updates the card', async () => {
    const { user } = renderPage();
    await screen.findByText('Amit Patel');
    await user.click(screen.getByRole('button', { name: 'Edit Amit Patel' }));

    const d = within(await screen.findByRole('dialog'));
    const name = d.getByLabelText(/beneficiary name/i);
    expect(name).toHaveValue('Amit Patel');
    await user.clear(name);
    await user.type(name, 'Amit K Patel');
    await user.click(d.getByRole('button', { name: 'Save changes' }));

    expect(await screen.findByText('Beneficiary "Amit K Patel" updated.')).toBeInTheDocument();
    expect(await screen.findByText('Amit K Patel')).toBeInTheDocument();
    expect(requests()).toContain('PATCH /beneficiaries/BEN001');

    const body = await requestBody('PATCH');
    expect(Object.keys(body).sort()).toEqual(['bankName', 'name', 'relationship', 'updatedAt']);
    expect(body.name).toBe('Amit K Patel');
  });
});

describe('BeneficiariesPage – delete', () => {
  it('asks for confirmation, then removes the beneficiary', async () => {
    const { user } = renderPage();
    await screen.findByText('Amit Patel');
    await user.click(screen.getByRole('button', { name: 'Delete Amit Patel' }));

    const d = within(await screen.findByRole('dialog'));
    expect(d.getByText('Delete beneficiary?')).toBeInTheDocument();
    expect(d.getByText(/•••• 8901/)).toBeInTheDocument();
    await user.click(d.getByRole('button', { name: 'Delete' }));

    expect(await screen.findByText('Beneficiary "Amit Patel" removed.')).toBeInTheDocument();
    await waitFor(() => expect(screen.queryByText('Amit Patel')).not.toBeInTheDocument());
    expect(requests()).toContain('DELETE /beneficiaries/BEN001');
  });

  it('does nothing when cancelled', async () => {
    const { user } = renderPage();
    await screen.findByText('Amit Patel');
    await user.click(screen.getByRole('button', { name: 'Delete Amit Patel' }));
    await user.click(within(await screen.findByRole('dialog')).getByRole('button', { name: 'Cancel' }));

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(screen.getByText('Amit Patel')).toBeInTheDocument();
    expect(requests().some((r) => r.startsWith('DELETE'))).toBe(false);
  });

  it('shows an error in the dialog when deleting fails', async () => {
    const { user } = renderPage();
    await screen.findByText('Amit Patel');
    failNext = { method: 'DELETE', path: '/beneficiaries', status: 500, message: 'Try later' };
    await user.click(screen.getByRole('button', { name: 'Delete Amit Patel' }));
    const d = within(await screen.findByRole('dialog'));
    await user.click(d.getByRole('button', { name: 'Delete' }));

    expect(await d.findByText('Try later')).toBeInTheDocument();
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByText('Amit Patel', { selector: 'h6' })).toBeInTheDocument();
  });
});

describe('BeneficiariesPage – send money', () => {
  it('opens the transfer page with the beneficiary in router state, not in the URL', async () => {
    const { user } = renderPage();
    await screen.findByText('Amit Patel');
    await user.click(screen.getByRole('button', { name: 'Send money to Deepak Sharma' }));

    expect(await screen.findByRole('heading', { name: 'Transfer page' })).toBeInTheDocument();
    expect(screen.getByTestId('search')).toHaveTextContent(/^$/);
    expect(JSON.parse(screen.getByTestId('state').textContent!)).toEqual({ beneficiaryId: 'BEN002' });
  });
});
