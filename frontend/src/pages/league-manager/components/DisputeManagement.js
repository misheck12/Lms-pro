import { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  CircularProgress,
  Alert,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Tabs,
  Tab
} from '@mui/material';
import axios from 'axios';

const DisputeManagement = ({ leagueId }) => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [disputes, setDisputes] = useState([]);
  const [activeTab, setActiveTab] = useState(0);
  const [resolveDialogOpen, setResolveDialogOpen] = useState(false);
  const [selectedDispute, setSelectedDispute] = useState(null);
  const [resolution, setResolution] = useState('');
  const [resolutionStatus, setResolutionStatus] = useState('resolved');

  useEffect(() => {
    fetchDisputes();
  }, [leagueId]);

  const fetchDisputes = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const response = await axios.get(`/api/league-manager/${leagueId}/disputes`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setDisputes(response.data.data);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to fetch disputes');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenResolve = (dispute) => {
    setSelectedDispute(dispute);
    setResolution('');
    setResolutionStatus('resolved');
    setResolveDialogOpen(true);
  };

  const handleResolve = async () => {
    if (!resolution) {
      setError('Please provide a resolution');
      return;
    }

    try {
      const token = localStorage.getItem('token');
      await axios.put(
        `/api/league-manager/disputes/${selectedDispute.fixtureId}/${selectedDispute._id}`,
        { resolution, status: resolutionStatus },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setSuccess('Dispute resolved successfully');
      setResolveDialogOpen(false);
      fetchDisputes();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to resolve dispute');
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending': return 'warning';
      case 'resolved': return 'success';
      case 'rejected': return 'error';
      default: return 'default';
    }
  };

  const filteredDisputes = disputes.filter(d => {
    if (activeTab === 0) return d.status === 'pending';
    if (activeTab === 1) return d.status === 'resolved';
    return true;
  });

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box>
      <Card>
        <CardContent>
          <Typography variant="h6" fontWeight={600} gutterBottom>
            Dispute Management
          </Typography>

          {error && (
            <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError('')}>
              {error}
            </Alert>
          )}

          {success && (
            <Alert severity="success" sx={{ mb: 2 }} onClose={() => setSuccess('')}>
              {success}
            </Alert>
          )}

          <Tabs value={activeTab} onChange={(e, v) => setActiveTab(v)} sx={{ mb: 2 }}>
            <Tab label={`Pending (${disputes.filter(d => d.status === 'pending').length})`} />
            <Tab label={`Resolved (${disputes.filter(d => d.status === 'resolved').length})`} />
            <Tab label="All" />
          </Tabs>

          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Fixture</TableCell>
                  <TableCell>Type</TableCell>
                  <TableCell>Description</TableCell>
                  <TableCell>Reported</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell align="right">Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredDisputes.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} align="center">
                      <Typography variant="body2" color="text.secondary">
                        No disputes found
                      </Typography>
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredDisputes.map((dispute) => (
                    <TableRow key={dispute._id} hover>
                      <TableCell>
                        <Typography variant="body2" fontWeight={600}>
                          {dispute.homeTeam?.name} vs {dispute.awayTeam?.name}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {new Date(dispute.fixtureDate).toLocaleDateString()}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Chip label={dispute.type} size="small" />
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" noWrap sx={{ maxWidth: 200 }}>
                          {dispute.description}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        {new Date(dispute.reportedAt).toLocaleDateString()}
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={dispute.status}
                          size="small"
                          color={getStatusColor(dispute.status)}
                        />
                      </TableCell>
                      <TableCell align="right">
                        {dispute.status === 'pending' && (
                          <Button
                            size="small"
                            variant="outlined"
                            onClick={() => handleOpenResolve(dispute)}
                          >
                            Resolve
                          </Button>
                        )}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </CardContent>
      </Card>

      {/* Resolve Dialog */}
      <Dialog open={resolveDialogOpen} onClose={() => setResolveDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Resolve Dispute</DialogTitle>
        <DialogContent>
          {selectedDispute && (
            <Box sx={{ pt: 2, display: 'flex', flexDirection: 'column', gap: 3 }}>
              <Box>
                <Typography variant="body2" fontWeight={600}>
                  {selectedDispute.homeTeam?.name} vs {selectedDispute.awayTeam?.name}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Type: {selectedDispute.type}
                </Typography>
              </Box>

              <Box>
                <Typography variant="body2" fontWeight={600} gutterBottom>
                  Description:
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {selectedDispute.description}
                </Typography>
              </Box>

              <FormControl fullWidth>
                <InputLabel>Resolution Status</InputLabel>
                <Select
                  value={resolutionStatus}
                  onChange={(e) => setResolutionStatus(e.target.value)}
                  label="Resolution Status"
                >
                  <MenuItem value="resolved">Resolved</MenuItem>
                  <MenuItem value="rejected">Rejected</MenuItem>
                </Select>
              </FormControl>

              <TextField
                fullWidth
                label="Resolution Details"
                multiline
                rows={4}
                value={resolution}
                onChange={(e) => setResolution(e.target.value)}
                required
              />
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setResolveDialogOpen(false)}>Cancel</Button>
          <Button
            onClick={handleResolve}
            variant="contained"
            disabled={!resolution}
          >
            Submit Resolution
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default DisputeManagement;
