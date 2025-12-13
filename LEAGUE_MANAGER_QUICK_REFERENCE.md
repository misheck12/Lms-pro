# League Manager Dashboard - Quick Reference

## Access
- **URL**: `/league-manager` or `/league-manager/:leagueId`
- **Required Role**: LEAGUE_MANAGER (40) or higher
- **Navigation**: Main menu → "League Operations"

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/league-manager/:leagueId/dashboard` | Dashboard overview |
| PUT | `/api/league-manager/fixtures/:fixtureId/reschedule` | Reschedule fixture |
| GET | `/api/league-manager/:leagueId/venues` | Get venues |
| POST | `/api/league-manager/:leagueId/communications` | Send communication |
| GET | `/api/league-manager/:leagueId/matchday` | Match day operations |
| PUT | `/api/league-manager/standings/:standingId` | Update standings |
| GET | `/api/league-manager/:leagueId/disputes` | List disputes |
| POST | `/api/league-manager/:leagueId/disputes` | Create dispute |
| PUT | `/api/league-manager/disputes/:fixtureId/:disputeId` | Resolve dispute |
| GET | `/api/league-manager/:leagueId/reports/operational` | Operational report |

## Dashboard Tabs

### 1. Overview
- Pending actions (reschedules, missing referees, unverified results)
- Upcoming fixtures (next 7 days)
- Recent activity log

### 2. Scheduling
- View all scheduled/postponed fixtures
- Reschedule with date picker
- Update venue
- Provide reason (required)
- Auto-notify teams and referee

### 3. Venues
- Venue usage statistics
- Team home venues
- Fixture counts per venue

### 4. Communications
- Send to all teams, specific teams, or referees
- Priority levels (low, normal, high, urgent)
- Subject and message
- Recipient count confirmation

### 5. Match Day
- Date selector
- Readiness checks (referee, venue, teams, lineup)
- Progress bars per fixture
- Summary statistics

### 6. Standings
- View full standings table
- Manual adjustments (use with caution)
- Edit all statistics
- Audit trail maintained

### 7. Disputes
- Tabbed view (Pending, Resolved, All)
- Create new disputes
- Resolve with status selection
- Automatic notifications

### 8. Reports
- Date range selector
- Fixture, referee, result, dispute statistics
- Export to JSON
- Visual progress bars

## Common Tasks

### Reschedule a Fixture
1. Go to Scheduling tab
2. Click reschedule icon on fixture
3. Select new date/time
4. Optionally update venue
5. Enter reason
6. Click "Reschedule"

### Send Communication
1. Go to Communications tab
2. Select recipients
3. Choose priority
4. Enter subject and message
5. Click "Send Communication"

### Check Match Day Readiness
1. Go to Match Day tab
2. Select date
3. Review readiness percentages
4. Address items with red X

### Resolve Dispute
1. Go to Disputes tab
2. Click "Resolve" on pending dispute
3. Select status (resolved/rejected)
4. Enter resolution details
5. Click "Submit Resolution"

### Generate Report
1. Go to Reports tab
2. Select date range (optional)
3. Click "Generate Report"
4. Click "Export" to download

## Pending Actions

### Postponed Fixtures
- Fixtures with status "postponed"
- Need rescheduling
- Shown in warning card

### Missing Referees
- Scheduled fixtures without referee
- Future fixtures only
- Shown in error card

### Unverified Results
- Completed fixtures
- Results not verified
- Shown in info card

## Notification Types

| Action | Recipients | Priority |
|--------|-----------|----------|
| Fixture Rescheduled | Teams, Referee | High |
| Communication | Selected | As specified |
| Dispute Created | League Admins | High |
| Dispute Resolved | Reporter | Normal |

## Components

### Main Component
- `LeagueManagerDashboard.js` - Main dashboard with 8 tabs

### Sub-Components
- `ManagerOverview.js` - Dashboard overview
- `MatchScheduling.js` - Fixture rescheduling
- `VenueManagement.js` - Venue tracking
- `TeamCommunications.js` - Communication system
- `MatchDayOperations.js` - Match day readiness
- `StandingsManagement.js` - Standings editor
- `DisputeManagement.js` - Dispute resolution
- `OperationalReports.js` - Analytics

## Readiness Checks

Match day fixtures checked for:
- ✓ Referee assigned
- ✓ Venue confirmed
- ✓ Teams confirmed
- ✓ Lineup submitted

Percentage = (Completed checks / Total checks) × 100

## Dispute Types

Common dispute types:
- Result dispute
- Conduct dispute
- Eligibility dispute
- Rule violation
- Other

## Communication Recipients

- **All Teams**: All team managers in league
- **Specific Teams**: Selected teams only
- **All Referees**: All referees assigned to league

## Priority Levels

- **Low**: General information
- **Normal**: Standard updates
- **High**: Important notices
- **Urgent**: Critical alerts

## Report Metrics

### Fixtures
- Total, completed, postponed
- Completion rate (%)

### Referees
- Assignment rate (%)
- Assigned, unassigned counts

### Results
- Verification rate (%)
- Verified, pending counts

### Disputes
- Total, resolved, pending
- Resolution rate (%)

### Communications
- Total sent

## Security

- All routes require authentication
- LEAGUE_MANAGER role required
- Audit logging enabled
- Notifications automatic

## Files

### Backend
- `backend/controllers/leagueManagerController.js`
- `backend/routes/leagueManager.js`

### Frontend
- `frontend/src/pages/league-manager/LeagueManagerDashboard.js`
- `frontend/src/pages/league-manager/components/*.js` (8 files)

### Modified
- `backend/server.js`
- `frontend/src/App.js`
- `frontend/src/components/DashboardHeader.js`

## Additional Dependencies

```bash
npm install @mui/x-date-pickers date-fns
```

## Tips

1. **Rescheduling**: Always provide clear reason for audit trail
2. **Communications**: Use appropriate priority levels
3. **Match Day**: Check readiness day before matches
4. **Standings**: Manual updates should be rare and documented
5. **Disputes**: Resolve promptly to maintain league integrity
6. **Reports**: Use date ranges for specific period analysis
