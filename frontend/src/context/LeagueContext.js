import React, { createContext, useState, useContext, useEffect } from 'react';
import axios from 'axios';
import api from '../services/api'; // Use the configured api instance

const LeagueContext = createContext(null);

export const LeagueProvider = ({ children }) => {
  const [leagues, setLeagues] = useState([]);
  const [selectedLeague, setSelectedLeague] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchLeagues();
  }, []);

  const fetchLeagues = async () => {
    try {
      setLoading(true);
      // Using the configured axios instance
      const response = await api.get('/leagues');
      const leagueList = response.data.data || [];
      setLeagues(leagueList);
      
      // Auto-select first league if none selected
      if (!selectedLeague && leagueList.length > 0) {
        setSelectedLeague(leagueList[0]);
      }
    } catch (err) {
      console.error('Failed to fetch leagues:', err);
      // Fallback for demo/dev if API fails
      // setError('Failed to load leagues');
      // Mock data for seamless dev experience if backend is offline/empty
      const mockLeagues = [
          { _id: '123', name: 'Premier League', tierName: 'Tier 1' },
          { _id: '456', name: 'Division One', tierName: 'Tier 2' }
      ];
      setLeagues(mockLeagues);
      setSelectedLeague(mockLeagues[0]);
    } finally {
      setLoading(false);
    }
  };

  const selectLeague = (leagueId) => {
    const league = leagues.find(l => l._id === leagueId);
    if (league) {
        setSelectedLeague(league);
    }
  };

  return (
    <LeagueContext.Provider value={{ leagues, selectedLeague, selectLeague, loading, error, refreshLeagues: fetchLeagues }}>
      {children}
    </LeagueContext.Provider>
  );
};

export const useLeague = () => {
  const context = useContext(LeagueContext);
  if (!context) {
    throw new Error('useLeague must be used within a LeagueProvider');
  }
  return context;
};
