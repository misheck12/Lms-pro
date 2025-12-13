import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, useLocation } from 'react-router-dom';
import {
  Box,
  Typography,
  Paper,
  TextField,
  Button,
  Grid,
  Alert,
  MenuItem,
  Stack
} from '@mui/material';
import {
  Save as SaveIcon,
  Cancel as CancelIcon,
  ArrowBack as ArrowBackIcon
} from '@mui/icons-material';
import api from '../../services/api';

const SeasonForm = () => {
  const navigate = useNavigate();
  const { id, leagueId } = useParams(); // id for edit, leagueId for create
  const location = useLocation();
  const isEdit = Boolean(id);

  // If creating, we might have leagueId in params. If editing, we fetch it.
  const [formData, setFormData] = useState({
    name: '',
    startDate: '',
    endDate: '',
    status: 'active',
    league: leagueId || ''
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isEdit) {
      fetchSeason();
    }
  }, [id]);

  const fetchSeason = async () => {
    try {
      const response = await api.get(`/seasons/${id}`);
      const season = response.data.data;
      // Format dates for input field (YYYY-MM-DD)
      setFormData({
        ...season,
        startDate: season.startDate.split('T')[0],
        endDate: season.endDate.split('T')[0]
      });
    } catch (err) {
      setError('Failed to fetch season details');
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      if (isEdit) {
        await api.put(`/seasons/${id}`, formData);
        navigate(`/seasons/${id}`);
      } else {
        // Ensure league ID is present
        if (!formData.league) {
            throw new Error("League ID is missing");
        }
        const response = await api.post('/seasons', formData);
        navigate(`/seasons/${response.data.data._id}`);
      }
    } catch (err) {
      setError(err.response?.data?.error || err.message || 'Failed to save season');
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    if (isEdit) {
      navigate(`/seasons/${id}`);
    } else {
      navigate(`/leagues/${formData.league}`);
    }
  };

  return (
    <Box sx={{ p: 3, maxWidth: 800, mx: 'auto' }}>
      <Paper 
        elevation={0} 
        sx={{ 
          p: 3, 
          mb: 3, 
          background: 'linear-gradient(45deg, #2e7d32 30%, #4caf50 90%)',
          color: 'white',
          borderRadius: 2
        }}
      >
        <Button 
          startIcon={<ArrowBackIcon />} 
          onClick={handleCancel}
          sx={{ color: 'white', mb: 1, opacity: 0.8, '&:hover': { opacity: 1 } }}
        >
          Back
        </Button>
        <Typography variant="h4" fontWeight="bold">
          {isEdit ? 'Edit Season' : 'Create New Season'}
        </Typography>
        <Typography variant="body1" sx={{ opacity: 0.9 }}>
          {isEdit ? 'Update season duration and status' : 'Set up a new competitive season'}
        </Typography>
      </Paper>

      {error && <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>}

      <Paper sx={{ p: 3 }}>
        <form onSubmit={handleSubmit}>
          <Grid container spacing={3}>
            <Grid item xs={12}>
              <TextField
                fullWidth
                required
                label="Season Name"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="e.g. 2023/2024 Season"
                helperText="A descriptive name for the season"
              />
            </Grid>

            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                required
                type="date"
                label="Start Date"
                name="startDate"
                value={formData.startDate}
                onChange={handleChange}
                InputLabelProps={{ shrink: true }}
              />
            </Grid>

            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                required
                type="date"
                label="End Date"
                name="endDate"
                value={formData.endDate}
                onChange={handleChange}
                InputLabelProps={{ shrink: true }}
              />
            </Grid>

            <Grid item xs={12}>
              <TextField
                select
                fullWidth
                label="Status"
                name="status"
                value={formData.status}
                onChange={handleChange}
              >
                <MenuItem value="pending">Pending</MenuItem>
                <MenuItem value="active">Active</MenuItem>
                <MenuItem value="completed">Completed</MenuItem>
                <MenuItem value="cancelled">Cancelled</MenuItem>
              </TextField>
            </Grid>

            <Grid item xs={12}>
              <Box sx={{ display: 'flex', gap: 2, justifyContent: 'flex-end', mt: 2 }}>
                <Button
                  variant="outlined"
                  startIcon={<CancelIcon />}
                  onClick={handleCancel}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  variant="contained"
                  startIcon={<SaveIcon />}
                  disabled={loading}
                  color="success"
                >
                  {loading ? 'Saving...' : 'Save Season'}
                </Button>
              </Box>
            </Grid>
          </Grid>
        </form>
      </Paper>
    </Box>
  );
};

export default SeasonForm;
