import React, { useState, useEffect } from 'react';
import {
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  CircularProgress,
  Alert,
  Autocomplete
} from '@mui/material';
import {
  Add,
  Edit,
  Delete,
  Groups,
  EmojiEvents
} from '@mui/icons-material';
import { useLeague } from '../../../context/LeagueContext';
import api from '../../../services/api';

const Divisions = () => {
  const { selectedLeague } = useLeague();
  const [divisions, setDivisions] = useState([]);
  const [seasons, setSeasons] = useState([]);
  const [teams, setTeams] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  
  // Dialog states
  const [openDialog, setOpenDialog] = useState(false);
  const [openTeamsDialog, setOpenTeamsDialog] = useState(false);
  const [editingDivision, setEditingDivision] = useState(null);
  const [selectedDivision, setSelectedDivision] = useState(null);
  const [selectedTeams, setSelectedTeams] = useState([]);
  
  const [formData, setFormData] = useState({
    name: '',
    season: '',
    tier: 1,
    maxTeams: 20,
    minTeams: 10
  });

  useEffect(() => {
    if (selectedLeague) {
      fetchData();
    }
  }, [selectedLeague]);

  const fetchData = async () => {
    try {
      setLoading(true);
      // Mock data - replace with actual API calls
      await new Promise(r => setTimeout(r, 600));
      
      setDivisions([
        { _id: 'd1', name: 'Premier Division', tier: 1, maxTeams: 18, season: { _id: 's1', name: '2024/2025' }, teams: 16 },
        { _id: 'd2', name: 'Division One', tier: 2, maxTeams: 20, season: { _id: 's1', name: '2024/2025' }, teams: 14 },
        { _id: 'd3', name: 'Division Two', tier: 3, maxTeams: 24, season: { _id: 's1', name: '2024/2025' }, teams: 8 },
      ]);
      
      setSeasons([
        { _id: 's1', name: '2024/2025', status: 'active' },
        { _id: 's2', name: '2023/2024', status: 'completed' },
      ]);
      
      setTeams([
        { _id: 't1', name: 'Zesco United', division: 'd1' },
        { _id: 't2', name: 'Power Dynamos', division: 'd1' },
        { _id: 't3', name: 'Nkana FC', division: 'd1' },
        { _id: 't4', name: 'Green Buffaloes', division: 'd2' },
        { _id: 't5', name: 'Forest Rangers', division: 'd2' },
        { _id: 't6', name: 'Red Arrows', division: null },
      ]);
      
    } catch (err) {
      setError('Failed to fetch data');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenDialog = (division = null) => {
    if (division) {
      setEditingDivision(division);
      setFormData({
        name: division.name,
        season: division.season?._id || '',
        tier: division.tier || 1,
        maxTeams: division.maxTeams || 20,
        minTeams: division.minTeams || 10
      });
    } else {
      setEditingDivision(null);
      setFormData({
        name: '',
        season: seasons[0]?._id || '',
        tier: 1,
        maxTeams: 20,
        minTeams: 10
      });
    }
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setEditingDivision(null);
  };

  const handleSubmit = async () => {
    try {
      // Mock submit - replace with API call
      setSuccess(editingDivision ? 'Division updated successfully' : 'Division created successfully');
      handleCloseDialog();
      fetchData();
    } catch (err) {
      setError('Failed to save division');
    }
  };

  const handleDelete = async (divisionId) => {
    if (window.confirm('Are you sure you want to delete this division?')) {
      try {
        setSuccess('Division deleted successfully');
        fetchData();
      } catch (err) {
        setError('Failed to delete division');
      }
    }
  };

  const handleOpenTeamsDialog = (division) => {
    setSelectedDivision(division);
    const divisionTeams = teams.filter(t => t.division === division._id);
    setSelectedTeams(divisionTeams);
    setOpenTeamsDialog(true);
  };

  const handleAssignTeams = async () => {
    try {
      setSuccess('Teams assigned successfully');
      setOpenTeamsDialog(false);
      fetchData();
    } catch (err) {
      setError('Failed to assign teams');
    }
  };

  const getDivisionTeamCount = (divisionId) => {
    return teams.filter(t => t.division === divisionId).length;
  };

  if (!selectedLeague) return null;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">Division Management</h1>
          <p className="text-muted-foreground">{selectedLeague.name} Divisions</p>
        </div>
        <Button
          variant="contained"
          startIcon={<Add />}
          onClick={() => handleOpenDialog()}
          className="bg-primary hover:bg-primary/90 text-primary-foreground"
        >
          Create Division
        </Button>
      </div>

      {/* Alerts */}
      {error && (
        <Alert severity="error" onClose={() => setError('')} className="rounded-lg">
          {error}
        </Alert>
      )}
      {success && (
        <Alert severity="success" onClose={() => setSuccess('')} className="rounded-lg">
          {success}
        </Alert>
      )}

      {/* Loading State */}
      {loading ? (
        <div className="flex justify-center p-12"><CircularProgress /></div>
      ) : (
        <>
          {/* Divisions Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {divisions.map((division) => {
              const teamCount = getDivisionTeamCount(division._id);
              const capacityPercent = Math.round((teamCount / (division.maxTeams || 20)) * 100);
              
              return (
                <div 
                  key={division._id} 
                  className="bg-card border border-border rounded-xl shadow-sm hover:shadow-md transition-all duration-300 hover:-translate-y-1 overflow-hidden"
                >
                  {/* Card Header */}
                  <div className="p-6 pb-4">
                    <div className="flex justify-between items-start mb-3">
                      <div className="flex-1">
                        <h3 className="text-lg font-semibold text-foreground mb-2">{division.name}</h3>
                        <span className="inline-flex items-center px-2 py-1 rounded-md text-xs font-semibold bg-primary/10 text-primary border border-primary/20">
                          Tier {division.tier || 1}
                        </span>
                      </div>
                      <div className="flex gap-1">
                        <button 
                          onClick={() => handleOpenDialog(division)}
                          className="p-1.5 rounded-md hover:bg-accent text-muted-foreground hover:text-primary transition-colors"
                        >
                          <Edit className="h-4 w-4" />
                        </button>
                        <button 
                          onClick={() => handleDelete(division._id)}
                          className="p-1.5 rounded-md hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-colors"
                        >
                          <Delete className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                    
                    <p className="text-sm text-muted-foreground">
                      Season: {division.season?.name || 'N/A'}
                    </p>
                  </div>

                  {/* Divider */}
                  <div className="border-t border-border mx-6"></div>

                  {/* Stats */}
                  <div className="p-6 pt-4">
                    <div className="grid grid-cols-2 gap-4 mb-4">
                      <div className="text-center">
                        <p className="text-2xl font-bold text-primary">{teamCount}</p>
                        <p className="text-xs text-muted-foreground">Teams</p>
                      </div>
                      <div className="text-center">
                        <p className="text-2xl font-bold text-secondary">{division.maxTeams || 20}</p>
                        <p className="text-xs text-muted-foreground">Max Teams</p>
                      </div>
                    </div>

                    {/* Capacity Progress Bar */}
                    <div className="mb-4">
                      <div className="flex justify-between text-xs mb-1">
                        <span className="text-muted-foreground">Capacity</span>
                        <span className="font-semibold text-foreground">{capacityPercent}%</span>
                      </div>
                      <div className="h-2 rounded-full bg-muted overflow-hidden">
                        <div 
                          className="h-full bg-primary rounded-full transition-all duration-500"
                          style={{ width: `${capacityPercent}%` }}
                        />
                      </div>
                    </div>

                    {/* Actions */}
                    <Button
                      size="small"
                      variant="outlined"
                      startIcon={<Groups />}
                      onClick={() => handleOpenTeamsDialog(division)}
                      fullWidth
                      className="border-border text-foreground hover:border-primary hover:text-primary"
                    >
                      Manage Teams ({teamCount})
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Empty State */}
          {divisions.length === 0 && (
            <div className="bg-card border border-border rounded-xl p-12 text-center">
              <EmojiEvents className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-foreground mb-2">No Divisions Yet</h3>
              <p className="text-muted-foreground mb-4">Create divisions to organize teams within seasons</p>
              <Button
                variant="contained"
                startIcon={<Add />}
                onClick={() => handleOpenDialog()}
                className="bg-primary text-primary-foreground"
              >
                Create Division
              </Button>
            </div>
          )}
        </>
      )}

      {/* Create/Edit Dialog */}
      <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="sm" fullWidth>
        <DialogTitle className="font-semibold">
          {editingDivision ? 'Edit Division' : 'Create New Division'}
        </DialogTitle>
        <DialogContent>
          <div className="pt-4 space-y-4">
            <TextField
              label="Division Name"
              fullWidth
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="e.g., Premier Division"
            />

            <Autocomplete
              options={seasons}
              getOptionLabel={(option) => option.name}
              value={seasons.find(s => s._id === formData.season) || null}
              onChange={(e, newValue) => setFormData({ ...formData, season: newValue?._id || '' })}
              renderInput={(params) => <TextField {...params} label="Season" />}
            />

            <TextField
              label="Tier"
              type="number"
              fullWidth
              value={formData.tier}
              onChange={(e) => setFormData({ ...formData, tier: parseInt(e.target.value) || 1 })}
              inputProps={{ min: 1, max: 5 }}
            />

            <div className="grid grid-cols-2 gap-4">
              <TextField
                label="Maximum Teams"
                type="number"
                fullWidth
                value={formData.maxTeams}
                onChange={(e) => setFormData({ ...formData, maxTeams: parseInt(e.target.value) || 20 })}
              />
              <TextField
                label="Minimum Teams"
                type="number"
                fullWidth
                value={formData.minTeams}
                onChange={(e) => setFormData({ ...formData, minTeams: parseInt(e.target.value) || 10 })}
              />
            </div>
          </div>
        </DialogContent>
        <DialogActions className="p-4">
          <Button onClick={handleCloseDialog}>Cancel</Button>
          <Button onClick={handleSubmit} variant="contained" className="bg-primary text-primary-foreground">
            {editingDivision ? 'Update' : 'Create'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Assign Teams Dialog */}
      <Dialog open={openTeamsDialog} onClose={() => setOpenTeamsDialog(false)} maxWidth="md" fullWidth>
        <DialogTitle className="font-semibold">
          Manage Teams - {selectedDivision?.name}
        </DialogTitle>
        <DialogContent>
          <div className="pt-4">
            <Autocomplete
              multiple
              options={teams}
              getOptionLabel={(option) => option.name}
              value={selectedTeams}
              onChange={(e, newValue) => setSelectedTeams(newValue)}
              renderInput={(params) => (
                <TextField
                  {...params}
                  label="Select Teams"
                  placeholder="Search teams..."
                />
              )}
              renderOption={(props, option) => (
                <li {...props}>
                  <div className="flex items-center gap-2">
                    <Groups className="h-4 w-4 text-muted-foreground" />
                    <span>{option.name}</span>
                  </div>
                </li>
              )}
            />

            {selectedTeams.length > 0 && (
              <div className="mt-4">
                <p className="text-sm font-semibold text-foreground mb-2">
                  Selected Teams ({selectedTeams.length})
                </p>
                <div className="space-y-2">
                  {selectedTeams.map((team) => (
                    <div key={team._id} className="flex items-center gap-2 p-2 bg-muted/50 rounded-md">
                      <Groups className="h-4 w-4 text-primary" />
                      <span className="text-sm">{team.name}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </DialogContent>
        <DialogActions className="p-4">
          <Button onClick={() => setOpenTeamsDialog(false)}>Cancel</Button>
          <Button onClick={handleAssignTeams} variant="contained" className="bg-primary text-primary-foreground">
            Assign Teams
          </Button>
        </DialogActions>
      </Dialog>
    </div>
  );
};

export default Divisions;
