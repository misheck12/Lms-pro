# League Admin Dashboard - Quick Reference

## Access
- **URL**: `/league-admin` or `/league-admin/:leagueId`
- **Required Role**: LEAGUE_ADMIN (60) or higher
- **Navigation**: Main menu → "League Admin"

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/league-admin/:leagueId/overview` | League statistics and activity |
| GET | `/api/league-admin/:leagueId/teams` | Paginated team list with filters |
| GET | `/api/league-admin/:leagueId/referees` | Referee list with assignments |
| POST | `/api/league-admin/:leagueId/referees/assign` | Assign referee to league |
| GET | `/api/league-admin/:leagueId/financial` | Financial summary |
| GET | `/api/league-admin/:leagueId/reports` | Generate reports |
| GET | `/api/league-admin/:leagueId/schedule` | Fixture schedule |
| PUT | `/api/league-admin/:leagueId/settings` | Update league settings |

## Dashboard Tabs

### 1. Overview
- League info and current season
- Statistics cards (teams, fixtures, referees, divisions)
- Recent seasons list
- Activity timeline

### 2. Teams
- Search and filter teams
- Filter by division and status
- Pagination controls
- Quick view/edit actions

### 3. Schedule
- Season selector
- Fixtures by division (expandable)
- Fixtures by round (expandable)
- Status indicators

### 4. Referees
- Referee table with ratings
- License information
- Assignment statistics
- Assign referee dialog

### 5. Financial
- Revenue/expense/balance cards
- Breakdown with progress bars
- Transaction history
- Currency formatting

### 6. Reports
- Report type selector (overview, attendance, disciplinary)
- Dynamic report display
- Export to JSON
- Generation timestamp

### 7. Settings
- Basic information form
- Match settings (points, duration, substitutions)
- Team settings (max teams, players)
- Save with validation

## Common Tasks

### View League Statistics
1. Navigate to League Admin
2. Select league from dropdown
3. View Overview tab

### Manage Teams
1. Go to Teams tab
2. Use search/filters
3. Click view/edit icons

### Assign Referee
1. Go to Referees tab
2. Click "Assign Referee"
3. Select referee and divisions
4. Click "Assign"

### Generate Report
1. Go to Reports tab
2. Select report type
3. Click "Export" to download

### Update Settings
1. Go to Settings tab
2. Modify fields
3. Click "Save Settings"

## Query Parameters

### Teams Endpoint
- `page`: Page number (default: 1)
- `limit`: Items per page (default: 20)
- `search`: Search term
- `status`: active/inactive
- `divisionId`: Filter by division

### Schedule Endpoint
- `seasonId`: Filter by season

### Reports Endpoint
- `reportType`: overview/attendance/disciplinary

## Components

### Main Component
- `LeagueAdminDashboard.js` - Main dashboard with tabs

### Sub-Components
- `LeagueOverview.js` - Statistics and activity
- `LeagueTeamManagement.js` - Team management
- `LeagueScheduleConfig.js` - Schedule viewer
- `LeagueRefereeManagement.js` - Referee management
- `LeagueFinancial.js` - Financial dashboard
- `LeagueReports.js` - Report generation
- `LeagueSettings.js` - Settings form

## Default Settings

### Match Settings
- Points for Win: 3
- Points for Draw: 1
- Points for Loss: 0
- Match Duration: 90 minutes
- Max Substitutions: 5

### Team Settings
- Max Teams per Division: 20
- Min Players per Team: 11
- Max Players per Team: 25

## Security
- All routes require authentication
- LEAGUE_ADMIN role required
- Audit logging enabled
- Input validation on all forms

## Files

### Backend
- `backend/routes/leagueAdmin.js`
- `backend/controllers/leagueAdminController.js`

### Frontend
- `frontend/src/pages/league-admin/LeagueAdminDashboard.js`
- `frontend/src/pages/league-admin/components/*.js` (7 files)

### Modified
- `backend/server.js`
- `frontend/src/App.js`
- `frontend/src/components/DashboardHeader.js`
