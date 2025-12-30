import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { eventsAPI } from '../../services/api';

const initialState = {
  events: [],
  currentEvent: null,
  isLoading: false,
  isError: false,
  message: '',
};

export const getEvents = createAsyncThunk('events/getAll', async (_, thunkAPI) => {
  try {
    const response = await eventsAPI.getAll();
    return response.data.data;
  } catch (error) {
    const message = error.response?.data?.error || error.message;
    return thunkAPI.rejectWithValue(message);
  }
});

export const createEvent = createAsyncThunk('events/create', async (eventData, thunkAPI) => {
  try {
    const response = await eventsAPI.create(eventData);
    return response.data.data;
  } catch (error) {
    const message = error.response?.data?.error || error.message;
    return thunkAPI.rejectWithValue(message);
  }
});

const eventsSlice = createSlice({
  name: 'events',
  initialState,
  reducers: {
    reset: (state) => initialState,
  },
  extraReducers: (builder) => {
    builder
      .addCase(getEvents.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(getEvents.fulfilled, (state, action) => {
        state.isLoading = false;
        state.events = action.payload;
      })
      .addCase(getEvents.rejected, (state, action) => {
        state.isLoading = false;
        state.isError = true;
        state.message = action.payload;
      });
  },
});

export const { reset } = eventsSlice.actions;
export default eventsSlice.reducer;
