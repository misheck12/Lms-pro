# League Manager Dashboard - Complete Documentation

## Overview
The League Manager Dashboard provides comprehensive tools for day-to-day league operations management, including match scheduling, venue management, team communications, match day operations, standings updates, dispute resolution, and operational reporting.

## Access Control
- **Required Role**: LEAGUE_MANAGER (role value: 40) or higher
- **Protected Routes**: All endpoints require authentication and LEAGUE_MANAGER role
- **Audit Logging**: All operations are logged for accountability

## Features

### 1. Dashboard Overview
**Endpoint**: `GET /api/league-manager/:leagueId/dashboard`

Provides real-time operational overview:
- League and current season information
- Upcoming fixtures (next 7 days)
- Pending actions requiring attention:
  - Postponed fixtures needing rescheduling
  - Fixtures without assigned referees
  - Unverified match results
- Recent activity log (last 15 actions)

**Frontend Component**: `ManagerOverview.js`
- Color-coded pending action cards
- Upcoming fixtures list with referee status badges
- Activity timeline with user attribution
- Visual alerts for items needing attention

### 2. Match Scheduling & Rescheduling
**Endpoint**: `PUT /api/league-manager/fixtures/:fixtureId/reschedule`

Comprehensive fixture rescheduling:
- Change fixture date and time
- Update venue (optional)
- Provide reason for rescheduling
- Automatic notifications to teams and referee
- Reschedule history tracking
- Audit logging

**Request Body**:
```json
{
  "newDate": "2025-12-15T15:00:00Z",
  "reason": "Weather conditions",
  "venue": "Stadium Name (optional)"
}
```

**Frontend Component**: `MatchScheduling.js`
- Table view of all scheduled and postponed fixtures
- Date/time picker for new schedule
- Reason input (required)
- Venue update option
- Status chips for fixture states
- Automatic team and referee notifications

### 3. Venue Management
**Endpoint**: `GET /api/league-manager/:leagueId/venues`

Venue tracking and management:
- List all venues used in league
- Fixture count per venue
- Team home venue assignments
- Venue usage statistics

**Frontend Component**: `VenueManagement.js`
- Venue usage list with fixture counts
- Team home venue directory
- Visual venue statistics

### 4. Team Communications
**Endpoint**: `POST /api/league-manager/:leagueId/communications`

Broadcast communications system:
- Send to all teams
- Send to specific teams (multi-select)
- Send to all referees
- Priority levels (low, normal, high, urgent)
- Subject and message composition
- Automatic notification creation

**Request Body**:
```json
{
  "recipients": "all|teams|referees",
  "teamIds": ["teamId1", "teamId2"],
  "subject": "Important Update",
  "message": "Message content",
  "priority": "normal|high|urgent"
}
```

**Frontend Component**: `TeamCommunications.js`
- Recipient selector (all teams, specific teams, referees)
- Multi-select team picker
- Priority selector
- Subject and message fields
- Send confirmation with recipient count

### 5. Match Day Operations
**Endpoint**: `GET /api/league-manager/:leagueId/matchday`

Real-time match day readiness:
- Date selector for specific match days
- Fixture readiness checks:
  - Referee assigned
  - Venue confirmed
  - Teams confirmed
  - Lineup submitted
- Readiness percentage per fixture
- Summary statistics (total, ready, needs attention)

**Query Parameters**:
- `date`: Target date (default: today)

**Frontend Component**: `MatchDayOperations.js`
- Date picker for match day selection
- Summary cards (total, ready, needs attention)
- Fixture cards with readiness progress bars
- Visual checklist (referee, venue, teams, lineup)
- Color-coded readiness indicators

### 6. Standings Management
**Endpoint**: `PUT /api/league-manager/standings/:standingId`

Manual standings adjustments:
- Update match statistics (played, won, drawn, lost)
- Adjust goals (for, against)
- Modify points
- Apply point deductions
- Automatic goal difference calculation
- Audit logging of all changes

**Request Body**:
```json
{
  "played": 10,
  "won": 6,
  "drawn": 2,
  "lost": 2,
  "goalsFor": 18,
  "goalsAgainst": 10,
  "points": 20,
  "deductions": 0
}
```

**Frontend Component**: `StandingsManagement.js`
- Full standings table view
- Edit dialog for manual adjustments
- All statistics editable
- Warning about manual changes
- Audit trail maintained

### 7. Dispute Management
**Endpoints**:
- `GET /api/league-manager/:leagueId/disputes` - List disputes
- `POST /api/league-manager/:leagueId/disputes` - Create dispute
- `PUT /api/league-manager/disputes/:fixtureId/:disputeId` - Resolve dispute

Comprehensive dispute handling:
- Create disputes for fixtures
- Dispute types (result, conduct, eligibility, etc.)
- Track dispute status (pending, resolved, rejected)
- Resolution documentation
- Automatic notifications to involved parties
- Dispute history per fixture

**Create Dispute Body**:
```json
{
  "fixtureId": "fixture_id",
  "type": "result|conduct|eligibility",
  "description": "Dispute details",
  "reportedBy": "user_id"
}
```

**Resolve Dispute Body**:
```json
{
  "resolution": "Resolution details",
  "status": "resolved|rejected"
}
```

**Frontend Component**: `DisputeManagement.js`
- Tabbed view (Pending, Resolved, All)
- Dispute table with fixture details
- Create dispute dialog
- Resolve dispute dialog with status selection
- Resolution history tracking

### 8. Operational Reports
**Endpoint**: `GET /api/league-manager/:leagueId/reports/operational`

Comprehensive operational analytics:
- Fixture statistics (total, completed, postponed, completion rate)
- Referee assignment rate
- Result verification rate
- Dispute statistics (total, resolved, pending, resolution rate)
- Communication count
- Date range filtering

**Query Parameters**:
- `startDate`: Report start date (optional)
- `endDate`: Report end date (optional)

**Frontend Component**: `OperationalReports.js`
- Date range selector
- Generate report button
- Export to JSON functionality
- Visual statistics cards
- Progress bars for rates
- Color-coded metrics

## Backend Implementation

### Controller
**File**: `backend/controllers/leagueManagerController.js`

10 controller functions:
1. `getDashboardOverview` - Dashboard statistics and pending actions
2. `rescheduleFixture` - Reschedule fixture with notifications
3. `getVenues` - Venue usage and team assignments
4. `sendCommunication` - Broadcast messages to teams/referees
5. `getMatchDayOperations` - Match day readiness checks
6. `updateStandings` - Manual standings adjustments
7. `createDispute` - Create new dispute
8. `getDisputes` - List all disputes with filtering
9. `resolveDispute` - Resolve dispute with notification
10. `getOperationalReports` - Generate operational analytics

### Routes
**File**: `backend/routes/leagueManager.js`

All routes protected with:
- `protect` middleware (authentication)
- `requireRole(ROLES.LEAGUE_MANAGER)` middleware

**Route List**:
```
GET    /api/league-manager/:leagueId/dashboard
PUT    /api/league-manager/fixtures/:fixtureId/reschedule
GET    /api/league-manager/:leagueId/venues
POST   /api/league-manager/:leagueId/communications
GET    /api/league-manager/:leagueId/matchday
PUT    /api/league-manager/standings/:standingId
GET    /api/league-manager/:leagueId/disputes
POST   /api/league-manager/:leagueId/disputes
PUT    /api/league-manager/disputes/:fixtureId/:disputeId
GET    /api/league-manager/:leagueId/reports/operational
```

### Server Configuration
**File**: `backend/server.js`

Routes registered:
```javascript
app.use('/api/league-manager', require('./routes/leagueManager'));
```

## Frontend Implementation

### Main Dashboard
**File**: `frontend/src/pages/league-manager/LeagueManagerDashboard.js`

Features:
- League selector dropdown
- 8-tab interface
- Role-based access control
- Responsive design
- Error handling and loading states

**Tabs**:
1. Overview - Dashboard and pending actions
2. Scheduling - Match rescheduling
3. Venues - Venue management
4. Communications - Team messaging
5. Match Day - Match day operations
6. Standings - Manual standings updates
7. Disputes - Dispute management
8. Reports - Operational analytics

### Component Files
**Directory**: `frontend/src/pages/league-manager/components/`

8 component files:
1. `ManagerOverview.js` - Dashboard overview
2. `MatchScheduling.js` - Fixture rescheduling
3. `VenueManagement.js` - Venue tracking
4. `TeamCommunications.js` - Communication system
5. `MatchDayOperations.js` - Match day readiness
6. `StandingsManagement.js` - Standings editor
7. `DisputeManagement.js` - Dispute resolution
8. `OperationalReports.js` - Analytics and reports

### Routing
**File**: `frontend/src/App.js`

Routes added:
```javascript
<Route path="league-manager" element={<ProtectedRoute minRole={ROLES.LEAGUE_MANAGER}><LeagueManagerDashboard /></ProtectedRoute>} />
<Route path="league-manager/:leagueId" element={<ProtectedRoute minRole={ROLES.LEAGUE_MANAGER}><LeagueManagerDashboard /></ProtectedRoute>} />
```

### Navigation
**File**: `frontend/src/components/DashboardHeader.js`

Menu item added:
```javascript
{ label: 'League Operations', icon: <AdminIcon />, path: '/league-manager', roles: [ROLES.LEAGUE_MANAGER] }
```

## Usage Examples

### Rescheduling a Fixture
1. Navigate to League Operations → Scheduling tab
2. Find fixture in table
3. Click reschedule icon
4. Select new date/time
5. Optionally update venue
6. Provide reason (required)
7. Click "Reschedule"
8. Teams and referee automatically notified

### Sending Team Communication
1. Go to Communications tab
2. Select recipients (all teams, specific teams, or referees)
3. If specific teams, select from multi-select dropdown
4. Choose priority level
5. Enter subject and message
6. Click "Send Communication"
7. Notifications created for all recipients

### Managing Match Day
1. Go to Match Day tab
2. Select date using date picker
3. View readiness summary
4. Review each fixture's checklist
5. Address items marked with red X
6. Monitor progress bars for readiness

### Resolving Disputes
1. Navigate to Disputes tab
2. View pending disputes
3. Click "Resolve" on dispute
4. Select resolution status (resolved/rejected)
5. Enter resolution details
6. Click "Submit Resolution"
7. Reporter automatically notified

### Generating Reports
1. Go to Reports tab
2. Optionally select date range
3. Click "Generate Report"
4. Review statistics and metrics
5. Click "Export" to download JSON

## Notification System

### Automatic Notifications Sent

1. **Fixture Rescheduled**
   - Recipients: Home team manager, away team manager, referee
   - Priority: High
   - Content: New date, time, reason

2. **Communication Broadcast**
   - Recipients: Selected teams/referees
   - Priority: As specified
   - Content: Subject and message

3. **Dispute Created**
   - Recipients: League admins
   - Priority: High
   - Content: Dispute type and fixture

4. **Dispute Resolved**
   - Recipients: Dispute reporter
   - Priority: Normal
   - Content: Resolution details

## Audit Logging

All operations logged with:
- User ID
- Action type
- Entity type and ID
- Description
- IP address
- User agent
- Metadata (old/new values, reasons, etc.)
- Timestamp
- Status (success/failure)

**Logged Actions**:
- `fixture_rescheduled`
- `communication_sent`
- `standing_updated`
- `dispute_created`
- `dispute_resolved`

## Security Features

1. **Role-Based Access Control**
   - All routes require LEAGUE_MANAGER role (40) or higher
   - Frontend components use ProtectedRoute wrapper
   - Permission checks on both frontend and backend

2. **Audit Trail**
   - All administrative actions logged
   - User attribution for all changes
   - IP and user agent tracking
   - Metadata preservation

3. **Input Validation**
   - Required fields enforced
   - Date validation
   - Reason required for rescheduling
   - Resolution required for disputes

4. **Notification System**
   - Automatic stakeholder notifications
   - Priority-based delivery
   - Related entity linking

## Data Models

### Fixture Enhancements
```javascript
{
  rescheduleHistory: [{
    oldDate: Date,
    newDate: Date,
    reason: String,
    rescheduledBy: ObjectId,
    rescheduledAt: Date
  }],
  disputes: [{
    type: String,
    description: String,
    reportedBy: ObjectId,
    reportedAt: Date,
    status: String,
    resolution: String,
    resolvedBy: ObjectId,
    resolvedAt: Date
  }]
}
```

## Performance Considerations

1. **Pagination**
   - Fixture lists use pagination where applicable
   - Configurable page sizes
   - Efficient database queries

2. **Aggregation**
   - MongoDB aggregation for venue statistics
   - Optimized dispute queries
   - Efficient report generation

3. **Caching**
   - Dashboard overview cached where appropriate
   - Venue lists cached
   - Report data cached

## Error Handling

1. **Backend**
   - Try-catch blocks on all endpoints
   - Proper HTTP status codes
   - Descriptive error messages
   - Error logging

2. **Frontend**
   - Loading states for all async operations
   - Error alerts with dismiss option
   - Success confirmations
   - Form validation

## Future Enhancements

### High Priority
1. Real-time notifications via WebSocket
2. Bulk fixture rescheduling
3. Email integration for communications
4. SMS notifications for urgent items
5. Mobile app support

### Medium Priority
1. Advanced dispute workflow
2. Automated referee assignment suggestions
3. Weather integration for rescheduling
4. Venue availability calendar
5. Team confirmation system

### Low Priority
1. Historical trend analysis
2. Predictive analytics for disputes
3. Communication templates
4. Automated report scheduling
5. Integration with external systems

## Troubleshooting

### Common Issues

1. **"No leagues available" message**
   - Verify user has LEAGUE_MANAGER role
   - Check leagues exist in database
   - Ensure user is assigned to leagues

2. **Reschedule notifications not sent**
   - Verify team managers are set
   - Check referee is assigned
   - Review notification model

3. **Disputes not appearing**
   - Check fixture has disputes array
   - Verify dispute status filter
   - Review query parameters

4. **Reports showing zero data**
   - Verify date range
   - Check fixtures exist in period
   - Review aggregation queries

## API Response Examples

### Dashboard Overview
```json
{
  "success": true,
  "data": {
    "league": { "_id": "...", "name": "Premier League" },
    "currentSeason": { "_id": "...", "name": "2024-25", "status": "active" },
    "upcomingFixtures": [...],
    "pendingActions": {
      "reschedules": 2,
      "needsReferee": 5,
      "unverifiedResults": 3
    },
    "recentActivity": [...]
  }
}
```

### Match Day Operations
```json
{
  "success": true,
  "data": {
    "date": "2025-12-04",
    "fixtures": [{
      "homeTeam": {...},
      "awayTeam": {...},
      "readiness": {
        "checks": {
          "hasReferee": true,
          "hasVenue": true,
          "teamsConfirmed": true,
          "lineupSubmitted": false
        },
        "percentage": 75,
        "ready": false
      }
    }],
    "summary": {
      "total": 10,
      "ready": 7,
      "needsAttention": 3
    }
  }
}
```

### Operational Report
```json
{
  "success": true,
  "data": {
    "period": { "startDate": "2025-01-01", "endDate": "2025-12-31" },
    "fixtures": {
      "total": 380,
      "completed": 250,
      "postponed": 10,
      "completionRate": "65.79"
    },
    "referees": {
      "assignmentRate": "95.00",
      "assigned": 361,
      "unassigned": 19
    },
    "results": {
      "verificationRate": "92.00",
      "verified": 230,
      "pending": 20
    },
    "disputes": {
      "total": 15,
      "resolved": 12,
      "pending": 3,
      "resolutionRate": "80.00"
    },
    "communications": {
      "sent": 45
    }
  }
}
```

## Files Created

### Backend (2 files)
1. `backend/controllers/leagueManagerController.js` - Business logic (10 functions)
2. `backend/routes/leagueManager.js` - API routes

### Frontend (9 files)
1. `frontend/src/pages/league-manager/LeagueManagerDashboard.js` - Main dashboard
2. `frontend/src/pages/league-manager/components/ManagerOverview.js` - Overview tab
3. `frontend/src/pages/league-manager/components/MatchScheduling.js` - Scheduling tab
4. `frontend/src/pages/league-manager/components/VenueManagement.js` - Venues tab
5. `frontend/src/pages/league-manager/components/TeamCommunications.js` - Communications tab
6. `frontend/src/pages/league-manager/components/MatchDayOperations.js` - Match day tab
7. `frontend/src/pages/league-manager/components/StandingsManagement.js` - Standings tab
8. `frontend/src/pages/league-manager/components/DisputeManagement.js` - Disputes tab
9. `frontend/src/pages/league-manager/components/OperationalReports.js` - Reports tab

### Modified Files (3 files)
1. `backend/server.js` - Added league manager routes
2. `frontend/src/App.js` - Added league manager routes
3. `frontend/src/components/DashboardHeader.js` - Added navigation link

## Dependencies

### Backend
- express
- mongoose
- All existing project dependencies

### Frontend
- react
- react-router-dom
- @mui/material
- @mui/icons-material
- @mui/x-date-pickers (for date/time picker)
- axios
- date-fns (for date adapter)
- All existing project dependencies

## Installation Notes

### Additional Frontend Dependencies
```bash
cd frontend
npm install @mui/x-date-pickers date-fns
```

## Conclusion

The League Manager Dashboard provides comprehensive tools for day-to-day league operations. It streamlines match scheduling, venue management, team communications, match day operations, standings management, dispute resolution, and operational reporting.

All features include proper error handling, audit logging, and automatic notifications to keep all stakeholders informed.

**Status**: Production-ready
**Next Steps**: Testing, user training, and feedback collection
