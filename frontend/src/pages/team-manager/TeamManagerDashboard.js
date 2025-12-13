import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  Tabs,
  Tab,
  Alert,
  CircularProgress,
  FormControl,
  InputLabel,
  Select,
  MenuItem
} from '@mui/material';
import {
  Dashboard as DashboardIcon,
  Groups as RosterIcon,
  CalendarMonth as FixturesIcon,
  AttachMoney as FinancialIcon,
  Message as CommunicationIcon,
  FitnessCenter as TrainingIcon,
  LocalHospital as InjuryIcon,
  Settings as SettingsIcon,
  SportsSoccer as TacticsIcon,
  BarChart as StatsIcon,
  FactCheck as AttendanceIcon,
  FormatListNumbered as StandingsIcon
} from '@mui/icons-material';
import axios from 'axios';
import TeamOverview from './components/TeamOverview';
import RosterManagement from './components/RosterManagement';
import TeamFixtures from './components/TeamFixtures';
import TeamFinancials from './components/TeamFinancials';
import TeamCommunications from './components/TeamCommunications';
import TrainingSchedule from './components/TrainingSchedule';
import InjuryTracking from './components/InjuryTracking';
import TeamSettings from './components/TeamSettings';
import TeamManagerQuickStats from './components/TeamManagerQuickStats';
import TacticsBoard from './components/TacticsBoard';
import PlayerStats from './components/PlayerStats';
import AttendanceTracking from './components/AttendanceTracking';
import StandingsTable from '../standings/StandingsTable';
import usePermissions from '../../hooks/usePermissions';
import { ROLES } from '../../utils/permissions';

import DashboardLayout from '../../components/DashboardLayout';

const menuItems = [
  { label: 'Overview', icon: DashboardIcon },
  { label: 'Tactics', icon: TacticsIcon },
  { label: 'Roster', icon: RosterIcon },
  { label: 'Fixtures', icon: FixturesIcon },
  { label: 'Standings', icon: StandingsIcon },
  { label: 'Stats', icon: StatsIcon },
  { label: 'Attendance', icon: AttendanceIcon },
  { label: 'Financials', icon: FinancialIcon },
  { label: 'Communications', icon: CommunicationIcon },
  { label: 'Training', icon: TrainingIcon },
  { label: 'Injuries', icon: InjuryIcon },
  { label: 'Settings', icon: SettingsIcon }
];

const TeamManagerDashboard = () => {
  const { teamId: paramTeamId } = useParams();
  const navigate = useNavigate();
  const { user, hasRole } = usePermissions();
  const [activeTab, setActiveTab] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [teams, setTeams] = useState([]);
  const [selectedTeam, setSelectedTeam] = useState(paramTeamId || '');

  useEffect(() => {
    if (!hasRole(ROLES.TEAM_MANAGER)) {
      navigate('/unauthorized');
      return;
    }
    fetchTeams();
  }, [hasRole, navigate]);

  const fetchTeams = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const response = await axios.get('/api/teams', {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      // Filter teams managed by current user
      const managedTeams = response.data.data.filter(
        team => team.manager?._id === user._id || hasRole(ROLES.LEAGUE_MANAGER)
      );
      
      setTeams(managedTeams);
      
      if (!selectedTeam && managedTeams.length > 0) {
        setSelectedTeam(managedTeams[0]._id);
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to fetch teams');
    } finally {
      setLoading(false);
    }
  };

  const handleTabChange = (newValue) => {
    setActiveTab(newValue);
  };

  const handleTeamChange = (event) => {
    setSelectedTeam(event.target.value);
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh' }}>
        <CircularProgress />
      </Box>
    );
  }

  if (teams.length === 0) {
    return (
      <Box sx={{ p: 4 }}>
        <Alert severity="info">
          No teams assigned. Please contact a league administrator.
        </Alert>
      </Box>
    );
  }

  return (
    <DashboardLayout
      title="Team Manager"
      menuItems={menuItems}
      user={user}
      activeTab={activeTab}
      onTabChange={handleTabChange}
    >
      {/* Team Selector */}
      {teams.length > 1 && (
        <Box sx={{ mb: 3, display: 'flex', justifyContent: 'flex-end', alignItems: 'center' }}>
          <FormControl sx={{ minWidth: 250, bgcolor: 'white', borderRadius: 1 }}>
            <InputLabel>Select Team</InputLabel>
            <Select
              value={selectedTeam}
              onChange={handleTeamChange}
              label="Select Team"
              size="small"
            >
              {teams.map((team) => (
                <MenuItem key={team._id} value={team._id}>
                  {team.name}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Box>
      )}

      {/* Quick Stats */}
      {selectedTeam && <TeamManagerQuickStats teamId={selectedTeam} />}

      {error && (
        <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError('')}>
          {error}
        </Alert>
      )}

      {/* Tab Content */}
      {selectedTeam && (
        <Box>
          {activeTab === 0 && <TeamOverview teamId={selectedTeam} />}
          {activeTab === 1 && <TacticsBoard teamId={selectedTeam} />}
          {activeTab === 2 && <RosterManagement teamId={selectedTeam} />}
          {activeTab === 3 && <TeamFixtures teamId={selectedTeam} />}
          {activeTab === 4 && (
            <StandingsTable 
              divisionId={teams.find(t => t._id === selectedTeam)?.division?._id} 
            />
          )}
          {activeTab === 5 && <PlayerStats teamId={selectedTeam} />}
          {activeTab === 6 && <AttendanceTracking teamId={selectedTeam} />}
          {activeTab === 7 && <TeamFinancials teamId={selectedTeam} />}
          {activeTab === 8 && <TeamCommunications teamId={selectedTeam} />}
          {activeTab === 9 && <TrainingSchedule teamId={selectedTeam} />}
          {activeTab === 10 && <InjuryTracking teamId={selectedTeam} />}
          {activeTab === 11 && <TeamSettings teamId={selectedTeam} />}
        </Box>
      )}
    </DashboardLayout>
  );
};

export default TeamManagerDashboard;
