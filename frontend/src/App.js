import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { Box, Typography } from '@mui/material';
import DesignSystem from './pages/DesignSystem';
import Login from './pages/auth/Login';
import DashboardLayout from './components/layout/DashboardLayout';

// Real Dashboard Pages
import LeagueOverview from './pages/dashboard/league-admin/Overview';
import Teams from './pages/dashboard/league-admin/Teams';
import Fixtures from './pages/dashboard/league-admin/Fixtures';
import Divisions from './pages/dashboard/league-admin/Divisions';
import Referees from './pages/dashboard/league-admin/Referees';
import Settings from './pages/dashboard/league-admin/Settings';

// Placeholder for future modules
const Announcements = () => <Box p={4}><Typography variant="h4">Announcements</Typography></Box>;

function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/design" element={<DesignSystem />} />
      
      <Route path="/dashboard" element={<DashboardLayout />}>
         <Route index element={<LeagueOverview />} />
         <Route path="teams" element={<Teams />} />
         <Route path="fixtures" element={<Fixtures />} />
         <Route path="divisions" element={<Divisions />} />
         <Route path="referees" element={<Referees />} />
         <Route path="announcements" element={<Announcements />} />
         <Route path="settings" element={<Settings />} />
      </Route>
      
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="*" element={<Box p={4}><Typography variant="h4">404 - Not Found</Typography></Box>} />
    </Routes>
  );
}

export default App;
