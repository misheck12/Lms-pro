# League Administration Dashboard

## Overview
The League Administration Dashboard provides comprehensive tools for league administrators to manage all aspects of their football leagues, including teams, schedules, referees, finances, and reporting.

## Access Control
- **Required Role**: LEAGUE_ADMIN (role value: 60) or higher
- **Protected Routes**: All league admin endpoints require authentication and LEAGUE_ADMIN role
- **Audit Logging**: All administrative actions are logged for security and compliance

## Features

### 1. League Overview
**Endpoint**: `GET /api/league-admin/:leagueId/overview`

Provides comprehensive league statistics and recent activity:
- League information and current season status
- Team statistics (total, active)
- Fixture statistics (total, completed, upcoming, completion rate)
- Referee statistics (total, active)
- Division and season counts
- Recent seasons list (last 5)
- Recent activity log (last 10 actions)

**Frontend Component**: `LeagueOverview.js`
- Visual statistics cards with icons
- Current season display with status chip
- Recent seasons list with status indicators
- Activity timeline with user attribution

### 2. Team Management
**Endpoint**: `GET /api/league-admin/:leagueId/teams`

Manage all teams within the league:
- Paginated team listing
- Search by team name or short name
- Filter by status (active/inactive)
- Filter by division
- View team details (name, division, manager, player count)
- Quick actions (view, edit)

**Query Parameters**:
- `page`: Page number (default: 1)
- `limit`: Items per page (default: 20)
- `search`: Search term for team name
- `status`: Filter by active/inactive
- `divisionId`: Filter by division

**Frontend Component**: `LeagueTeamManagement.js`
- Searchable and filterable table
- Pagination controls
- Status chips (active/inactive)
- Quick navigation to team details and edit pages

### 3. Schedule Configuration
**Endpoint**: `GET /api/league-admin/:leagueId/schedule`

View and manage league fixtures:
- Season selector
- Fixtures grouped by division
- Fixtures grouped by round
- Fixture details (teams, date, referee, status)
- Statistics (total fixtures, divisions, rounds)

**Query Parameters**:
- `seasonId`: Filter fixtures by season

**Frontend Component**: `LeagueScheduleConfig.js`
- Season dropdown selector
- Summary statistics cards
- Expandable accordions for divisions and rounds
- Status-coded fixture chips
- Referee assignment display

### 4. Referee Management
**Endpoint**: `GET /api/league-admin/:leagueId/referees`
**Endpoint**: `POST /api/league-admin/:leagueId/referees/assign`

Manage referee assignments:
- List all referees assigned to league
- View referee profiles and statistics
- License information display
- Performance ratings (5-star system)
- Assignment counts (total, completed)
- Assign new referees to league
- Assign referees to specific divisions

**Frontend Component**: `LeagueRefereeManagement.js`
- Referee table with license and rating info
- Assignment statistics
- Assign referee dialog with division selection
- Multi-select for division assignment
- Status indicators

### 5. Financial Management
**Endpoint**: `GET /api/league-admin/:leagueId/financial`

Track league finances:
- Revenue breakdown (registration fees, sponsorships, ticket sales, merchandise)
- Expense breakdown (venue costs, referee payments, equipment, marketing, administration)
- Net balance calculation
- Profit margin percentage
- Recent transactions list
- Visual progress bars for category percentages

**Frontend Component**: `LeagueFinancial.js`
- Color-coded summary cards (revenue, expenses, balance)
- Revenue and expense breakdown with progress bars
- Transaction history table
- Currency formatting
- Percentage calculations

**Note**: Currently uses mock data. In production, integrate with a Financial/Transaction model.

### 6. Reports & Analytics
**Endpoint**: `GET /api/league-admin/:leagueId/reports`

Generate comprehensive league reports:

**Report Types**:
1. **Overview Report**
   - Top 5 teams standings
   - Top 5 goal scorers
   - Match statistics (total matches, goals, average goals per match)

2. **Attendance Report**
   - Total attendance across all matches
   - Average attendance per match
   - Maximum attendance recorded
   - Number of matches tracked

3. **Disciplinary Report**
   - Total yellow cards
   - Total red cards

**Query Parameters**:
- `reportType`: Type of report (overview, attendance, disciplinary)

**Frontend Component**: `LeagueReports.js`
- Report type selector
- Export functionality (JSON format)
- Dynamic report rendering based on type
- Visual statistics cards
- Data tables for detailed information
- Generation timestamp display

### 7. League Settings
**Endpoint**: `PUT /api/league-admin/:leagueId/settings`

Configure league rules and settings:

**Basic Information**:
- League name
- Description
- Country and region
- Contact email
- Website
- Active status toggle

**Match Settings**:
- Points for win (default: 3)
- Points for draw (default: 1)
- Points for loss (default: 0)
- Match duration in minutes (default: 90)
- Maximum substitutions (default: 5)

**Team Settings**:
- Maximum teams per division (default: 20)
- Minimum players per team (default: 11)
- Maximum players per team (default: 25)

**Frontend Component**: `LeagueSettings.js`
- Form with validation
- Grouped settings sections
- Number inputs with min/max constraints
- Switch for active status
- Save button with loading state
- Success/error notifications

## Main Dashboard Component

**Component**: `LeagueAdminDashboard.js`

Features:
- League selector dropdown (for admins managing multiple leagues)
- 7-tab interface for all features
- Role-based access control
- Responsive design
- Error handling and loading states
- Auto-selects active season when available

**Tabs**:
1. Overview - League statistics and activity
2. Teams - Team management and filtering
3. Schedule - Fixture configuration and viewing
4. Referees - Referee assignment and management
5. Financial - Revenue, expenses, and transactions
6. Reports - Analytics and data export
7. Settings - League configuration

## Backend Implementation

### Controller
**File**: `backend/controllers/leagueAdminController.js`

8 controller functions:
1. `getLeagueOverview` - Comprehensive league statistics
2. `getLeagueTeams` - Paginated team listing with filters
3. `getLeagueReferees` - Referee list with assignment counts
4. `getLeagueFinancial` - Financial summary and transactions
5. `getLeagueReports` - Generate various report types
6. `updateLeagueSettings` - Update league configuration
7. `assignRefereeToLeague` - Assign referee with division selection
8. `getLeagueSchedule` - Fixture schedule by division and round

### Routes
**File**: `backend/routes/leagueAdmin.js`

All routes:
- Require authentication (`protect` middleware)
- Require LEAGUE_ADMIN role or higher (`requireRole` middleware)
- Follow RESTful conventions
- Include proper error handling

**Route List**:
```
GET    /api/league-admin/:leagueId/overview
GET    /api/league-admin/:leagueId/teams
GET    /api/league-admin/:leagueId/referees
POST   /api/league-admin/:leagueId/referees/assign
GET    /api/league-admin/:leagueId/financial
GET    /api/league-admin/:leagueId/reports
GET    /api/league-admin/:leagueId/schedule
PUT    /api/league-admin/:leagueId/settings
```

### Server Configuration
**File**: `backend/server.js`

League admin routes registered:
```javascript
app.use('/api/league-admin', require('./routes/leagueAdmin'));
```

## Frontend Implementation

### Main Dashboard
**File**: `frontend/src/pages/league-admin/LeagueAdminDashboard.js`

Features:
- League selector for multi-league management
- Tab-based navigation
- Role verification
- Responsive layout
- Error handling

### Component Files
**Directory**: `frontend/src/pages/league-admin/components/`

7 component files:
1. `LeagueOverview.js` - Statistics and activity display
2. `LeagueTeamManagement.js` - Team table with filters
3. `LeagueScheduleConfig.js` - Fixture schedule viewer
4. `LeagueRefereeManagement.js` - Referee assignment interface
5. `LeagueFinancial.js` - Financial dashboard
6. `LeagueReports.js` - Report generation and export
7. `LeagueSettings.js` - Settings configuration form

### Routing
**File**: `frontend/src/App.js`

Routes added:
```javascript
<Route path="league-admin" element={<ProtectedRoute minRole={ROLES.LEAGUE_ADMIN}><LeagueAdminDashboard /></ProtectedRoute>} />
<Route path="league-admin/:leagueId" element={<ProtectedRoute minRole={ROLES.LEAGUE_ADMIN}><LeagueAdminDashboard /></ProtectedRoute>} />
```

### Navigation
**File**: `frontend/src/components/DashboardHeader.js`

Menu item added:
```javascript
{ label: 'League Admin', icon: <AdminIcon />, path: '/league-admin', roles: [ROLES.LEAGUE_ADMIN] }
```

## Usage Examples

### Accessing the Dashboard
1. Log in as a user with LEAGUE_ADMIN role or higher
2. Navigate to "League Admin" from the main menu
3. Select a league from the dropdown (if managing multiple leagues)
4. Use tabs to access different management features

### Managing Teams
1. Go to "Teams" tab
2. Use search to find specific teams
3. Filter by division or status
4. Click view/edit icons for team details

### Assigning Referees
1. Go to "Referees" tab
2. Click "Assign Referee" button
3. Select referee from dropdown
4. Optionally select divisions
5. Click "Assign" to complete

### Generating Reports
1. Go to "Reports" tab
2. Select report type from dropdown
3. View generated report
4. Click "Export" to download JSON

### Updating Settings
1. Go to "Settings" tab
2. Modify league information or rules
3. Click "Save Settings"
4. Changes are logged in audit trail

## Security Features

1. **Role-Based Access Control**
   - All routes protected by LEAGUE_ADMIN role requirement
   - Frontend components use ProtectedRoute wrapper
   - Permission checks on both frontend and backend

2. **Audit Logging**
   - Settings updates logged with user, timestamp, IP
   - Referee assignments logged
   - All administrative actions tracked

3. **Input Validation**
   - Schema-level validation on models
   - Frontend form validation
   - Backend parameter validation

4. **Data Protection**
   - Only allowed fields can be updated
   - Sensitive data filtered in responses
   - Proper error messages without data leakage

## Performance Considerations

1. **Pagination**
   - Team listing uses pagination (default 20 per page)
   - Configurable page size
   - Efficient database queries

2. **Filtering**
   - Server-side filtering for teams
   - Index-optimized queries
   - Reduced data transfer

3. **Aggregation**
   - Efficient MongoDB aggregation pipelines
   - Cached statistics where appropriate
   - Optimized referee assignment counts

## Future Enhancements

1. **Financial Integration**
   - Connect to real financial/transaction model
   - Payment processing integration
   - Invoice generation
   - Financial reports (PDF, Excel)

2. **Advanced Reports**
   - Custom report builder
   - Scheduled report generation
   - Email report delivery
   - More export formats (CSV, PDF, Excel)

3. **Real-time Updates**
   - WebSocket integration for live statistics
   - Real-time fixture updates
   - Live notification system

4. **Bulk Operations**
   - Bulk team import/export
   - Bulk referee assignment
   - Batch fixture updates

5. **Enhanced Analytics**
   - Trend analysis charts
   - Predictive analytics
   - Performance comparisons
   - Historical data visualization

## Troubleshooting

### Common Issues

1. **"No leagues available" message**
   - Ensure leagues exist in database
   - Verify user has LEAGUE_ADMIN role
   - Check league isActive status

2. **Empty referee list**
   - Verify referees are assigned to league
   - Check referee role (should be 30)
   - Ensure referees have isActive: true

3. **Financial data not loading**
   - Currently uses mock data
   - Implement Financial model for real data
   - Check API endpoint response

4. **Settings not saving**
   - Verify LEAGUE_ADMIN role
   - Check required fields (name, country)
   - Review validation errors in console

## API Response Examples

### League Overview Response
```json
{
  "success": true,
  "data": {
    "league": { "_id": "...", "name": "Premier League", ... },
    "currentSeason": { "_id": "...", "name": "2024-25", "status": "active" },
    "stats": {
      "teams": { "total": 20, "active": 20 },
      "divisions": { "total": 1 },
      "fixtures": { "total": 380, "completed": 150, "upcoming": 230, "completionRate": "39.47" },
      "referees": { "total": 15, "active": 15 },
      "seasons": { "total": 5, "current": 1 }
    },
    "recentSeasons": [...],
    "recentActivity": [...]
  }
}
```

### Team List Response
```json
{
  "success": true,
  "data": [...teams...],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 45,
    "pages": 3
  }
}
```

## Files Created

### Backend
1. `backend/routes/leagueAdmin.js` - API routes
2. `backend/controllers/leagueAdminController.js` - Business logic (already existed)

### Frontend
1. `frontend/src/pages/league-admin/LeagueAdminDashboard.js` - Main dashboard
2. `frontend/src/pages/league-admin/components/LeagueOverview.js` - Overview tab
3. `frontend/src/pages/league-admin/components/LeagueTeamManagement.js` - Teams tab
4. `frontend/src/pages/league-admin/components/LeagueScheduleConfig.js` - Schedule tab
5. `frontend/src/pages/league-admin/components/LeagueRefereeManagement.js` - Referees tab
6. `frontend/src/pages/league-admin/components/LeagueFinancial.js` - Financial tab
7. `frontend/src/pages/league-admin/components/LeagueReports.js` - Reports tab
8. `frontend/src/pages/league-admin/components/LeagueSettings.js` - Settings tab

### Documentation
1. `LEAGUE_ADMIN_DASHBOARD.md` - This file

### Modified Files
1. `backend/server.js` - Added league admin routes
2. `frontend/src/App.js` - Added league admin routes
3. `frontend/src/components/DashboardHeader.js` - Added navigation link

## Total Implementation
- **Backend**: 1 controller (8 functions), 1 routes file
- **Frontend**: 1 main component, 7 sub-components
- **Routes**: 8 API endpoints, 2 frontend routes
- **Documentation**: 1 comprehensive guide
