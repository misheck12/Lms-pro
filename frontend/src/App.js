import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Teams from './pages/Teams';
import Events from './pages/Events';
import Unauthorized from './pages/Unauthorized';
import RoleManagement from './pages/admin/RoleManagement';
import PermissionMatrix from './pages/admin/PermissionMatrix';
import LeagueList from './pages/leagues/LeagueList';
import LeagueDetails from './pages/leagues/LeagueDetails';
import LeagueForm from './pages/leagues/LeagueForm';
import FixtureList from './pages/fixtures/FixtureList';
import StandingsTable from './pages/standings/StandingsTable';
import { ROLES } from './utils/permissions';

function App() {
  const { user } = useSelector((state) => state.auth);

  return (
    <Routes>
      <Route path="/login" element={!user ? <Login /> : <Navigate to="/dashboard" />} />
      <Route path="/register" element={!user ? <Register /> : <Navigate to="/dashboard" />} />
      <Route path="/unauthorized" element={<Unauthorized />} />
      
      <Route path="/" element={user ? <Layout /> : <Navigate to="/login" />}>
        <Route index element={<Navigate to="/dashboard" />} />
        <Route path="dashboard" element={<Dashboard />} />
        
        {/* League Routes */}
        <Route path="leagues" element={<LeagueList />} />
        <Route path="leagues/:id" element={<LeagueDetails />} />
        <Route
          path="leagues/create"
          element={
            <ProtectedRoute minRole={ROLES.SUPERADMIN}>
              <LeagueForm />
            </ProtectedRoute>
          }
        />
        <Route
          path="leagues/:id/edit"
          element={
            <ProtectedRoute permission="league:update">
              <LeagueForm />
            </ProtectedRoute>
          }
        />
        
        <Route path="teams" element={<Teams />} />
        <Route path="fixtures" element={<FixtureList />} />
        <Route path="standings/:divisionId" element={<StandingsTable />} />
        <Route path="events" element={<Events />} />
        
        {/* Admin Routes */}
        <Route
          path="admin/roles"
          element={
            <ProtectedRoute minRole={ROLES.LEAGUE_ADMIN}>
              <RoleManagement />
            </ProtectedRoute>
          }
        />
        <Route
          path="admin/permissions"
          element={
            <ProtectedRoute minRole={ROLES.LEAGUE_MANAGER}>
              <PermissionMatrix />
            </ProtectedRoute>
          }
        />
      </Route>
    </Routes>
  );
}

export default App;
