import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { teamsAPI } from '../../services/api';

const initialState = {
  teams: [],
  currentTeam: null,
  isLoading: false,
  isError: false,
  message: '',
};

export const getTeams = createAsyncThunk('teams/getAll', async (_, thunkAPI) => {
  try {
    const response = await teamsAPI.getAll();
    return response.data.data;
  } catch (error) {
    const message = error.response?.data?.error || error.message;
    return thunkAPI.rejectWithValue(message);
  }
});

export const createTeam = createAsyncThunk('teams/create', async (teamData, thunkAPI) => {
  try {
    const response = await teamsAPI.create(teamData);
    return response.data.data;
  } catch (error) {
    const message = error.response?.data?.error || error.message;
    return thunkAPI.rejectWithValue(message);
  }
});

const teamsSlice = createSlice({
  name: 'teams',
  initialState,
  reducers: {
    reset: (state) => initialState,
  },
  extraReducers: (builder) => {
    builder
      .addCase(getTeams.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(getTeams.fulfilled, (state, action) => {
        state.isLoading = false;
        state.teams = action.payload;
      })
      .addCase(getTeams.rejected, (state, action) => {
        state.isLoading = false;
        state.isError = true;
        state.message = action.payload;
      });
  },
});

export const { reset } = teamsSlice.actions;
export default teamsSlice.reducer;
