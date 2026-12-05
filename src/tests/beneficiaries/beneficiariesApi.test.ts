import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { configureStore } from '@reduxjs/toolkit';
import authReducer from '../../features/auth/authSlice';
import { api } from '../../services/api';
import { beneficiariesApi, getApiErrorMessage } from '../../features/beneficiaries/beneficiariesApi';
import type { Beneficiary } from '../../types/index';

const amit: Beneficiary = {
  id: 'BEN001',
  customerId: 'CUST001',
  name: 'Amit Patel',
  accountNumber: '2345678901',
  bankName: 'My Bank',
  ifscCode: 'MYBK0000001',
  relationship: 'Friend',
  createdAt: '2024-02-10T10:00:00Z',
};

function makeStore() {
  return configureStore({
    reducer: { auth: authReducer, [api.reducerPath]: api.reducer },
    middleware: (gdm) => gdm().concat(api.middleware),
  });
}

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

/** The fetch calls made so far, as { method, url, body }. */
async function recordedCalls(fetchMock: ReturnType<typeof vi.fn>) {
  return Promise.all(
    fetchMock.mock.calls.map(async ([request]) => {
      const req = request as Request;
      const text = req.method === 'GET' || req.method === 'DELETE' ? '' : await req.clone().text();
      const url = new URL(req.url);
      return {
        method: req.method,
        path: url.pathname,
        query: Object.fromEntries(url.searchParams),
        body: text ? JSON.parse(text) : undefined,
      };
    })
  );
}

describe('beneficiariesApi', () => {
  let fetchMock: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date('2026-12-05T10:00:00Z'));
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it('loads only the given customer’s beneficiaries, sorted by name', async () => {
    fetchMock.mockResolvedValue(jsonResponse([amit]));
    const store = makeStore();

    const result = await store.dispatch(beneficiariesApi.endpoints.getBeneficiaries.initiate('CUST001'));

    expect(result.data).toEqual([amit]);
    const [call] = await recordedCalls(fetchMock);
    expect(call).toMatchObject({
      method: 'GET',
      path: '/api/beneficiaries',
      query: { customerId: 'CUST001', _sort: 'name', _order: 'asc' },
    });
  });

  it('loads the customer’s own accounts', async () => {
    fetchMock.mockResolvedValue(jsonResponse([]));
    await makeStore().dispatch(beneficiariesApi.endpoints.getCustomerAccounts.initiate('CUST001'));
    const [call] = await recordedCalls(fetchMock);
    expect(call).toMatchObject({ method: 'GET', path: '/api/accounts', query: { customerId: 'CUST001' } });
  });

  it('adds a beneficiary with a created date', async () => {
    fetchMock.mockResolvedValue(jsonResponse({ ...amit, id: 'BEN009' }, 201));
    const newBeneficiary = {
      customerId: amit.customerId,
      name: amit.name,
      accountNumber: amit.accountNumber,
      bankName: amit.bankName,
      ifscCode: amit.ifscCode,
      relationship: amit.relationship,
    };

    await makeStore().dispatch(beneficiariesApi.endpoints.addBeneficiary.initiate(newBeneficiary));

    const [call] = await recordedCalls(fetchMock);
    expect(call).toMatchObject({
      method: 'POST',
      path: '/api/beneficiaries',
      body: { ...newBeneficiary, createdAt: '2026-12-05T10:00:00.000Z' },
    });
  });

  it('updates only the editable fields, with an updated date', async () => {
    fetchMock.mockResolvedValue(jsonResponse(amit));

    await makeStore().dispatch(
      beneficiariesApi.endpoints.updateBeneficiary.initiate({
        id: 'BEN001',
        name: 'Amit K Patel',
        bankName: 'My Bank',
        relationship: 'Family',
      })
    );

    const [call] = await recordedCalls(fetchMock);
    expect(call).toEqual({
      method: 'PATCH',
      path: '/api/beneficiaries/BEN001',
      query: {},
      body: {
        name: 'Amit K Patel',
        bankName: 'My Bank',
        relationship: 'Family',
        updatedAt: '2026-12-05T10:00:00.000Z',
      },
    });
  });

  it('deletes a beneficiary by id', async () => {
    fetchMock.mockResolvedValue(jsonResponse({}));
    await makeStore().dispatch(beneficiariesApi.endpoints.deleteBeneficiary.initiate('BEN001'));
    const [call] = await recordedCalls(fetchMock);
    expect(call).toMatchObject({ method: 'DELETE', path: '/api/beneficiaries/BEN001' });
  });

  type Store = ReturnType<typeof makeStore>;
  it.each<[string, (store: Store) => Promise<unknown>]>([
    ['add', (store) => store.dispatch(beneficiariesApi.endpoints.addBeneficiary.initiate({ ...amit }))],
    [
      'update',
      (store) =>
        store.dispatch(
          beneficiariesApi.endpoints.updateBeneficiary.initiate({
            id: 'BEN001',
            name: 'X Y Z',
            bankName: 'B',
            relationship: 'Other',
          })
        ),
    ],
    ['delete', (store) => store.dispatch(beneficiariesApi.endpoints.deleteBeneficiary.initiate('BEN001'))],
  ])('reloads the list after %s', async (_name, runMutation) => {
    fetchMock.mockImplementation(async () => jsonResponse([amit]));
    const store = makeStore();
    const subscription = store.dispatch(beneficiariesApi.endpoints.getBeneficiaries.initiate('CUST001'));
    await subscription;
    expect(fetchMock).toHaveBeenCalledTimes(1);

    await runMutation(store);

    await vi.waitFor(async () => {
      const gets = (await recordedCalls(fetchMock)).filter(
        (c) => c.method === 'GET' && c.path === '/api/beneficiaries'
      );
      expect(gets).toHaveLength(2);
    });
    subscription.unsubscribe();
  });

  it('returns the server’s error message on a failed request', async () => {
    fetchMock.mockResolvedValue(
      jsonResponse({ error: 'Validation failed', message: 'Invalid IFSC code' }, 400)
    );
    const result = await makeStore().dispatch(
      beneficiariesApi.endpoints.addBeneficiary.initiate({ ...amit })
    );
    expect('error' in result && getApiErrorMessage(result.error, 'fallback')).toBe('Invalid IFSC code');
  });
});

describe('getApiErrorMessage', () => {
  it('uses the message from the response body', () => {
    expect(getApiErrorMessage({ status: 409, data: { message: 'Already exists' } }, 'fallback')).toBe(
      'Already exists'
    );
  });

  it.each([
    ['no data', { status: 500 }],
    ['data without a message', { status: 500, data: { error: 'x' } }],
    ['a non-string message', { status: 500, data: { message: 42 } }],
    ['a network error', { status: 'FETCH_ERROR', error: 'TypeError: Failed to fetch' }],
    ['undefined', undefined],
    ['a plain Error', new Error('boom')],
  ])('falls back for %s', (_label, error) => {
    expect(getApiErrorMessage(error, 'fallback')).toBe('fallback');
  });
});
