import React, { useState, useEffect } from 'react';
import {
  Box,
  Paper,
  Typography,
  Button,
  List,
  ListItem,
  ListItemText,
  ListItemSecondaryAction,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  MenuItem,
  Alert,
  CircularProgress
} from '@mui/material';
import {
  Add as AddIcon,
  Delete as DeleteIcon
} from '@mui/icons-material';
// Import API service
import api from '../../../services/api';

const LeagueDataClerkManagement = ({ leagueId }) => {
  const [clerks, setClerks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [openDialog, setOpenDialog] = useState(false);
  const [availableUsers, setAvailableUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState('');

  useEffect(() => {
    if (leagueId) {
      fetchClerks();
    }
  }, [leagueId]);

  const fetchClerks = async () => {
    try {
      setLoading(true);
      const response = await api.get(`/league-admin/${leagueId}/clerks`);
      setClerks(response.data.data);
    } catch (err) {
      setError('Failed to fetch data clerks');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchAvailableUsers = async () => {
    try {
      // Search for users with role 20 (DATA_CLERK)
      const response = await api.get('/league-admin/users/search?role=20');
      setAvailableUsers(response.data.data);
    } catch (err) {
      console.error('Failed to fetch available users');
    }
  };

  const handleOpenDialog = () => {
    fetchAvailableUsers();
    setOpenDialog(true);
  };

  const handleAssign = async () => {
    try {
      await api.post(`/league-admin/${leagueId}/clerks/assign`, {
        clerkId: selectedUser
      });
      setOpenDialog(false);
      fetchClerks();
      setSelectedUser('');
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to assign data clerk');
    }
  };

  const handleRemove = async (userId) => {
    // Placeholder for remove functionality
    alert("Remove functionality not yet implemented in backend.");
  };

  if (loading) return <CircularProgress />;

  return (
    <Paper sx={{ p: 3 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3 }}>
        <Typography variant="h6">Data Clerks</Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={handleOpenDialog}
        >
          Assign Clerk
        </Button>
      </Box>

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      <List>
        {clerks.length > 0 ? (
          clerks.map((clerk) => (
            <ListItem key={clerk._id}>
              <ListItemText
                primary={clerk.name}
                secondary={clerk.email}
              />
              <ListItemSecondaryAction>
                <IconButton edge="end" onClick={() => handleRemove(clerk._id)}>
                  <DeleteIcon />
                </IconButton>
              </ListItemSecondaryAction>
            </ListItem>
          ))
        ) : (
          <Typography color="text.secondary" align="center">
            No data clerks assigned to this league.
          </Typography>
        )}
      </List>

      <Dialog open={openDialog} onClose={() => setOpenDialog(false)}>
        <DialogTitle>Assign Data Clerk</DialogTitle>
        <DialogContent sx={{ minWidth: 400, mt: 1 }}>
          <TextField
            select
            fullWidth
            label="Select User"
            value={selectedUser}
            onChange={(e) => setSelectedUser(e.target.value)}
          >
            {availableUsers.map((user) => (
              <MenuItem key={user._id} value={user._id}>
                {user.name} ({user.email})
              </MenuItem>
            ))}
          </TextField>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenDialog(false)}>Cancel</Button>
          <Button onClick={handleAssign} variant="contained" disabled={!selectedUser}>
            Assign
          </Button>
        </DialogActions>
      </Dialog>
    </Paper>
  );
};

export default LeagueDataClerkManagement;
