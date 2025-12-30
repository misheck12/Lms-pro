import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Paper,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Card,
  CardContent
} from '@mui/material';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts';
import api from '../services/api';

const PositionTrendChart = ({ divisionId, seasonId }) => {
  const [teams, setTeams] = useState([]);
  const [selectedTeams, setSelectedTeams] = useState([]);
  const [trendData, setTrendData] = useState([]);
  const [loading, setLoading] = useState(false);

  const colors = [
    '#2196f3', '#f44336', '#4caf50', '#ff9800', '#9c27b0',
    '#00bcd4', '#ffeb3b', '#795548', '#607d8b', '#e91e63'
  ];

  useEffect(() => {
    fetchTeams();
  }, [divisionId]);

  useEffect(() => {
    if (selectedTeams.length > 0) {
      fetchTrendData();
    }
  }, [selectedTeams]);

  const fetchTeams = async () => {
    try {
      const response = await api.get(`/standings/divisions/${divisionId}/standings`);
      setTeams(response.data.data);
      // Auto-select top 5 teams
      if (response.data.data.length > 0) {
        setSelectedTeams(response.data.data.slice(0, 5).map(s => s.team._id));
      }
    } catch (err) {
      console.error('Failed to fetch teams');
    }
  };

  const fetchTrendData = async () => {
    try {
      setLoading(true);
      const promises = selectedTeams.map(teamId =>
        api.get(`/standings/teams/${teamId}/position-trend`, {
          params: { divisionId, seasonId }
        })
      );

      const responses = await Promise.all(promises);
      
      // Combine data from all teams
      const allMatchweeks = new Set();
      responses.forEach(res => {
        res.data.data.forEach(point => allMatchweeks.add(point.matchweek));
      });

      const sortedMatchweeks = Array.from(allMatchweeks).sort((a, b) => a - b);
      
      const chartData = sortedMatchweeks.map(matchweek => {
        const dataPoint = { matchweek };
        
        selectedTeams.forEach((teamId, index) => {
          const teamData = responses[index].data.data;
          const point = teamData.find(p => p.matchweek === matchweek);
          const team = teams.find(t => t.team._id === teamId);
          
          if (team) {
            dataPoint[team.team.name] = point ? point.position : null;
          }
        });
        
        return dataPoint;
      });

      setTrendData(chartData);
    } catch (err) {
      console.error('Failed to fetch trend data');
    } finally {
      setLoading(false);
    }
  };

  const handleTeamSelection = (event) => {
    const value = event.target.value;
    setSelectedTeams(typeof value === 'string' ? value.split(',') : value);
  };

  return (
    <Card>
      <CardContent>
        <Typography variant="h6" gutterBottom>
          Position Trend Over Time
        </Typography>

        <FormControl fullWidth sx={{ mb: 3 }}>
          <InputLabel>Select Teams (max 5)</InputLabel>
          <Select
            multiple
            value={selectedTeams}
            onChange={handleTeamSelection}
            label="Select Teams (max 5)"
            renderValue={(selected) => {
              return selected
                .map(id => teams.find(t => t.team._id === id)?.team.name)
                .filter(Boolean)
                .join(', ');
            }}
          >
            {teams.map((standing) => (
              <MenuItem 
                key={standing.team._id} 
                value={standing.team._id}
                disabled={selectedTeams.length >= 5 && !selectedTeams.includes(standing.team._id)}
              >
                {standing.team.name}
              </MenuItem>
            ))}
          </Select>
        </FormControl>

        {trendData.length > 0 && (
          <ResponsiveContainer width="100%" height={400}>
            <LineChart data={trendData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis 
                dataKey="matchweek" 
                label={{ value: 'Matchweek', position: 'insideBottom', offset: -5 }}
              />
              <YAxis 
                reversed 
                domain={[1, teams.length]}
                label={{ value: 'Position', angle: -90, position: 'insideLeft' }}
              />
              <Tooltip />
              <Legend />
              {selectedTeams.map((teamId, index) => {
                const team = teams.find(t => t.team._id === teamId);
                return team ? (
                  <Line
                    key={teamId}
                    type="monotone"
                    dataKey={team.team.name}
                    stroke={colors[index % colors.length]}
                    strokeWidth={2}
                    dot={{ r: 4 }}
                    activeDot={{ r: 6 }}
                  />
                ) : null;
              })}
            </LineChart>
          </ResponsiveContainer>
        )}

        {loading && (
          <Box sx={{ textAlign: 'center', py: 4 }}>
            <Typography color="text.secondary">Loading trend data...</Typography>
          </Box>
        )}

        {!loading && trendData.length === 0 && selectedTeams.length > 0 && (
          <Box sx={{ textAlign: 'center', py: 4 }}>
            <Typography color="text.secondary">
              No historical data available. Snapshots need to be created after each matchweek.
            </Typography>
          </Box>
        )}
      </CardContent>
    </Card>
  );
};

export default PositionTrendChart;
