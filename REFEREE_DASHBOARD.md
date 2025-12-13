# Referee Dashboard System

## Overview
Complete referee officiating dashboard for managing assignments, submitting match results, tracking performance, and managing availability.

## Features

### 1. Dashboard Overview
- **Profile Summary**: License info, level, and average rating
- **Statistics Cards**: Total assignments, completed matches, upcoming fixtures, available fixtures
- **Upcoming Assignments**: Next 5 scheduled fixtures with details
- **Recent Completed**: Last 5 completed matches with scores
- **Quick Actions**: Link to available fixtures for claiming

### 2. Assigned Calendar
- **Monthly View**: All assigned fixtures for selected month
- **Navigation**: Previous/Next month buttons
- **Fixture Details**: Teams, date/time, venue, league, status
- **Status Indicators**: Color-coded chips (scheduled, completed, postponed, cancelled)
- **Results Display**: Final scores for completed matches

### 3. Match Result Submission
- **Fixture Selection**: Dropdown of completed fixtures needing results
- **Score Entry**: Full-time and half-time scores for both teams
- **Match Events**: Add goals, cards, penalties with minute and team
- **Match Notes**: Text area for referee observations
- **Validation**: Only assigned referee can submit results
- **Notifications**: Automatic notification to league managers

### 4. Availability Management
- **Weekly Availability**: Checkbox for each day of the week
- **Unavailable Dates**: Add specific date ranges with reasons
- **Date Picker**: Calendar interface for selecting dates
- **Manage Periods**: View and delete unavailable periods
- **Save Changes**: Update availability in referee profile

### 5. Performance Feedback
- **Overall Rating**: Large display of average rating out of 5
- **Match Statistics**: Matches officiated, cards issued, penalties awarded
- **Recent Ratings**: List of ratings from completed matches
- **Rating Categories**: Breakdown by decision making, positioning, communication, etc.
- **Comments**: View feedback comments from league managers

### 6. Payment Tracking
- **Earnings Summary**: Total earnings and pending payments
- **Rate Display**: Standard rate per match
- **Payment Information**: Bank details and payment method
- **Payment History**: Table of all payments with status
- **Status Indicators**: Paid/Pending chips with color coding

### 7. Certifications & Training
- **License Information**: License number, level, issue/expiry dates
- **Certifications List**: All certifications with expiry tracking
- **Add Certification**: Dialog to add new certifications
- **Training Materials**: Documents and videos by category
- **Material Types**: Documents, videos, rules, technology guides

## Backend API Endpoints

### Dashboard
```
GET /api/referee-dashboard/overview
- Returns: profile, upcoming fixtures, recent completed, statistics, notifications
- Auth: REFEREE role required
```

### Calendar
```
GET /api/referee-dashboard/calendar?startDate=&endDate=
- Returns: All assigned fixtures in date range
- Auth: REFEREE role required
```

### Result Submission
```
POST /api/referee-dashboard/fixtures/:fixtureId/result
Body: {
  homeScore, awayScore, halfTimeHomeScore, halfTimeAwayScore,
  events: [{ type, team, minute, additionalInfo }],
  statistics: { homeTeam: {...}, awayTeam: {...} },
  notes
}
- Validates referee assignment
- Updates fixture status to 'completed'
- Notifies league managers
- Logs audit trail
- Auth: REFEREE role required
```

### Availability
```
PUT /api/referee-dashboard/availability
Body: {
  weeklyAvailability: { monday: true, tuesday: false, ... },
  unavailableDates: [{ startDate, endDate, reason }]
}
- Updates referee profile availability
- Logs audit trail
- Auth: REFEREE role required
```

### Feedback
```
GET /api/referee-dashboard/feedback
- Returns: performance stats, recent ratings with comments
- Auth: REFEREE role required
```

### Payments
```
GET /api/referee-dashboard/payments
- Returns: payment info, total earnings, pending amount, payment history
- Mock data for payments (production would use Payment model)
- Auth: REFEREE role required
```

### Certifications
```
GET /api/referee-dashboard/certifications
- Returns: license info, certifications, training materials
- Mock training materials (production would use Training model)
- Auth: REFEREE role required

POST /api/referee-dashboard/certifications
Body: { name, issuedBy, issueDate, expiryDate, certificateNumber }
- Adds new certification to referee profile
- Auth: REFEREE role required
```

## Frontend Components

### Main Dashboard
**File**: `frontend/src/pages/referee-dashboard/RefereeDashboard.js`
- Tab navigation with 7 tabs
- Role-based access control
- Loading and error states
- Responsive layout

### Component Files
1. **RefereeOverview.js**: Dashboard overview with statistics
2. **AssignedCalendar.js**: Monthly calendar of assigned fixtures
3. **ResultSubmission.js**: Form for submitting match results
4. **AvailabilityManagement.js**: Manage weekly and date-specific availability
5. **PerformanceFeedback.js**: View ratings and performance statistics
6. **PaymentTracking.js**: Track earnings and payment history
7. **CertificationMaterials.js**: Manage certifications and view training materials

## Data Models

### RefereeProfile Schema
```javascript
{
  user: ObjectId (ref: User),
  licenseNumber: String,
  licenseLevel: String (enum),
  yearsOfExperience: Number,
  certifications: [{
    name, issuedBy, issuedDate, expiryDate, certificateUrl
  }],
  availability: {
    monday-sunday: Boolean,
    unavailableDates: [{ startDate, endDate, reason }],
    maxMatchesPerWeek, maxMatchesPerDay
  },
  statistics: {
    totalMatches, completedMatches, yellowCardsIssued,
    redCardsIssued, penaltiesAwarded, averageRating
  },
  payment: {
    bankName, accountNumber, paymentMethod, ratePerMatch, currency
  }
}
```

### Fixture Schema (Relevant Fields)
```javascript
{
  referee: ObjectId (ref: User),
  status: String (enum),
  result: {
    homeScore, awayScore, halfTimeHomeScore, halfTimeAwayScore,
    submittedBy, submittedAt, verified
  },
  events: [{
    type, team, player, minute, additionalInfo
  }],
  refereeNotes: String,
  refereeRating: {
    rating, categories, comment, ratedBy
  }
}
```

## Security & Permissions

### Role Requirements
- All endpoints require REFEREE role (value: 30) or higher
- Referee can only submit results for their assigned fixtures
- Referee can only view/update their own profile and availability

### Audit Logging
All actions are logged:
- Match result submission
- Availability updates
- Certification additions

### Notifications
- League managers notified when results submitted
- Referees notified of new assignments (via existing notification system)

## UI/UX Features

### Material-UI Components
- Cards for content sections
- Tabs for navigation
- Tables for payment history
- Date pickers for availability
- Dialogs for adding certifications
- Chips for status indicators
- Rating components for feedback

### Responsive Design
- Mobile-friendly layout
- Scrollable tabs on small screens
- Stacked cards on mobile
- Touch-friendly controls

### Loading States
- Circular progress indicators
- Skeleton screens for data loading
- Disabled buttons during submission

### Error Handling
- Alert messages for errors
- Success confirmations
- Form validation
- API error display

## Integration Points

### With Fixture System
- Fetches assigned fixtures
- Submits match results
- Updates fixture status

### With Notification System
- Sends notifications to league managers
- Receives assignment notifications

### With Audit System
- Logs all referee actions
- Tracks result submissions
- Records availability changes

### With User System
- Links to user account
- Uses role-based permissions
- Displays user information

## Future Enhancements

### Potential Features
1. **Real-time Updates**: WebSocket for live fixture updates
2. **Mobile App**: Native mobile app for on-field use
3. **GPS Tracking**: Verify referee presence at venue
4. **Digital Signatures**: Sign off on match reports
5. **Video Review**: Upload/review match footage
6. **Expense Tracking**: Submit travel and meal expenses
7. **Peer Reviews**: Ratings from assistant referees
8. **Training Modules**: Interactive training courses
9. **Fitness Tracking**: Log fitness test results
10. **Match Reports**: Generate PDF match reports

### Payment System
- Integration with payment gateway
- Automatic payment calculations
- Invoice generation
- Tax reporting

### Training System
- Course enrollment
- Progress tracking
- Certification renewal reminders
- Quiz/assessment system

## Testing Considerations

### Unit Tests
- Component rendering
- Form validation
- Data formatting
- Permission checks

### Integration Tests
- API endpoint responses
- Database operations
- Notification sending
- Audit logging

### E2E Tests
- Complete result submission flow
- Availability update flow
- Certification addition flow
- Calendar navigation

## Deployment Notes

### Environment Variables
- API base URL
- Authentication tokens
- Date/time locale settings

### Dependencies
- @mui/x-date-pickers
- date-fns
- axios
- react-router-dom

### Browser Support
- Modern browsers (Chrome, Firefox, Safari, Edge)
- Mobile browsers (iOS Safari, Chrome Mobile)

## Documentation
- API documentation in controller comments
- Component prop documentation
- README files for setup
- User guide for referees
