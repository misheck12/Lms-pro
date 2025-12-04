import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api';

const initialState = {
  leagues: [],
  currentLeague: null,
  isLoading: false,
  isError: false,
  message: '',
};

export const getLeagues = createAsyncThunk('leagues/getAll', async (_, thunkAPI) => {
  try {
    const response = await api.get('/leagues');
    return response.data.data;
  } catch (error) {
    const message = error.response?.data?.error || error.message;
    return thunkAPI.rejectWithValue(message);
  }
});

export const getLeague = createAsyncThunk('leagues/getOne', async (id, thunkAPI) => {
  try {
    const response = await api.get(`/leagues/${id}`);
    return response.data.data;
  } catch (error) {
    const message = error.response?.data?.error || error.message;
    return thunkAPI.rejectWithValue(message);
  }
});

export const createLeague = createAsyncThunk('leagues/create', async (leagueData, thunkAPI) => {
  try {
    const response = await api.post('/leagues', leagueData);
    return response.data.data;
  } catch (error) {
    const message = error.response?.data?.error || error.message;
    return thunkAPI.rejectWithValue(message);
  }
});

export const updateLeague = createAsyncThunk('leagues/update', async ({ id, data }, thunkAPI) => {
  try {
    const response = await api.put(`/leagues/${id}`, data);
    return response.data.data;
  } catch (error) {
    const message = error.response?.data?.error || error.message;
    return thunkAPI.rejectWithValue(message);
  }
});

export const deleteLeague = createAsyncThunk('leagues/delete', async (id, thunkAPI) => {
  try {
    await api.delete(`/leagues/${id}`);
    return id;
  } catch (error) {
    const message = error.response?.data?.error || error.message;
    return thunkAPI.rejectWithValue(message);
  }
});

const leaguesSlice = createSlice({
  name: 'leagues',
  initialState,
  reducers: {
    reset: (state) => initialState,
  },
  extraReducers: (builder) => {
    builder
      .addCase(getLeagues.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(getLeagues.fulfilled, (state, action) => {
        state.isLoading = false;
        state.leagues = action.payload;
      })
      .addCase(getLeagues.rejected, (state, action) => {
        state.isLoading = false;
        state.isError = true;
        state.message = action.payload;
      })
      .addCase(getLeague.fulfilled, (state, action) => {
        state.currentLeague = action.payload;
      })
      .addCase(createLeague.fulfilled, (state, action) => {
        state.leagues.push(action.payload);
      })
      .addCase(updateLeague.fulfilled, (state, action) => {
        const index = state.leagues.findIndex(l => l._id === action.payload._id);
        if (index !== -1) {
          state.leagues[index] = action.payload;
        }
      })
      .addCase(deleteLeague.fulfilled, (state, action) => {
        state.leagues = state.leagues.filter(l => l._id !== action.payload);
      });
  },
});

export const { reset } = leaguesSlice.actions;
export default leaguesSlice.reducer;
