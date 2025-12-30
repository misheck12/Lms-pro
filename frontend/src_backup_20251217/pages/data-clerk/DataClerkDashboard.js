import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Tabs,
  Tab,
  Alert,
  CircularProgress,
  Chip
} from '@mui/material';
import {
  Dashboard as DashboardIcon,
  SportsScore as LiveIcon,
  History as HistoryIcon,
  Wifi as ConnectedIcon,
  WifiOff as DisconnectedIcon
} from '@mui/icons-material';
import LiveMatchCenter from './components/LiveMatchCenter';
import DataEntryHistory from './components/DataEntryHistory';
import DataClerkQuickStats from './components/DataClerkQuickStats';
import usePermissions from '../../hooks/usePermissions';
import { ROLES } from '../../utils/permissions';

import DashboardLayout from '../../components/DashboardLayout';

const menuItems = [
  { label: 'Live Match Center', icon: LiveIcon },
  { label: 'Entry History', icon: HistoryIcon }
];

const DataClerkDashboard = () => {
  const navigate = useNavigate();
  const { user, hasRole } = usePermissions();
  const [activeTab, setActiveTab] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [connectionStatus, setConnectionStatus] = useState('connected');

  useEffect(() => {
    if (!hasRole(ROLES.DATA_CLERK)) {
      navigate('/unauthorized');
      return;
    }
    setLoading(false);

    // Simulate connection monitoring
    const interval = setInterval(() => {
      setConnectionStatus(navigator.onLine ? 'connected' : 'disconnected');
    }, 5000);

    return () => clearInterval(interval);
  }, [hasRole, navigate]);

  const handleTabChange = (newValue) => {
    setActiveTab(newValue);
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh' }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <DashboardLayout
      title="Data Clerk"
      menuItems={menuItems}
      user={user}
      activeTab={activeTab}
      onTabChange={handleTabChange}
    >
      {/* Quick Stats */}
      <DataClerkQuickStats />

      {/* Connection Status */}
      <Box sx={{ mb: 3, display: 'flex', justifyContent: 'flex-end', alignItems: 'center' }}>
        <Chip
          icon={connectionStatus === 'connected' ? <ConnectedIcon /> : <DisconnectedIcon />}
          label={connectionStatus === 'connected' ? 'Connected' : 'Disconnected'}
          color={connectionStatus === 'connected' ? 'success' : 'error'}
          variant="outlined"
        />
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError('')}>
          {error}
        </Alert>
      )}

      {/* Tab Content */}
      <Box>
        {activeTab === 0 && <LiveMatchCenter />}
        {activeTab === 1 && <DataEntryHistory />}
      </Box>
    </DashboardLayout>
  );
};

export default DataClerkDashboard;
