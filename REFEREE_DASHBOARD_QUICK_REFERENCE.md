# Referee Dashboard - Quick Reference

## API Endpoints

### Overview
```
GET /api/referee-dashboard/overview
Auth: REFEREE+
Returns: profile, upcoming fixtures, recent completed, statistics, notifications
```

### Calendar
```
GET /api/referee-dashboard/calendar?startDate=&endDate=
Auth: REFEREE+
Returns: Assigned fixtures in date range
```

### Submit Result
```
POST /api/referee-dashboard/fixtures/:fixtureId/result
Auth: REFEREE+
Body: { homeScore, awayScore, halfTimeHomeScore, halfTimeAwayScore, events, notes }
```

### Update Availability
```
PUT /api/referee-dashboard/availability
Auth: REFEREE+
Body: { weeklyAvailability, unavailableDates }
```

### Get Feedback
```
GET /api/referee-dashboard/feedback
Auth: REFEREE+
Returns: performance stats, ratings
```

### Get Payments
```
GET /api/referee-dashboard/payments
Auth: REFEREE+
Returns: payment info, earnings, payment history
```

### Get Certifications
```
GET /api/referee-dashboard/certifications
Auth: REFEREE+
Returns: license info, certifications, training materials
```

### Add Certification
```
POST /api/referee-dashboard/certifications
Auth: REFEREE+
Body: { name, issuedBy, issueDate, expiryDate, certificateNumber }
```

## Frontend Routes

```
/referee-dashboard - Main dashboard (REFEREE role required)
```

## Component Structure

```
RefereeDashboard (Main)
├── RefereeOverview (Tab 0)
├── AssignedCalendar (Tab 1)
├── ResultSubmission (Tab 2)
├── AvailabilityManagement (Tab 3)
├── PerformanceFeedback (Tab 4)
├── PaymentTracking (Tab 5)
└── CertificationMaterials (Tab 6)
```

## Key Features by Tab

### Tab 0: Overview
- Profile summary with license and rating
- Statistics: total, completed, upcoming, available
- Upcoming assignments list
- Recent completed matches
- Link to available fixtures

### Tab 1: Calendar
- Monthly view of assigned fixtures
- Previous/Next month navigation
- Fixture details with status chips
- Results display for completed matches

### Tab 2: Submit Result
- Fixture selection dropdown
- Score entry (full-time and half-time)
- Match events (goals, cards, penalties)
- Match notes textarea
- Submit button with validation

### Tab 3: Availability
- Weekly availability checkboxes
- Add unavailable date ranges
- View/delete unavailable periods
- Save button

### Tab 4: Feedback
- Overall rating display
- Match statistics (cards, penalties)
- Recent ratings list
- Rating categories breakdown
- Comments from managers

### Tab 5: Payments
- Total earnings and pending amount
- Rate per match display
- Payment information
- Payment history table
- Status indicators

### Tab 6: Certifications
- License information card
- Certifications list with expiry
- Add certification dialog
- Training materials grid
- Material type icons

## Data Flow

### Result Submission
1. Referee selects fixture
2. Enters scores and events
3. Submits form
4. Backend validates assignment
5. Updates fixture status
6. Notifies league managers
7. Logs audit trail
8. Returns success

### Availability Update
1. Referee sets weekly availability
2. Adds unavailable date ranges
3. Saves changes
4. Backend updates profile
5. Logs audit trail
6. Returns updated availability

## Permissions

- All endpoints require REFEREE role (30) or higher
- Referees can only submit results for assigned fixtures
- Referees can only view/update own profile

## Notifications

- League managers notified on result submission
- Referees notified of new assignments (existing system)

## Audit Logging

All actions logged:
- `match_result_submitted`
- `availability_updated`
- `certification_added`

## Dependencies

```json
{
  "@mui/x-date-pickers": "^6.x",
  "date-fns": "^2.x",
  "axios": "^1.x"
}
```

## Common Tasks

### Add New Tab
1. Create component in `components/` folder
2. Import in `RefereeDashboard.js`
3. Add Tab to Tabs component
4. Add component to tab content section

### Add New API Endpoint
1. Add controller function in `refereeDashboardController.js`
2. Add route in `refereeDashboard.js`
3. Update frontend component to call endpoint

### Modify Result Submission
1. Update form in `ResultSubmission.js`
2. Update backend validation in controller
3. Update Fixture schema if needed

## Testing Checklist

- [ ] Overview loads with correct data
- [ ] Calendar shows assigned fixtures
- [ ] Result submission validates referee
- [ ] Availability saves correctly
- [ ] Feedback displays ratings
- [ ] Payments show correct totals
- [ ] Certifications can be added
- [ ] Navigation works between tabs
- [ ] Mobile responsive
- [ ] Error handling works
- [ ] Loading states display
- [ ] Notifications sent
- [ ] Audit logs created

## File Locations

### Backend
- Controller: `backend/controllers/refereeDashboardController.js`
- Routes: `backend/routes/refereeDashboard.js`
- Model: `backend/models/RefereeProfile.js`

### Frontend
- Main: `frontend/src/pages/referee-dashboard/RefereeDashboard.js`
- Components: `frontend/src/pages/referee-dashboard/components/*.js`

### Documentation
- Full docs: `REFEREE_DASHBOARD.md`
- Quick ref: `REFEREE_DASHBOARD_QUICK_REFERENCE.md`
- Summary: `REFEREE_DASHBOARD_IMPLEMENTATION_SUMMARY.md`
