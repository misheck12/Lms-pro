import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';
import Login from './pages/Login';
import Register from './pages/Register';
import Teams from './pages/Teams';
import Events from './pages/Events';
import Unauthorized from './pages/Unauthorized';
import RoleManagement from './pages/admin/RoleManagement';
import PermissionMatrix from './pages/admin/PermissionMatrix';
import LeagueList from './pages/leagues/LeagueList';
import LeagueDetails from './pages/leagues/LeagueDetails';
import LeagueForm from './pages/leagues/LeagueForm';
import SeasonDetails from './pages/seasons/SeasonDetails';
import SeasonForm from './pages/seasons/SeasonForm';
import DivisionForm from './pages/seasons/DivisionForm';
import TeamForm from './pages/teams/TeamForm';
import FixtureList from './pages/fixtures/FixtureList';
import MatchResult from './pages/fixtures/MatchResult';
import StandingsTable from './pages/standings/StandingsTable';
import StatisticsDashboard from './pages/statistics/StatisticsDashboard';
import RefereeManagement from './pages/referees/RefereeManagement';
import RefereeProfile from './pages/referees/RefereeProfile';
import AvailableFixtures from './pages/referees/AvailableFixtures';
import Search from './pages/Search';
import SuperAdminDashboard from './pages/superadmin/SuperadminDashboard';
import LeagueAdminDashboard from './pages/league-admin/LeagueAdminDashboard';
import LeagueManagerDashboard from './pages/league-manager/LeagueManagerDashboard';
import TeamManagerDashboard from './pages/team-manager/TeamManagerDashboard';
import RefereeDashboard from './pages/referee-dashboard/RefereeDashboard';
import DataClerkDashboard from './pages/data-clerk/DataClerkDashboard';
import ViewerDashboard from './pages/viewer/ViewerDashboard';
import NotificationCenter from './pages/notifications/NotificationCenter';
import ReportsPage from './pages/reports/ReportsPage';
import WorkflowsPage from './pages/workflows/WorkflowsPage';
import CommunicationHub from './pages/communication/CommunicationHub';
import MessageCenter from './pages/communication/MessageCenter';
import AnnouncementBoard from './pages/communication/AnnouncementBoard';
import IssueTracker from './pages/communication/IssueTracker';
import { ROLES } from './utils/permissions';
import { getRoleDashboard } from './utils/roleRedirect';

function App() {
  const { user } = useSelector((state) => state.auth);

  // Get role-specific dashboard route
  const getDashboardRoute = () => {
    if (!user) return '/login';
    console.log('App.js: User role:', user.role);
    const route = getRoleDashboard(user.role);
    console.log('App.js: Determined route:', route);
    return route;
  };

  const defaultDashboard = getDashboardRoute();

  return (
    <Routes>
      <Route path="/login" element={!user ? <Login /> : <Navigate to={defaultDashboard} />} />
      <Route path="/register" element={!user ? <Register /> : <Navigate to={defaultDashboard} />} />
      <Route path="/unauthorized" element={<Unauthorized />} />
      
      {/* SuperAdmin Dashboard - Outside main layout for full-page sidebar */}
      <Route
        path="/superadmin"
        element={
          user ? (
            <ProtectedRoute minRole={ROLES.SUPERADMIN}>
              <SuperAdminDashboard />
            </ProtectedRoute>
          ) : (
            <Navigate to="/login" />
          )
        }
      />

      {/* League Admin Routes - Outside main layout */}
      <Route
        path="/league-admin"
        element={
          user ? (
            <ProtectedRoute minRole={ROLES.LEAGUE_ADMIN}>
              <LeagueAdminDashboard />
            </ProtectedRoute>
          ) : (
            <Navigate to="/login" />
          )
        }
      />
      <Route
        path="/league-admin/:leagueId"
        element={
          user ? (
            <ProtectedRoute minRole={ROLES.LEAGUE_ADMIN}>
              <LeagueAdminDashboard />
            </ProtectedRoute>
          ) : (
            <Navigate to="/login" />
          )
        }
      />
      
      {/* League Manager Routes - Outside main layout */}
      <Route
        path="/league-manager"
        element={
          user ? (
            <ProtectedRoute minRole={ROLES.LEAGUE_MANAGER}>
              <LeagueManagerDashboard />
            </ProtectedRoute>
          ) : (
            <Navigate to="/login" />
          )
        }
      />
      <Route
        path="/league-manager/:leagueId"
        element={
          user ? (
            <ProtectedRoute minRole={ROLES.LEAGUE_MANAGER}>
              <LeagueManagerDashboard />
            </ProtectedRoute>
          ) : (
            <Navigate to="/login" />
          )
        }
      />
      
      {/* Team Manager Routes - Outside main layout */}
      <Route
        path="/team-manager"
        element={
          user ? (
            <ProtectedRoute minRole={ROLES.TEAM_MANAGER}>
              <TeamManagerDashboard />
            </ProtectedRoute>
          ) : (
            <Navigate to="/login" />
          )
        }
      />
      <Route
        path="/team-manager/:teamId"
        element={
          user ? (
            <ProtectedRoute minRole={ROLES.TEAM_MANAGER}>
              <TeamManagerDashboard />
            </ProtectedRoute>
          ) : (
            <Navigate to="/login" />
          )
        }
      />
      
      {/* Referee Dashboard Routes - Outside main layout */}
      <Route
        path="/referee-dashboard"
        element={
          user ? (
            <ProtectedRoute minRole={ROLES.REFEREE}>
              <RefereeDashboard />
            </ProtectedRoute>
          ) : (
            <Navigate to="/login" />
          )
        }
      />
      
      {/* Data Clerk Dashboard Routes - Outside main layout */}
      <Route
        path="/data-clerk"
        element={
          user ? (
            <ProtectedRoute minRole={ROLES.DATA_CLERK}>
              <DataClerkDashboard />
            </ProtectedRoute>
          ) : (
            <Navigate to="/login" />
          )
        }
      />
      
      {/* Viewer Dashboard Routes - No role restriction needed (lowest role) */}
      <Route
        path="/viewer"
        element={
          user ? (
            <ViewerDashboard />
          ) : (
            <Navigate to="/login" />
          )
        }
      />
      
      <Route path="/" element={user ? <Layout /> : <Navigate to="/login" />}>
        <Route index element={<Navigate to={defaultDashboard} />} />
        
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
        
        {/* Season Routes */}
        <Route path="seasons/:id" element={<SeasonDetails />} />
        <Route
          path="leagues/:leagueId/seasons/create"
          element={
            <ProtectedRoute permission="season:create">
              <SeasonForm />
            </ProtectedRoute>
          }
        />
        <Route
          path="seasons/:id/edit"
          element={
            <ProtectedRoute permission="season:update">
              <SeasonForm />
            </ProtectedRoute>
          }
        />

        {/* Division Routes */}
        <Route
          path="seasons/:seasonId/divisions/create"
          element={
            <ProtectedRoute permission="division:create">
              <DivisionForm />
            </ProtectedRoute>
          }
        />
        <Route
          path="divisions/:divisionId/edit"
          element={
            <ProtectedRoute permission="division:update">
              <DivisionForm />
            </ProtectedRoute>
          }
        />

        <Route path="teams" element={<Teams />} />
        <Route
          path="teams/new"
          element={
            <ProtectedRoute permission="team:create">
              <TeamForm />
            </ProtectedRoute>
          }
        />
        <Route
          path="teams/:id/edit"
          element={
            <ProtectedRoute permission="team:update">
              <TeamForm />
            </ProtectedRoute>
          }
        />
        <Route path="fixtures" element={<FixtureList />} />
        <Route path="fixtures/:id/result" element={<MatchResult />} />
        <Route path="standings/:divisionId" element={<StandingsTable />} />
        <Route path="statistics" element={<StatisticsDashboard />} />
        <Route path="referees" element={<RefereeManagement />} />
        <Route path="referees/:id" element={<RefereeProfile />} />
        <Route
          path="referees/available-fixtures"
          element={
            <ProtectedRoute minRole={ROLES.REFEREE}>
              <AvailableFixtures />
            </ProtectedRoute>
          }
        />
        <Route path="events" element={<Events />} />
        <Route path="search" element={<Search />} />
        <Route path="notifications" element={<NotificationCenter />} />
        <Route path="reports" element={<ReportsPage />} />
        <Route path="workflows" element={<WorkflowsPage />} />
        <Route path="communication" element={<CommunicationHub />} />
        <Route path="communication/messages" element={<MessageCenter />} />
        <Route path="communication/announcements" element={<AnnouncementBoard />} />
        <Route path="communication/issues" element={<IssueTracker />} />
        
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
