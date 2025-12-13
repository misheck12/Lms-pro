import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api';

const initialState = {
  fixtures: [],
  currentFixture: null,
  isLoading: false,
  isError: false,
  message: '',
};

export const getFixtures = createAsyncThunk('fixtures/getAll', async (params, thunkAPI) => {
  try {
    const response = await api.get('/fixtures', { params });
    return response.data.data;
  } catch (error) {
    const message = error.response?.data?.error || error.message;
    return thunkAPI.rejectWithValue(message);
  }
});

export const getFixture = createAsyncThunk('fixtures/getOne', async (id, thunkAPI) => {
  try {
    const response = await api.get(`/fixtures/${id}`);
    return response.data.data;
  } catch (error) {
    const message = error.response?.data?.error || error.message;
    return thunkAPI.rejectWithValue(message);
  }
});

export const createFixture = createAsyncThunk('fixtures/create', async (fixtureData, thunkAPI) => {
  try {
    const response = await api.post('/fixtures', fixtureData);
    return response.data.data;
  } catch (error) {
    const message = error.response?.data?.error || error.message;
    return thunkAPI.rejectWithValue(message);
  }
});

export const enterResult = createAsyncThunk('fixtures/enterResult', async ({ id, result }, thunkAPI) => {
  try {
    const response = await api.post(`/fixtures/${id}/result`, result);
    return response.data.data;
  } catch (error) {
    const message = error.response?.data?.error || error.message;
    return thunkAPI.rejectWithValue(message);
  }
});

export const updateStatistics = createAsyncThunk('fixtures/updateStatistics', async ({ id, statistics }, thunkAPI) => {
  try {
    const response = await api.put(`/fixtures/${id}/statistics`, statistics);
    return response.data.data;
  } catch (error) {
    const message = error.response?.data?.error || error.message;
    return thunkAPI.rejectWithValue(message);
  }
});

export const addMatchEvent = createAsyncThunk('fixtures/addEvent', async ({ id, event }, thunkAPI) => {
  try {
    const response = await api.post(`/fixtures/${id}/events`, event);
    return response.data.data;
  } catch (error) {
    const message = error.response?.data?.error || error.message;
    return thunkAPI.rejectWithValue(message);
  }
});

export const deleteMatchEvent = createAsyncThunk('fixtures/deleteEvent', async ({ id, eventId }, thunkAPI) => {
  try {
    await api.delete(`/fixtures/${id}/events/${eventId}`);
    return { fixtureId: id, eventId };
  } catch (error) {
    const message = error.response?.data?.error || error.message;
    return thunkAPI.rejectWithValue(message);
  }
});

export const verifyResult = createAsyncThunk('fixtures/verify', async (id, thunkAPI) => {
  try {
    const response = await api.put(`/fixtures/${id}/verify`);
    return response.data.data;
  } catch (error) {
    const message = error.response?.data?.error || error.message;
    return thunkAPI.rejectWithValue(message);
  }
});

export const getMatchTimeline = createAsyncThunk('fixtures/timeline', async (id, thunkAPI) => {
  try {
    const response = await api.get(`/fixtures/${id}/timeline`);
    return response.data.data;
  } catch (error) {
    const message = error.response?.data?.error || error.message;
    return thunkAPI.rejectWithValue(message);
  }
});

const fixturesSlice = createSlice({
  name: 'fixtures',
  initialState,
  reducers: {
    reset: (state) => initialState,
  },
  extraReducers: (builder) => {
    builder
      .addCase(getFixtures.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(getFixtures.fulfilled, (state, action) => {
        state.isLoading = false;
        state.fixtures = action.payload;
      })
      .addCase(getFixtures.rejected, (state, action) => {
        state.isLoading = false;
        state.isError = true;
        state.message = action.payload;
      })
      .addCase(getFixture.fulfilled, (state, action) => {
        state.currentFixture = action.payload;
      })
      .addCase(createFixture.fulfilled, (state, action) => {
        state.fixtures.push(action.payload);
      })
      .addCase(enterResult.fulfilled, (state, action) => {
        const index = state.fixtures.findIndex(f => f._id === action.payload._id);
        if (index !== -1) {
          state.fixtures[index] = action.payload;
        }
        if (state.currentFixture?._id === action.payload._id) {
          state.currentFixture = action.payload;
        }
      })
      .addCase(updateStatistics.fulfilled, (state, action) => {
        if (state.currentFixture?._id === action.payload._id) {
          state.currentFixture = action.payload;
        }
      })
      .addCase(addMatchEvent.fulfilled, (state, action) => {
        if (state.currentFixture?._id === action.payload._id) {
          state.currentFixture = action.payload;
        }
      })
      .addCase(verifyResult.fulfilled, (state, action) => {
        const index = state.fixtures.findIndex(f => f._id === action.payload._id);
        if (index !== -1) {
          state.fixtures[index] = action.payload;
        }
        if (state.currentFixture?._id === action.payload._id) {
          state.currentFixture = action.payload;
        }
      });
  },
});

export const { reset } = fixturesSlice.actions;
export default fixturesSlice.reducer;
