import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { DateSearch } from './schemas';

/** The active date search, tied to the account it was made on. */
type DateSearchState = { active: (DateSearch & { accountId: string }) | null };

const initialState: DateSearchState = { active: null };

const dateSearchSlice = createSlice({
  name: 'dateSearch',
  initialState,
  reducers: {
    setDateSearch: (state, action: PayloadAction<DateSearchState['active']>) => {
      state.active = action.payload;
    },
  },
});

export const { setDateSearch } = dateSearchSlice.actions;
export default dateSearchSlice.reducer;
