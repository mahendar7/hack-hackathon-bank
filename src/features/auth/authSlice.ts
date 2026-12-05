import type { PayloadAction } from '@reduxjs/toolkit';
import { createSlice } from '@reduxjs/toolkit';
import type { User } from '../../types/index';

export interface AuthState {
  token: string | null;
  user: User | null;
}

const initialState: AuthState = {
  token: null,
  user: null,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setCredentials: (
      state,
      action: PayloadAction<{ token: string; user: User }>
    ) => {
      const { token, user } = action.payload;
      state.token = token;
      state.user = user;
      sessionStorage.setItem('token', token);
    },
    logout: (state) => {
      state.token = null;
      state.user = null;
      sessionStorage.removeItem('token');
    },
    rehydrateAuth: (state) => {
      const token = sessionStorage.getItem('token');
      if (token) {
        state.token = token;
        // Note: User data would be fetched from API in production
      }
    },
  },
});

export const { setCredentials, logout, rehydrateAuth } = authSlice.actions;
export default authSlice.reducer;
