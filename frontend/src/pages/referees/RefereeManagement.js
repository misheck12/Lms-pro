import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Grid,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Button,
  Chip,
  Avatar,
  TextField,
  InputAdornment,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Rating,
  IconButton,
  Tooltip,
  Alert
} from '@mui/material';
import {
  Search as SearchIcon,
  Visibility as ViewIcon,
  Add as AddIcon,
  FilterList as FilterIcon,
  CheckCircle as ActiveIcon,
  Cancel as InactiveIcon
} from '@mui/icons-material';
import PermissionGate from '../../components/PermissionGate';
import api from '../../services/api';

const RefereeManagement = () => {
  const navigate = useNavigate();
  const [referees, setReferees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterLevel, setFilterLevel] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [sortBy, setSortBy] = useState('rating');

  useEffect(() => {
    fetchReferees();
  }, [filterLevel, filterStatus, sortBy]);

  const fetchReferees = async () => {
    try {
      setLoading(true);
      const params = {};
      if (filterLevel !== 'all') params.licenseLevel = filterLevel;
      if (filterStatus !== 'all') params.isActive = filterStatus === 'active';
      if (sortBy) params.sortBy = sortBy;

      const response = await api.get('/referees/profiles/all', { params });
      setReferees(response.data.data);
    } catch (err) {
      setError('Failed to load referees');
    } finally {
      setLoading(false);
    }
  };

  const filteredReferees = referees.filter(referee =>
    referee.user?.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    referee.user?.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4">Referee Management</Typography>
        <PermissionGate permission="user:create">
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => navigate('/referees/register')}
          >
            Register Referee
          </Button>
        </PermissionGate>
      </Box>

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      {/* Filters */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Grid container spacing={2}>
            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                placeholder="Search referees..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon />
                    </InputAdornment>
                  )
                }}
              />
            </Grid>
            <Grid item xs={12} md={2}>
              <FormControl fullWidth>
                <InputLabel>License Level</InputLabel>
                <Select
                  value={filterLevel}
                  onChange={(e) => setFilterLevel(e.target.value)}
                  label="License Level"
                >
                  <MenuItem value="all">All Levels</MenuItem>
                  <MenuItem value="FIFA">FIFA</MenuItem>
                  <MenuItem value="National">National</MenuItem>
                  <MenuItem value="Regional">Regional</MenuItem>
                  <MenuItem value="Level 1">Level 1</MenuItem>
                  <MenuItem value="Level 2">Level 2</MenuItem>
                  <MenuItem value="Level 3">Level 3</MenuItem>
                  <MenuItem value="Level 4">Level 4</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} md={2}>
              <FormControl fullWidth>
                <InputLabel>Status</InputLabel>
                <Select
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                  label="Status"
                >
                  <MenuItem value="all">All</MenuItem>
                  <MenuItem value="active">Active</MenuItem>
                  <MenuItem value="inactive">Inactive</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} md={2}>
              <FormControl fullWidth>
                <InputLabel>Sort By</InputLabel>
                <Select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  label="Sort By"
                >
                  <MenuItem value="rating">Rating</MenuItem>
                  <MenuItem value="experience">Experience</MenuItem>
                  <MenuItem value="matches">Matches</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} md={2}>
              <Button
                fullWidth
                variant="outlined"
                startIcon={<FilterIcon />}
                onClick={fetchReferees}
                sx={{ height: '56px' }}
              >
                Apply Filters
              </Button>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* Statistics Overview */}
      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Typography color="text.secondary" gutterBottom>
                Total Referees
              </Typography>
              <Typography variant="h4">{referees.length}</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Typography color="text.secondary" gutterBottom>
                Active Referees
              </Typography>
              <Typography variant="h4">
                {referees.filter(r => r.isActive).length}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Typography color="text.secondary" gutterBottom>
                Average Rating
              </Typography>
              <Typography variant="h4">
                {referees.length > 0
                  ? (referees.reduce((sum, r) => sum + (r.statistics?.averageRating || 0), 0) / referees.length).toFixed(2)
                  : 0}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Typography color="text.secondary" gutterBottom>
                Total Matches
              </Typography>
              <Typography variant="h4">
                {referees.reduce((sum, r) => sum + (r.statistics?.totalMatches || 0), 0)}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Referees Table */}
      <Card>
        <CardContent>
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Referee</TableCell>
                  <TableCell>License</TableCell>
                  <TableCell>Experience</TableCell>
                  <TableCell align="center">Rating</TableCell>
                  <TableCell align="center">Matches</TableCell>
                  <TableCell align="center">Completion</TableCell>
                  <TableCell align="center">Status</TableCell>
                  <TableCell align="center">Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={8} align="center">
                      <Typography>Loading...</Typography>
                    </TableCell>
                  </TableRow>
                ) : filteredReferees.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={8} align="center">
                      <Typography color="text.secondary">No referees found</Typography>
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredReferees.map((referee) => (
                    <TableRow key={referee._id} hover>
                      <TableCell>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                          <Avatar src={referee.user?.avatar}>
                            {referee.user?.name?.charAt(0)}
                          </Avatar>
                          <Box>
                            <Typography variant="body2" fontWeight="bold">
                              {referee.user?.name}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              {referee.user?.email}
                            </Typography>
                          </Box>
                        </Box>
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={referee.licenseLevel}
                          size="small"
                          color="primary"
                        />
                      </TableCell>
                      <TableCell>{referee.yearsOfExperience} years</TableCell>
                      <TableCell align="center">
                        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                          <Rating
                            value={referee.statistics?.averageRating || 0}
                            precision={0.1}
                            size="small"
                            readOnly
                          />
                          <Typography variant="caption" color="text.secondary">
                            ({referee.statistics?.totalRatings || 0})
                          </Typography>
                        </Box>
                      </TableCell>
                      <TableCell align="center">
                        {referee.statistics?.totalMatches || 0}
                      </TableCell>
                      <TableCell align="center">
                        <Chip
                          label={`${((referee.statistics?.completedMatches || 0) / (referee.statistics?.totalMatches || 1) * 100).toFixed(0)}%`}
                          size="small"
                          color={
                            ((referee.statistics?.completedMatches || 0) / (referee.statistics?.totalMatches || 1)) > 0.9
                              ? 'success'
                              : 'default'
                          }
                        />
                      </TableCell>
                      <TableCell align="center">
                        {referee.isActive ? (
                          <Chip
                            icon={<ActiveIcon />}
                            label="Active"
                            color="success"
                            size="small"
                          />
                        ) : (
                          <Chip
                            icon={<InactiveIcon />}
                            label="Inactive"
                            color="error"
                            size="small"
                          />
                        )}
                      </TableCell>
                      <TableCell align="center">
                        <Tooltip title="View Profile">
                          <IconButton
                            size="small"
                            onClick={() => navigate(`/referees/${referee.user._id}`)}
                          >
                            <ViewIcon />
                          </IconButton>
                        </Tooltip>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </CardContent>
      </Card>
    </Box>
  );
};

export default RefereeManagement;
