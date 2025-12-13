# Fixture Claiming Workflow Documentation

## Overview
The fixture claiming workflow allows referees to view and claim available fixtures based on their availability, preferences, and eligibility. This self-service system reduces administrative overhead while ensuring proper referee assignment.

## Features

### 1. Available Fixtures Discovery
- **Referee Dashboard**: Referees can view all unassigned fixtures in their preferred divisions
- **Filtering Options**:
  - Division filter
  - Date range filter
  - Automatic filtering by preferred divisions
- **Real-time Eligibility Checks**: Each fixture displays eligibility status with detailed reasons

### 2. Eligibility Validation
The system performs comprehensive eligibility checks before allowing a claim:

#### Eligibility Criteria:
1. **Active Status**: Referee profile must be active
2. **Not Suspended**: No active suspension period
3. **Day Availability**: Referee must be available on the match day of the week
4. **No Unavailable Dates**: Match date not in referee's unavailable date ranges
5. **No Conflicts**: No other assignments on the same day
6. **Weekly Capacity**: Within maximum matches per week limit
7. **Daily Capacity**: Within maximum matches per day limit

#### Eligibility Response:
```javascript
{
  eligible: true/false,
  reason: "Detailed reason if not eligible",
  checks: {
    isActive: true,
    notSuspended: true,
    availableOnDay: true,
    notUnavailable: true,
    noConflict: true,
    withinCapacity: true
  }
}
```

### 3. Claiming Process

#### Frontend Flow:
1. Referee navigates to "Available Fixtures" page or "Available Fixtures" tab in profile
2. System displays fixtures with eligibility indicators
3. Referee clicks "Claim" button on eligible fixture
4. Confirmation dialog shows match details and terms
5. Upon confirmation, fixture is claimed

#### Backend Process:
1. Validate fixture exists and is unassigned
2. Verify referee profile exists
3. Run eligibility checks
4. Assign referee to fixture
5. Send notification to league managers
6. Log action in audit trail

#### API Endpoint:
```
POST /api/referees/fixtures/:id/claim
Authorization: Bearer <token>
Role Required: REFEREE
```

### 4. Unclaiming Process

#### Rules:
- Referees can unclaim fixtures up to 48 hours before match time
- Reason must be provided for unclaiming
- League managers are notified immediately

#### Frontend Flow:
1. Referee views their assignments
2. Clicks "Unclaim" button on a claimed fixture
3. Provides reason in dialog
4. Confirms unclaim action

#### Backend Process:
1. Validate referee is assigned to fixture
2. Check 48-hour restriction
3. Remove referee assignment
4. Send notification to league managers with reason
5. Log action in audit trail

#### API Endpoint:
```
POST /api/referees/fixtures/:id/unclaim
Authorization: Bearer <token>
Role Required: REFEREE
Body: { reason: "Reason for unclaiming" }
```

### 5. Notifications

#### Claim Notifications:
- **To League Managers**: "Referee [Name] has claimed to referee a match on [Date]"
- **Priority**: Medium
- **Type**: fixture_claimed

#### Unclaim Notifications:
- **To League Managers**: "Referee [Name] has unclaimed a match on [Date]. Reason: [Reason]"
- **Priority**: High
- **Type**: fixture_unclaimed

### 6. Audit Logging

All claiming and unclaiming actions are logged:
```javascript
{
  user: refereeId,
  action: 'fixture_claimed' | 'fixture_unclaimed',
  entityType: 'fixture',
  entityId: fixtureId,
  description: "Detailed description with reason",
  ipAddress: req.ip,
  userAgent: req.get('user-agent'),
  status: 'success' | 'failure'
}
```

## User Interface

### Available Fixtures Page
**Location**: `/referees/available-fixtures`
**Access**: REFEREE role only

**Features**:
- Filter panel (Division, Date Range)
- Fixtures table with columns:
  - Date & Time
  - Match (Home vs Away)
  - Division
  - Venue
  - Eligibility Status
  - Actions (Claim button)
- Eligibility indicators with color coding:
  - Green: Eligible
  - Red: Not Eligible (with reason tooltip)
- Claim confirmation dialog
- Real-time refresh button

### Referee Profile - Available Fixtures Tab
**Location**: `/referees/:id` (Tab 5)
**Access**: Referee viewing own profile

**Features**:
- Integrated view within referee profile
- Same functionality as standalone page
- Quick access to claim fixtures
- Seamless integration with assignments tab

### Assignments Tab Enhancement
**Location**: `/referees/:id` (Tab 3)

**Features**:
- View all claimed fixtures
- Unclaim button for eligible fixtures (>48 hours)
- Status indicators
- Match details

## API Endpoints

### Get Available Fixtures
```
GET /api/referees/available-fixtures
Authorization: Bearer <token>
Role Required: REFEREE

Query Parameters:
- divisionId (optional): Filter by specific division
- startDate (optional): Filter from date
- endDate (optional): Filter to date

Response:
{
  success: true,
  count: 10,
  data: [
    {
      _id: "fixture_id",
      homeTeam: { name, shortName, logo },
      awayTeam: { name, shortName, logo },
      division: { name },
      league: { name },
      scheduledDate: "2025-01-15T15:00:00Z",
      venue: { name, city },
      eligibility: {
        eligible: true,
        reason: null,
        checks: { ... }
      }
    }
  ]
}
```

### Claim Fixture
```
POST /api/referees/fixtures/:id/claim
Authorization: Bearer <token>
Role Required: REFEREE

Response:
{
  success: true,
  message: "Fixture claimed successfully",
  data: { fixture object }
}

Error Response:
{
  success: false,
  error: "Detailed error message",
  details: { eligibility object }
}
```

### Unclaim Fixture
```
POST /api/referees/fixtures/:id/unclaim
Authorization: Bearer <token>
Role Required: REFEREE

Body:
{
  reason: "Personal emergency"
}

Response:
{
  success: true,
  message: "Fixture unclaimed successfully",
  data: { fixture object }
}

Error Response:
{
  success: false,
  error: "Cannot unclaim fixture within 48 hours of match time"
}
```

## Integration Points

### 1. Referee Profile Model
- `availability`: Weekly availability schedule
- `unavailableDates`: Array of unavailable date ranges
- `maxMatchesPerWeek`: Capacity limit
- `maxMatchesPerDay`: Daily capacity limit
- `preferredDivisions`: Preferred division assignments
- `isActive`: Active status flag
- `suspendedUntil`: Suspension end date

### 2. Fixture Model
- `referee`: Reference to assigned referee
- `status`: Fixture status (scheduled, completed, etc.)
- `scheduledDate`: Match date and time

### 3. Notification Service
- Sends notifications to league managers
- Supports different notification types and priorities

### 4. Audit Log Service
- Records all claiming and unclaiming actions
- Tracks user, action, entity, and metadata

## Business Rules

### Claiming Rules:
1. Only unassigned fixtures can be claimed
2. Referee must pass all eligibility checks
3. One referee per fixture (main referee)
4. Automatic notification to league managers
5. Immediate assignment upon successful claim

### Unclaiming Rules:
1. Only assigned referee can unclaim their own fixture
2. Must be at least 48 hours before match time
3. Reason is mandatory
4. High-priority notification to league managers
5. Fixture becomes available for other referees

### Capacity Management:
- Weekly limit prevents referee burnout
- Daily limit prevents scheduling conflicts
- Configurable per referee profile
- Enforced during eligibility checks

## Error Handling

### Common Errors:
1. **Fixture Already Assigned**: "Fixture already has an assigned referee"
2. **Not Eligible**: Specific reason from eligibility check
3. **Profile Not Found**: "Referee profile not found"
4. **Too Late to Unclaim**: "Cannot unclaim fixture within 48 hours of match time"
5. **Not Your Assignment**: "You are not assigned to this fixture"

### Error Response Format:
```javascript
{
  success: false,
  error: "User-friendly error message",
  details: { additional context if applicable }
}
```

## Testing Scenarios

### Claiming Tests:
1. ✅ Eligible referee claims available fixture
2. ✅ Suspended referee cannot claim
3. ✅ Referee with conflict cannot claim
4. ✅ Referee at capacity limit cannot claim
5. ✅ Referee unavailable on match day cannot claim
6. ✅ Already assigned fixture cannot be claimed

### Unclaiming Tests:
1. ✅ Referee unclaims fixture >48 hours before match
2. ✅ Referee cannot unclaim fixture <48 hours before match
3. ✅ Non-assigned referee cannot unclaim fixture
4. ✅ Reason is required for unclaiming
5. ✅ Notifications sent to league managers

## Future Enhancements

### Potential Features:
1. **Real-time Updates**: WebSocket integration for live fixture updates
2. **Push Notifications**: Mobile push notifications for new fixtures
3. **Automatic Matching**: AI-based referee-fixture matching
4. **Conflict Resolution**: Automated conflict detection and resolution
5. **Payment Integration**: Automatic payment calculation upon claim
6. **Rating Impact**: Consider referee ratings in eligibility
7. **Travel Distance**: Calculate and consider travel distance
8. **Preference Scoring**: Score fixtures based on referee preferences
9. **Batch Claiming**: Allow claiming multiple fixtures at once
10. **Waitlist System**: Queue system for popular fixtures

## Security Considerations

### Authentication & Authorization:
- JWT token required for all endpoints
- Role-based access control (REFEREE role)
- User can only claim/unclaim their own assignments

### Data Validation:
- Input sanitization on all endpoints
- Schema validation for request bodies
- Date validation for time-based restrictions

### Audit Trail:
- All actions logged with user, IP, and user agent
- Immutable audit log for compliance
- Detailed action descriptions

## Performance Optimization

### Database Indexes:
```javascript
// Fixture indexes
{ referee: 1, scheduledDate: 1 }
{ division: 1, status: 1, scheduledDate: 1 }
{ status: 1, referee: 1 }

// RefereeProfile indexes
{ user: 1 }
{ isActive: 1, preferredDivisions: 1 }
```

### Query Optimization:
- Limit results to 50 fixtures
- Use projection to select only needed fields
- Populate only essential related data
- Cache division and league data

### Caching Strategy:
- Cache referee profile for session
- Cache division list
- Invalidate cache on profile updates

## Monitoring & Analytics

### Key Metrics:
1. **Claim Rate**: Percentage of fixtures claimed vs. assigned
2. **Unclaim Rate**: Percentage of claimed fixtures unclaimed
3. **Average Time to Claim**: Time from fixture creation to claim
4. **Eligibility Failure Reasons**: Distribution of eligibility failures
5. **Referee Utilization**: Percentage of capacity used per referee

### Logging:
- Log all API calls with response times
- Log eligibility check failures with reasons
- Log notification delivery status
- Log audit trail entries

## Support & Troubleshooting

### Common Issues:
1. **Referee can't see fixtures**: Check profile active status and preferred divisions
2. **Can't claim eligible fixture**: Verify no concurrent claims, check capacity limits
3. **Unclaim button disabled**: Check 48-hour restriction
4. **Notifications not received**: Verify league manager assignments

### Debug Endpoints:
- GET `/api/referees/:id/profile` - View referee profile
- GET `/api/referees/:id/assignments` - View all assignments
- GET `/api/referees/:id/statistics` - View referee statistics

## Conclusion

The fixture claiming workflow provides a self-service system for referees to manage their assignments while maintaining proper validation and oversight. The system balances referee autonomy with league management control through eligibility checks, notifications, and audit logging.
