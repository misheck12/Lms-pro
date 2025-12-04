import { configureStore } from '@reduxjs/toolkit';
import authReducer from './slices/authSlice';
import leaguesReducer from './slices/leaguesSlice';
import teamsReducer from './slices/teamsSlice';
import eventsReducer from './slices/eventsSlice';

const store = configureStore({
  reducer: {
    auth: authReducer,
    leagues: leaguesReducer,
    teams: teamsReducer,
    events: eventsReducer,
  },
});

export default store;
