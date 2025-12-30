import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Box,
  Typography,
  Paper,
  Stepper,
  Step,
  StepLabel,
  Button,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  TextField,
  Alert,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Checkbox,
  FormControlLabel,
  Grid
} from '@mui/material';
import { ArrowBack, Preview, Check } from '@mui/icons-material';
import api from '../../services/api';

const steps = ['Select Format', 'Configure Dates', 'Preview', 'Generate'];

const FixtureGenerator = () => {
  const { divisionId } = useParams();
  const navigate = useNavigate();
  const [activeStep, setActiveStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [config, setConfig] = useState({
    format: 'double-round-robin',
    startDate: '',
    endDate: '',
    optimize: true
  });

  const [preview, setPreview] = useState(null);
  const [division, setDivision] = useState(null);

  useEffect(() => {
    fetchDivision();
  }, [divisionId]);

  const fetchDivision = async () => {
    try {
      const response = await api.get(`/divisions/${divisionId}`);
      setDivision(response.data.data);
    } catch (err) {
      setError('Failed to fetch division');
    }
  };

  const handleNext = async () => {
    if (activeStep === 2) {
      // Preview step
      await handlePreview();
    } else if (activeStep === 3) {
      // Generate step
      await handleGenerate();
    } else {
      setActiveStep((prev) => prev + 1);
    }
  };

  const handleBack = () => {
    setActiveStep((prev) => prev - 1);
  };

  const handlePreview = async () => {
    try {
      setLoading(true);
      setError('');
      const response = await api.post(`/divisions/${divisionId}/preview-fixtures`, config);
      setPreview(response.data.data);
      setActiveStep(3);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to preview fixtures');
    } finally {
      setLoading(false);
    }
  };

  const handleGenerate = async () => {
    try {
      setLoading(true);
      setError('');
      const response = await api.post(`/divisions/${divisionId}/generate-fixtures`, config);
      setSuccess(`Successfully generated ${response.data.data.count} fixtures!`);
      setTimeout(() => {
        navigate(`/divisions/${divisionId}/fixtures`);
      }, 2000);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to generate fixtures');
    } finally {
      setLoading(false);
    }
  };

  const renderStepContent = () => {
    switch (activeStep) {
      case 0:
        return (
          <Box>
            <Typography variant="h6" gutterBottom>
              Select Fixture Format
            </Typography>
            <FormControl fullWidth sx={{ mt: 2 }}>
              <InputLabel>Format</InputLabel>
              <Select
                value={config.format}
                onChange={(e) => setConfig({ ...config, format: e.target.value })}
                label="Format"
              >
                <MenuItem value="double-round-robin">
                  Double Round Robin (Home & Away)
                </MenuItem>
                <MenuItem value="single-round-robin">
                  Single Round Robin
                </MenuItem>
                <MenuItem value="knockout">
                  Knockout Tournament
                </MenuItem>
              </Select>
            </FormControl>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
              {config.format === 'double-round-robin' && 
                'Each team plays every other team twice (home and away)'}
              {config.format === 'single-round-robin' && 
                'Each team plays every other team once'}
              {config.format === 'knockout' && 
                'Single elimination tournament format'}
            </Typography>
          </Box>
        );

      case 1:
        return (
          <Box>
            <Typography variant="h6" gutterBottom>
              Configure Schedule
            </Typography>
            <Grid container spacing={2} sx={{ mt: 1 }}>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  required
                  type="date"
                  label="Start Date"
                  value={config.startDate}
                  onChange={(e) => setConfig({ ...config, startDate: e.target.value })}
                  InputLabelProps={{ shrink: true }}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  type="date"
                  label="End Date (Optional)"
                  value={config.endDate}
                  onChange={(e) => setConfig({ ...config, endDate: e.target.value })}
                  InputLabelProps={{ shrink: true }}
                  helperText="Leave empty for automatic scheduling"
                />
              </Grid>
              <Grid item xs={12}>
                <FormControlLabel
                  control={
                    <Checkbox
                      checked={config.optimize}
                      onChange={(e) => setConfig({ ...config, optimize: e.target.checked })}
                    />
                  }
                  label="Optimize schedule (minimize conflicts and travel)"
                />
              </Grid>
            </Grid>
          </Box>
        );

      case 2:
        return (
          <Box sx={{ textAlign: 'center', py: 4 }}>
            <Preview sx={{ fontSize: 80, color: 'primary.main', mb: 2 }} />
            <Typography variant="h6" gutterBottom>
              Ready to Preview
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Click Next to preview the generated fixtures
            </Typography>
          </Box>
        );

      case 3:
        return (
          <Box>
            {preview && (
              <>
                <Typography variant="h6" gutterBottom>
                  Preview Summary
                </Typography>
                <Grid container spacing={2} sx={{ mb: 3 }}>
                  <Grid item xs={6} md={3}>
                    <Paper sx={{ p: 2, textAlign: 'center' }}>
                      <Typography variant="h4">{preview.count}</Typography>
                      <Typography variant="body2" color="text.secondary">
                        Total Fixtures
                      </Typography>
                    </Paper>
                  </Grid>
                  <Grid item xs={6} md={3}>
                    <Paper sx={{ p: 2, textAlign: 'center' }}>
                      <Typography variant="h4">{preview.summary.totalRounds}</Typography>
                      <Typography variant="body2" color="text.secondary">
                        Rounds
                      </Typography>
                    </Paper>
                  </Grid>
                  <Grid item xs={6} md={3}>
                    <Paper sx={{ p: 2, textAlign: 'center' }}>
                      <Typography variant="h4">{preview.conflicts}</Typography>
                      <Typography variant="body2" color="text.secondary">
                        Conflicts
                      </Typography>
                    </Paper>
                  </Grid>
                  <Grid item xs={6} md={3}>
                    <Paper sx={{ p: 2, textAlign: 'center' }}>
                      <Typography variant="body1">
                        {new Date(preview.summary.startDate).toLocaleDateString()}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Start Date
                      </Typography>
                    </Paper>
                  </Grid>
                </Grid>

                {preview.conflicts > 0 && (
                  <Alert severity="warning" sx={{ mb: 2 }}>
                    {preview.conflicts} scheduling conflicts detected. Review before generating.
                  </Alert>
                )}

                <Typography variant="h6" gutterBottom>
                  First 10 Fixtures
                </Typography>
                <TableContainer component={Paper}>
                  <Table size="small">
                    <TableHead>
                      <TableRow>
                        <TableCell>Round</TableCell>
                        <TableCell>Home Team</TableCell>
                        <TableCell>Away Team</TableCell>
                        <TableCell>Date</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {preview.preview.map((fixture, idx) => (
                        <TableRow key={idx}>
                          <TableCell>{fixture.round}</TableCell>
                          <TableCell>{fixture.homeTeam}</TableCell>
                          <TableCell>{fixture.awayTeam}</TableCell>
                          <TableCell>
                            {new Date(fixture.scheduledDate).toLocaleDateString()}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              </>
            )}
          </Box>
        );

      default:
        return null;
    }
  };

  return (
    <Box>
      <Button
        startIcon={<ArrowBack />}
        onClick={() => navigate(-1)}
        sx={{ mb: 2 }}
      >
        Back
      </Button>

      <Typography variant="h4" gutterBottom>
        Generate Fixtures
      </Typography>
      {division && (
        <Typography variant="body1" color="text.secondary" gutterBottom>
          {division.name} - {division.teams?.length} teams
        </Typography>
      )}

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
      {success && <Alert severity="success" sx={{ mb: 2 }}>{success}</Alert>}

      <Paper sx={{ p: 3, mt: 3 }}>
        <Stepper activeStep={activeStep} sx={{ mb: 4 }}>
          {steps.map((label) => (
            <Step key={label}>
              <StepLabel>{label}</StepLabel>
            </Step>
          ))}
        </Stepper>

        {renderStepContent()}

        <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 4 }}>
          <Button
            disabled={activeStep === 0 || loading}
            onClick={handleBack}
          >
            Back
          </Button>
          <Button
            variant="contained"
            onClick={handleNext}
            disabled={loading || (activeStep === 1 && !config.startDate)}
            startIcon={activeStep === 3 ? <Check /> : null}
          >
            {loading ? 'Processing...' : activeStep === 3 ? 'Generate' : 'Next'}
          </Button>
        </Box>
      </Paper>
    </Box>
  );
};

export default FixtureGenerator;
