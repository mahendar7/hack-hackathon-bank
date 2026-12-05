import { configureStore } from '@reduxjs/toolkit';
import dateSearchReducer from '../features/accounts/dateSearchSlice';
import authReducer from '../features/auth/authSlice';
import { api } from '../services/api';

export function setupStore() {
  return configureStore({
    reducer: {
      auth: authReducer,
      dateSearch: dateSearchReducer,
      [api.reducerPath]: api.reducer,
    },
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware().concat(api.middleware),
  });
}

export const store = setupStore();

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
