import React, { useState, useEffect } from 'react';
import {
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  CircularProgress,
  Alert,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Checkbox,
  ListItemText,
  OutlinedInput
} from '@mui/material';
import {
  PersonAdd,
  Star,
  StarBorder
} from '@mui/icons-material';
import DataTable from '../../../components/common/DataTable';
import StatusBadge from '../../../components/common/StatusBadge';
import { useLeague } from '../../../context/LeagueContext';
import api from '../../../services/api';

// Star Rating Display Component
const StarRating = ({ rating = 0 }) => {
  const stars = [];
  for (let i = 0; i < 5; i++) {
    stars.push(
      i < rating ? (
        <Star key={i} className="h-4 w-4 text-yellow-500" />
      ) : (
        <StarBorder key={i} className="h-4 w-4 text-muted-foreground" />
      )
    );
  }
  return <div className="flex items-center gap-0.5">{stars}</div>;
};

const Referees = () => {
  const { selectedLeague } = useLeague();
  const [referees, setReferees] = useState([]);
  const [divisions, setDivisions] = useState([]);
  const [allReferees, setAllReferees] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  
  // Dialog states
  const [assignDialogOpen, setAssignDialogOpen] = useState(false);
  const [selectedReferee, setSelectedReferee] = useState('');
  const [selectedDivisions, setSelectedDivisions] = useState([]);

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
      
      setReferees([
        { 
          _id: 'r1', 
          user: { name: 'Janny Sikazwe', email: 'janny@example.com', isActive: true },
          licenseInfo: { licenseNumber: 'FIFA-001', level: 'FIFA' },
          performanceStats: { averageRating: 4.5 },
          assignments: { total: 45, completed: 42 }
        },
        { 
          _id: 'r2', 
          user: { name: 'Gladys Lengwe', email: 'gladys@example.com', isActive: true },
          licenseInfo: { licenseNumber: 'CAF-023', level: 'CAF' },
          performanceStats: { averageRating: 4.2 },
          assignments: { total: 38, completed: 35 }
        },
        { 
          _id: 'r3', 
          user: { name: 'Audrick Nkole', email: 'audrick@example.com', isActive: true },
          licenseInfo: { licenseNumber: 'FAZ-156', level: 'National' },
          performanceStats: { averageRating: 3.8 },
          assignments: { total: 22, completed: 20 }
        },
        { 
          _id: 'r4', 
          user: { name: 'Mathews Hamalila', email: 'mathews@example.com', isActive: false },
          licenseInfo: { licenseNumber: 'FAZ-089', level: 'National' },
          performanceStats: { averageRating: 4.0 },
          assignments: { total: 56, completed: 54 }
        },
      ]);
      
      setDivisions([
        { _id: 'd1', name: 'Premier Division' },
        { _id: 'd2', name: 'Division One' },
        { _id: 'd3', name: 'Division Two' },
      ]);
      
      setAllReferees([
        { _id: 'u1', name: 'Patrick Mwanza', email: 'patrick@example.com' },
        { _id: 'u2', name: 'Susan Mumba', email: 'susan@example.com' },
        { _id: 'u3', name: 'David Chilufya', email: 'david@example.com' },
      ]);
      
    } catch (err) {
      setError('Failed to fetch data');
    } finally {
      setLoading(false);
    }
  };

  const handleAssignReferee = async () => {
    try {
      if (!selectedReferee) {
        setError('Please select a referee');
        return;
      }
      // Mock API call
      setSuccess('Referee assigned successfully');
      setAssignDialogOpen(false);
      setSelectedReferee('');
      setSelectedDivisions([]);
      fetchData();
    } catch (err) {
      setError('Failed to assign referee');
    }
  };

  const columns = [
    { 
      id: 'name', 
      label: 'Name',
      render: (row) => (
        <div className="flex items-center gap-3">
          <div className="h-9 w-9 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-xs">
            {row.user?.name?.substring(0, 2).toUpperCase() || '??'}
          </div>
          <div>
            <p className="font-semibold text-foreground">{row.user?.name}</p>
            <p className="text-xs text-muted-foreground">{row.user?.email}</p>
          </div>
        </div>
      )
    },
    { 
      id: 'license', 
      label: 'License',
      render: (row) => (
        row.licenseInfo?.licenseNumber ? (
          <div>
            <p className="text-sm font-medium">{row.licenseInfo.licenseNumber}</p>
            <p className="text-xs text-muted-foreground">Level: {row.licenseInfo.level}</p>
          </div>
        ) : (
          <span className="text-muted-foreground text-sm">No license</span>
        )
      )
    },
    { 
      id: 'rating', 
      label: 'Rating',
      render: (row) => (
        <div className="flex items-center gap-2">
          <StarRating rating={Math.round(row.performanceStats?.averageRating || 0)} />
          <span className="text-xs text-muted-foreground">
            ({row.performanceStats?.averageRating?.toFixed(1) || 'N/A'})
          </span>
        </div>
      )
    },
    { 
      id: 'assignments', 
      label: 'Assignments',
      render: (row) => (
        <div>
          <p className="text-sm font-medium">{row.assignments?.total || 0} total</p>
          <p className="text-xs text-muted-foreground">{row.assignments?.completed || 0} completed</p>
        </div>
      )
    },
    { 
      id: 'status', 
      label: 'Status',
      render: (row) => <StatusBadge status={row.user?.isActive ? 'Active' : 'Inactive'} />
    },
  ];

  if (!selectedLeague) return null;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">Referee Management</h1>
          <p className="text-muted-foreground">{selectedLeague.name} Referees</p>
        </div>
        <Button
          variant="contained"
          startIcon={<PersonAdd />}
          onClick={() => setAssignDialogOpen(true)}
          className="bg-primary hover:bg-primary/90 text-primary-foreground"
        >
          Assign Referee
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
        <DataTable 
          columns={columns} 
          data={referees} 
          actions
          onView={(row) => console.log('View', row)}
          onEdit={(row) => console.log('Edit', row)}
        />
      )}

      {/* Empty State */}
      {!loading && referees.length === 0 && (
        <div className="bg-card border border-border rounded-xl p-12 text-center">
          <PersonAdd className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-foreground mb-2">No Referees Assigned</h3>
          <p className="text-muted-foreground mb-4">Assign referees to this league to manage match assignments</p>
          <Button
            variant="contained"
            startIcon={<PersonAdd />}
            onClick={() => setAssignDialogOpen(true)}
            className="bg-primary text-primary-foreground"
          >
            Assign Referee
          </Button>
        </div>
      )}

      {/* Assign Referee Dialog */}
      <Dialog open={assignDialogOpen} onClose={() => setAssignDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle className="font-semibold">Assign Referee to League</DialogTitle>
        <DialogContent>
          <div className="pt-4 space-y-4">
            <FormControl fullWidth>
              <InputLabel>Select Referee</InputLabel>
              <Select
                value={selectedReferee}
                onChange={(e) => setSelectedReferee(e.target.value)}
                label="Select Referee"
              >
                {allReferees.map((referee) => (
                  <MenuItem key={referee._id} value={referee._id}>
                    {referee.name} ({referee.email})
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <FormControl fullWidth>
              <InputLabel>Assign to Divisions (Optional)</InputLabel>
              <Select
                multiple
                value={selectedDivisions}
                onChange={(e) => setSelectedDivisions(e.target.value)}
                input={<OutlinedInput label="Assign to Divisions (Optional)" />}
                renderValue={(selected) => 
                  divisions
                    .filter(d => selected.includes(d._id))
                    .map(d => d.name)
                    .join(', ')
                }
              >
                {divisions.map((division) => (
                  <MenuItem key={division._id} value={division._id}>
                    <Checkbox checked={selectedDivisions.indexOf(division._id) > -1} />
                    <ListItemText primary={division.name} />
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </div>
        </DialogContent>
        <DialogActions className="p-4">
          <Button onClick={() => setAssignDialogOpen(false)}>Cancel</Button>
          <Button
            onClick={handleAssignReferee}
            variant="contained"
            disabled={!selectedReferee}
            className="bg-primary text-primary-foreground"
          >
            Assign
          </Button>
        </DialogActions>
      </Dialog>
    </div>
  );
};

export default Referees;
