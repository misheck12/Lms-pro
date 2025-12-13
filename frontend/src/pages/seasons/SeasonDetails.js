import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Box,
  Typography,
  Paper,
  Grid,
  Button,
  Chip,
  Divider,
  List,
  ListItem,
  ListItemText,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Alert,
  Tabs,
  Tab,
  Card,
  CardContent,
  Stack,
  Skeleton,
  IconButton,
  Tooltip
} from '@mui/material';
import {
  Edit as EditIcon,
  Delete as DeleteIcon,
  ArrowBack as ArrowBackIcon,
  CalendarToday as CalendarIcon,
  EmojiEvents as TrophyIcon,
  Groups as GroupsIcon,
  FormatListNumbered as StandingsIcon,
  SportsSoccer as FixturesIcon,
  Add as AddIcon
} from '@mui/icons-material';
import PermissionGate from '../../components/PermissionGate';
import { ROLES } from '../../utils/permissions';
import api from '../../services/api';

const TabPanel = (props) => {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`season-tabpanel-${index}`}
      aria-labelledby={`season-tab-${index}`}
      {...other}
    >
      {value === index && (
        <Box sx={{ py: 3 }}>
          {children}
        </Box>
      )}
    </div>
  );
};

const SeasonDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [season, setSeason] = useState(null);
  const [divisions, setDivisions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deleteDialog, setDeleteDialog] = useState(false);
  const [tabValue, setTabValue] = useState(0);

  useEffect(() => {
    fetchSeasonData();
  }, [id]);

  const fetchSeasonData = async () => {
    try {
      setLoading(true);
      const [seasonRes, divisionsRes] = await Promise.all([
        api.get(`/seasons/${id}`),
        api.get(`/seasons/${id}/divisions`)
      ]);
      setSeason(seasonRes.data.data);
      setDivisions(divisionsRes.data.data);
    } catch (err) {
      setError('Failed to fetch season data');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    try {
      await api.delete(`/seasons/${id}`);
      navigate(`/leagues/${season.league}`);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to delete season');
      setDeleteDialog(false);
    }
  };

  const handleTabChange = (event, newValue) => {
    setTabValue(newValue);
  };

  if (loading) {
    return (
      <Box sx={{ p: 3 }}>
        <Skeleton variant="rectangular" height={200} sx={{ mb: 3, borderRadius: 2 }} />
        <Skeleton variant="rectangular" height={400} sx={{ borderRadius: 2 }} />
      </Box>
    );
  }

  if (!season) return <Typography>Season not found</Typography>;

  const isActive = new Date() >= new Date(season.startDate) && new Date() <= new Date(season.endDate);

  return (
    <Box sx={{ p: 3 }}>
      {/* Header */}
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
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <Box>
            <Button 
              startIcon={<ArrowBackIcon />} 
              onClick={() => navigate(`/leagues/${season.league}`)}
              sx={{ color: 'white', mb: 2, opacity: 0.8, '&:hover': { opacity: 1 } }}
            >
              Back to League
            </Button>
            <Typography variant="h3" fontWeight="bold" gutterBottom>
              {season.name}
            </Typography>
            <Stack direction="row" spacing={2} alignItems="center">
              <Chip 
                icon={<CalendarIcon sx={{ color: 'white !important' }} />} 
                label={`${new Date(season.startDate).toLocaleDateString()} - ${new Date(season.endDate).toLocaleDateString()}`} 
                sx={{ 
                  bgcolor: 'rgba(255, 255, 255, 0.2)', 
                  color: 'white',
                  backdropFilter: 'blur(5px)'
                }} 
              />
              <Chip 
                label={season.status || (isActive ? 'Active' : 'Inactive')} 
                color={season.status === 'active' || isActive ? 'success' : 'default'}
                sx={{ 
                  bgcolor: 'rgba(255, 255, 255, 0.9)',
                  color: 'text.primary',
                  fontWeight: 'bold'
                }}
              />
            </Stack>
          </Box>
          <Stack direction="row" spacing={1}>
            <PermissionGate permission="season:update">
              <Tooltip title="Edit Season">
                <IconButton onClick={() => navigate(`/seasons/${id}/edit`)} sx={{ color: 'white', bgcolor: 'rgba(255,255,255,0.1)' }}>
                  <EditIcon />
                </IconButton>
              </Tooltip>
            </PermissionGate>
            <PermissionGate permission="season:delete">
              <Tooltip title="Delete Season">
                <IconButton onClick={() => setDeleteDialog(true)} sx={{ color: '#ffcdd2', bgcolor: 'rgba(255,0,0,0.1)' }}>
                  <DeleteIcon />
                </IconButton>
              </Tooltip>
            </PermissionGate>
          </Stack>
        </Box>
      </Paper>

      {error && <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>}

      {/* Tabs */}
      <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
        <Tabs value={tabValue} onChange={handleTabChange} aria-label="season tabs">
          <Tab icon={<GroupsIcon />} iconPosition="start" label="Divisions" />
          <Tab icon={<StandingsIcon />} iconPosition="start" label="Standings" />
          <Tab icon={<FixturesIcon />} iconPosition="start" label="Fixtures" />
        </Tabs>
      </Box>

      {/* Divisions Tab */}
      <TabPanel value={tabValue} index={0}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3 }}>
          <Typography variant="h6">Divisions</Typography>
          <PermissionGate permission="division:create">
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={() => navigate(`/seasons/${id}/divisions/create`)}
            >
              Add Division
            </Button>
          </PermissionGate>
        </Box>

        {divisions.length > 0 ? (
          <Grid container spacing={2}>
            {divisions.map((division) => (
              <Grid item xs={12} md={6} lg={4} key={division._id}>
                <Card variant="outlined" sx={{ height: '100%' }}>
                  <CardContent>
                    <Typography variant="h6" gutterBottom>
                      {division.name}
                    </Typography>
                    <Typography variant="body2" color="text.secondary" paragraph>
                      {division.description || 'No description'}
                    </Typography>
                    <Box sx={{ mt: 2 }}>
                      <Button 
                        size="small" 
                        variant="outlined" 
                        onClick={() => navigate(`/standings/${division._id}`)}
                      >
                        View Standings
                      </Button>
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        ) : (
          <Paper sx={{ p: 4, textAlign: 'center' }}>
            <Typography color="text.secondary">No divisions found for this season.</Typography>
            <PermissionGate permission="division:create">
              <Button
                variant="outlined"
                startIcon={<AddIcon />}
                sx={{ mt: 2 }}
                onClick={() => navigate(`/seasons/${id}/divisions/create`)}
              >
                Create First Division
              </Button>
            </PermissionGate>
          </Paper>
        )}
      </TabPanel>

      {/* Standings Tab */}
      <TabPanel value={tabValue} index={1}>
        <Typography variant="body1" color="text.secondary">
          Select a division to view standings.
        </Typography>
        {/* Could embed StandingsTable here if a division is selected */}
      </TabPanel>

      {/* Fixtures Tab */}
      <TabPanel value={tabValue} index={2}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3 }}>
          <Typography variant="h6">Fixtures</Typography>
          <Button
            variant="contained"
            onClick={() => navigate(`/fixtures?season=${id}`)}
          >
            View All Fixtures
          </Button>
        </Box>
        <Typography variant="body1" color="text.secondary">
          Fixture management is available in the Fixtures section.
        </Typography>
      </TabPanel>

      {/* Delete Dialog */}
      <Dialog open={deleteDialog} onClose={() => setDeleteDialog(false)}>
        <DialogTitle>Delete Season</DialogTitle>
        <DialogContent>
          <Typography>
            Are you sure you want to delete <strong>{season.name}</strong>? This action cannot be undone.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialog(false)}>Cancel</Button>
          <Button onClick={handleDelete} color="error" variant="contained">
            Delete Season
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default SeasonDetails;
