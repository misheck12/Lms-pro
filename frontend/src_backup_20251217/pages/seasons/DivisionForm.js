import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Box,
  Typography,
  Paper,
  TextField,
  Button,
  Grid,
  Alert
} from '@mui/material';
import {
  Save as SaveIcon,
  Cancel as CancelIcon,
  ArrowBack as ArrowBackIcon
} from '@mui/icons-material';
import api from '../../services/api';

const DivisionForm = () => {
  const navigate = useNavigate();
  const { seasonId, divisionId } = useParams();
  const isEdit = Boolean(divisionId);

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    season: seasonId || ''
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isEdit) {
      fetchDivision();
    }
  }, [divisionId]);

  const fetchDivision = async () => {
    try {
      const response = await api.get(`/divisions/${divisionId}`);
      setFormData(response.data.data);
    } catch (err) {
      setError('Failed to fetch division details');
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
        await api.put(`/divisions/${divisionId}`, formData);
        navigate(`/seasons/${formData.season}`);
      } else {
        await api.post('/divisions', formData);
        navigate(`/seasons/${seasonId}`);
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to save division');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box sx={{ p: 3, maxWidth: 600, mx: 'auto' }}>
      <Paper 
        elevation={0} 
        sx={{ 
          p: 3, 
          mb: 3, 
          background: 'linear-gradient(45deg, #1976d2 30%, #2196f3 90%)',
          color: 'white',
          borderRadius: 2
        }}
      >
        <Button 
          startIcon={<ArrowBackIcon />} 
          onClick={() => navigate(`/seasons/${seasonId || formData.season}`)}
          sx={{ color: 'white', mb: 1, opacity: 0.8, '&:hover': { opacity: 1 } }}
        >
          Back to Season
        </Button>
        <Typography variant="h4" fontWeight="bold">
          {isEdit ? 'Edit Division' : 'Create Division'}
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
                label="Division Name"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="e.g. Premier Division"
              />
            </Grid>

            <Grid item xs={12}>
              <TextField
                fullWidth
                multiline
                rows={3}
                label="Description"
                name="description"
                value={formData.description}
                onChange={handleChange}
              />
            </Grid>

            <Grid item xs={12}>
              <Box sx={{ display: 'flex', gap: 2, justifyContent: 'flex-end', mt: 2 }}>
                <Button
                  variant="outlined"
                  startIcon={<CancelIcon />}
                  onClick={() => navigate(`/seasons/${seasonId || formData.season}`)}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  variant="contained"
                  startIcon={<SaveIcon />}
                  disabled={loading}
                >
                  {loading ? 'Saving...' : 'Save Division'}
                </Button>
              </Box>
            </Grid>
          </Grid>
        </form>
      </Paper>
    </Box>
  );
};

export default DivisionForm;
