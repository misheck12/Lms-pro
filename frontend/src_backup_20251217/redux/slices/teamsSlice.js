import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api';

const initialState = {
  teams: [],
  currentTeam: null,
  teamStats: null,
  isLoading: false,
  isError: false,
  message: '',
};

export const getTeams = createAsyncThunk('teams/getAll', async (filters, thunkAPI) => {
  try {
    const params = new URLSearchParams(filters).toString();
    const response = await api.get(`/teams?${params}`);
    return response.data.data;
  } catch (error) {
    const message = error.response?.data?.error || error.message;
    return thunkAPI.rejectWithValue(message);
  }
});

export const getTeam = createAsyncThunk('teams/getOne', async (id, thunkAPI) => {
  try {
    const response = await api.get(`/teams/${id}`);
    return response.data.data;
  } catch (error) {
    const message = error.response?.data?.error || error.message;
    return thunkAPI.rejectWithValue(message);
  }
});

export const createTeam = createAsyncThunk('teams/create', async (teamData, thunkAPI) => {
  try {
    const response = await api.post('/teams', teamData);
    return response.data.data;
  } catch (error) {
    const message = error.response?.data?.error || error.message;
    return thunkAPI.rejectWithValue(message);
  }
});

export const updateTeam = createAsyncThunk('teams/update', async ({ id, data }, thunkAPI) => {
  try {
    const response = await api.put(`/teams/${id}`, data);
    return response.data.data;
  } catch (error) {
    const message = error.response?.data?.error || error.message;
    return thunkAPI.rejectWithValue(message);
  }
});

export const deleteTeam = createAsyncThunk('teams/delete', async (id, thunkAPI) => {
  try {
    await api.delete(`/teams/${id}`);
    return id;
  } catch (error) {
    const message = error.response?.data?.error || error.message;
    return thunkAPI.rejectWithValue(message);
  }
});

export const addPlayer = createAsyncThunk('teams/addPlayer', async ({ teamId, playerData }, thunkAPI) => {
  try {
    const response = await api.post(`/teams/${teamId}/players`, playerData);
    return response.data.data;
  } catch (error) {
    const message = error.response?.data?.error || error.message;
    return thunkAPI.rejectWithValue(message);
  }
});

export const updatePlayer = createAsyncThunk('teams/updatePlayer', async ({ teamId, playerId, data }, thunkAPI) => {
  try {
    const response = await api.put(`/teams/${teamId}/players/${playerId}`, data);
    return response.data.data;
  } catch (error) {
    const message = error.response?.data?.error || error.message;
    return thunkAPI.rejectWithValue(message);
  }
});

export const removePlayer = createAsyncThunk('teams/removePlayer', async ({ teamId, playerId }, thunkAPI) => {
  try {
    const response = await api.delete(`/teams/${teamId}/players/${playerId}`);
    return response.data.data;
  } catch (error) {
    const message = error.response?.data?.error || error.message;
    return thunkAPI.rejectWithValue(message);
  }
});

export const getTeamStats = createAsyncThunk('teams/getStats', async (id, thunkAPI) => {
  try {
    const response = await api.get(`/teams/${id}/stats`);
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
    clearCurrentTeam: (state) => {
      state.currentTeam = null;
      state.teamStats = null;
    }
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
      })
      .addCase(getTeam.fulfilled, (state, action) => {
        state.currentTeam = action.payload;
      })
      .addCase(createTeam.fulfilled, (state, action) => {
        state.teams.push(action.payload);
      })
      .addCase(updateTeam.fulfilled, (state, action) => {
        const index = state.teams.findIndex(t => t._id === action.payload._id);
        if (index !== -1) {
          state.teams[index] = action.payload;
        }
        if (state.currentTeam?._id === action.payload._id) {
          state.currentTeam = action.payload;
        }
      })
      .addCase(deleteTeam.fulfilled, (state, action) => {
        state.teams = state.teams.filter(t => t._id !== action.payload);
      })
      .addCase(addPlayer.fulfilled, (state, action) => {
        state.currentTeam = action.payload;
      })
      .addCase(updatePlayer.fulfilled, (state, action) => {
        state.currentTeam = action.payload;
      })
      .addCase(removePlayer.fulfilled, (state, action) => {
        state.currentTeam = action.payload;
      })
      .addCase(getTeamStats.fulfilled, (state, action) => {
        state.teamStats = action.payload;
      });
  },
});

export const { reset, clearCurrentTeam } = teamsSlice.actions;
export default teamsSlice.reducer;
