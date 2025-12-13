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
  CircularProgress
} from '@mui/material';
import {
  Dashboard as DashboardIcon,
  CalendarMonth as CalendarIcon,
  Assignment as AssignmentIcon,
  EventAvailable as AvailabilityIcon,
  Assessment as FeedbackIcon,
  Payment as PaymentIcon,
  School as CertificationIcon
} from '@mui/icons-material';
import RefereeOverview from './components/RefereeOverview';
import AssignedCalendar from './components/AssignedCalendar';
import ResultSubmission from './components/ResultSubmission';
import AvailabilityManagement from './components/AvailabilityManagement';
import PerformanceFeedback from './components/PerformanceFeedback';
import PaymentTracking from './components/PaymentTracking';
import CertificationMaterials from './components/CertificationMaterials';
import RefereeQuickStats from './components/RefereeQuickStats';
import usePermissions from '../../hooks/usePermissions';
import { ROLES } from '../../utils/permissions';

import DashboardLayout from '../../components/DashboardLayout';

const menuItems = [
  { label: 'Overview', icon: DashboardIcon },
  { label: 'Calendar', icon: CalendarIcon },
  { label: 'Submit Result', icon: AssignmentIcon },
  { label: 'Availability', icon: AvailabilityIcon },
  { label: 'Feedback', icon: FeedbackIcon },
  { label: 'Payments', icon: PaymentIcon },
  { label: 'Certifications', icon: CertificationIcon }
];

const RefereeDashboard = () => {
  const navigate = useNavigate();
  const { user, hasRole } = usePermissions();
  const [activeTab, setActiveTab] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!hasRole(ROLES.REFEREE)) {
      navigate('/unauthorized');
      return;
    }
    setLoading(false);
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
      title="Referee Dashboard"
      menuItems={menuItems}
      user={user}
      activeTab={activeTab}
      onTabChange={handleTabChange}
    >
      {/* Quick Stats */}
      <RefereeQuickStats />

      {error && (
        <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError('')}>
          {error}
        </Alert>
      )}

      {/* Tab Content */}
      <Box>
        {activeTab === 0 && <RefereeOverview />}
        {activeTab === 1 && <AssignedCalendar />}
        {activeTab === 2 && <ResultSubmission />}
        {activeTab === 3 && <AvailabilityManagement />}
        {activeTab === 4 && <PerformanceFeedback />}
        {activeTab === 5 && <PaymentTracking />}
        {activeTab === 6 && <CertificationMaterials />}
      </Box>
    </DashboardLayout>
  );
};

export default RefereeDashboard;
