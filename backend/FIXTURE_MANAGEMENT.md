# Fixture Management System Documentation

## Overview
Comprehensive fixture management system with automatic generation, scheduling, venue management, and referee assignment for football leagues.

---

## Features

### 1. Automatic Fixture Generation
Generate complete fixture schedules automatically based on league format.

#### Supported Formats

**Double Round-Robin**
- Each team plays every other team twice (home and away)
- Most common format for league competitions
- Total fixtures: n × (n-1) where n = number of teams
- Example: 20 teams = 380 fixtures

**Single Round-Robin**
- Each team plays every other team once
- Used for shorter competitions
- Total fixtures: n × (n-1) / 2

**Knockout Tournament**
- Single elimination format
- Suitable for cup competitions
- Automatic bracket generation

#### Algorithm Features
- ✅ Round-robin algorithm ensures fair distribution
- ✅ Handles odd number of teams (bye weeks)
- ✅ Automatic venue assignment based on home team
- ✅ Conflict detection (same team playing twice on same day)
- ✅ Schedule optimization to minimize travel
- ✅ Minimum rest period between matches (3 days)

---

## API Endpoints

### Fixture Generation

#### POST /api/divisions/:divisionId/generate-fixtures
Generate fixtures for a division

**Access**: LEAGUE_MANAGER+

**Request Body**:
```json
{
  "format": "double-round-robin",
  "startDate": "2024-08-01",
  "endDate": "2025-05-31",
  "optimize": true
}
```

**Parameters**:
- `format` (required): "double-round-robin", "single-round-robin", or "knockout"
- `startDate` (required): Start date for fixtures
- `endDate` (optional): End date for distribution
- `optimize` (optional): Enable schedule optimization

**Response**:
```json
{
  "success": true,
  "message": "Generated 380 fixtures",
  "data": {
    "count": 380,
    "format": "double-round-robin",
    "fixtures": [...]
  }
}
```

#### POST /api/divisions/:divisionId/preview-fixtures
Preview fixtures before generation

**Access**: LEAGUE_MANAGER+

**Response**:
```json
{
  "success": true,
  "data": {
    "count": 380,
    "format": "double-round-robin",
    "conflicts": 0,
    "preview": [...],
    "summary": {
      "totalFixtures": 380,
      "totalRounds": 38,
      "startDate": "2024-08-01",
      "endDate": "2025-05-31"
    }
  }
}
```

#### DELETE /api/divisions/:divisionId/fixtures
Delete all fixtures for a division

**Access**: LEAGUE_ADMIN+

---

### Fixture Scheduling

#### PUT /api/fixtures/:id/reschedule
Reschedule a fixture

**Access**: LEAGUE_MANAGER+

**Request Body**:
```json
{
  "newDate": "2024-09-15T15:00:00Z",
  "reason": "Weather conditions"
}
```

**Features**:
- Cannot reschedule completed fixtures
- Automatically adds note with reason
- Logs old and new dates
- Sends notifications to teams

---

### Referee Management

#### GET /api/referees
Get available referees

**Access**: LEAGUE_MANAGER+

**Query Parameters**:
- `available` (boolean): Filter by availability
- `date` (string): Check availability for specific date

**Response**:
```json
{
  "success": true,
  "count": 15,
  "data": [
    {
      "_id": "...",
      "name": "John Doe",
      "email": "john@example.com",
      "phone": "+1234567890"
    }
  ]
}
```

#### POST /api/referees/fixtures/:id/assign
Assign referee to fixture

**Access**: LEAGUE_MANAGER+

**Request Body**:
```json
{
  "refereeId": "...",
  "assistantReferees": ["...", "..."],
  "fourthOfficial": "..."
}
```

**Validations**:
- Referee must have REFEREE role
- Cannot assign same referee to multiple matches on same day
- Sends notification to assigned referee

#### POST /api/referees/divisions/:divisionId/auto-assign
Auto-assign referees to all unassigned fixtures

**Access**: LEAGUE_MANAGER+

**Algorithm**:
- Round-robin distribution
- Checks availability for each date
- Skips if referee already assigned on that day
- Sends notifications to all assigned referees

#### GET /api/referees/:id/assignments
Get referee's match assignments

**Access**: Private (own assignments)

**Query Parameters**:
- `startDate` (string): Filter from date
- `endDate` (string): Filter to date
- `status` (string): Filter by fixture status

---

## Venue Management

### Automatic Venue Assignment
When fixtures are generated, venues are automatically assigned based on the home team's venue.

**Team Venue Structure**:
```javascript
{
  homeVenue: {
    name: "Old Trafford",
    address: "Sir Matt Busby Way, Manchester",
    capacity: 74879
  }
}
```

### Manual Venue Override
Venues can be manually updated when editing fixtures:

```javascript
PUT /api/fixtures/:id
{
  "venue": {
    "name": "Wembley Stadium",
    "address": "Wembley, London",
    "city": "London"
  }
}
```

---

## Schedule Optimization

### Optimization Features

**1. Conflict Detection**
- Identifies teams playing multiple times on same day
- Returns list of conflicts before generation

**2. Travel Minimization**
- Groups fixtures to reduce travel distance
- Alternates home/away games

**3. Rest Period Enforcement**
- Minimum 3 days between team's fixtures
- Automatically adjusts dates if needed

**4. Weekend Distribution**
- Distributes fixtures across Saturdays and Sundays
- Saturday: 3 PM kickoff
- Sunday: 2 PM kickoff

**5. Venue Availability**
- Checks for venue conflicts
- Prevents double-booking

---

## Fixture Distribution

### Date Range Distribution
When `endDate` is provided, fixtures are evenly distributed:

```javascript
distributeFixtures(fixtures, startDate, endDate, matchesPerWeek)
```

**Algorithm**:
1. Calculate total weeks available
2. Determine fixtures per week
3. Distribute across weekends (Sat/Sun)
4. Adjust for conflicts

**Example**:
- 380 fixtures over 38 weeks
- 10 fixtures per week
- 5 on Saturday, 5 on Sunday

---

## Calendar Integration

### iCalendar Export
Generate .ics files for calendar apps:

```javascript
GET /api/fixtures/:id/calendar
```

**Response**: iCalendar format file

**Features**:
- Team fixtures calendar
- Referee assignments calendar
- Division fixtures calendar
- Full season calendar

### Calendar Formats Supported
- Google Calendar
- Apple Calendar
- Outlook
- Any iCal-compatible app

---

## Usage Examples

### Example 1: Generate Full Season
```javascript
// 1. Create division with teams
POST /api/divisions
{
  "name": "Premier Division",
  "teams": [20 team IDs]
}

// 2. Preview fixtures
POST /api/divisions/:id/preview-fixtures
{
  "format": "double-round-robin",
  "startDate": "2024-08-01",
  "endDate": "2025-05-31",
  "optimize": true
}

// 3. Generate fixtures
POST /api/divisions/:id/generate-fixtures
{
  "format": "double-round-robin",
  "startDate": "2024-08-01",
  "endDate": "2025-05-31",
  "optimize": true
}

// 4. Auto-assign referees
POST /api/referees/divisions/:id/auto-assign
```

### Example 2: Reschedule Match
```javascript
// Reschedule due to weather
PUT /api/fixtures/:id/reschedule
{
  "newDate": "2024-09-20T15:00:00Z",
  "reason": "Heavy rain and unsafe pitch conditions"
}
```

### Example 3: Manual Referee Assignment
```javascript
// Assign specific referee
POST /api/referees/fixtures/:id/assign
{
  "refereeId": "referee123",
  "assistantReferees": ["ref456", "ref789"],
  "fourthOfficial": "ref012"
}
```

---

## Frontend Components

### FixtureGenerator Component
Step-by-step wizard for generating fixtures:

**Steps**:
1. Select Format (double/single round-robin, knockout)
2. Configure Dates (start, end, optimization)
3. Preview (summary and first 10 fixtures)
4. Generate (create all fixtures)

**Features**:
- Visual stepper interface
- Real-time preview
- Conflict warnings
- Summary statistics

---

## Best Practices

### 1. Always Preview First
```javascript
// Preview before generating
const preview = await api.post('/divisions/:id/preview-fixtures', config);
if (preview.conflicts > 0) {
  // Review conflicts
}
```

### 2. Use Optimization
```javascript
{
  "optimize": true  // Enables all optimization features
}
```

### 3. Check Referee Availability
```javascript
// Get available referees for specific date
GET /api/referees?available=true&date=2024-08-15
```

### 4. Distribute Across Season
```javascript
{
  "startDate": "2024-08-01",
  "endDate": "2025-05-31"  // Evenly distributes fixtures
}
```

### 5. Handle Conflicts
```javascript
// Check for conflicts in preview
if (preview.conflicts.length > 0) {
  // Adjust dates or teams
  // Regenerate
}
```

---

## Validation Rules

### Fixture Generation
- ✅ Minimum 2 teams required
- ✅ No existing fixtures for division
- ✅ Valid start date (not in past)
- ✅ End date after start date (if provided)
- ✅ No team plays itself
- ✅ No duplicate fixtures

### Referee Assignment
- ✅ User must have REFEREE role
- ✅ Cannot assign to multiple matches same day
- ✅ Fixture must not be completed
- ✅ Referee must be active

### Rescheduling
- ✅ Cannot reschedule completed fixtures
- ✅ New date must be valid
- ✅ Reason must be provided
- ✅ Checks for new conflicts

---

## Performance Considerations

### Large Divisions
For divisions with many teams (20+):
- Generation may take several seconds
- Use preview to verify before generating
- Consider single round-robin for shorter seasons

### Optimization Impact
- Optimization adds ~10-20% to generation time
- Significantly reduces conflicts
- Worth the trade-off for better schedule

### Database Impact
- 380 fixtures = 380 documents
- Use indexes on division, season, scheduledDate
- Batch insert for better performance

---

## Error Handling

### Common Errors

**"Need at least 2 teams"**
- Add more teams to division before generating

**"Fixtures already exist"**
- Delete existing fixtures first
- Or use different division

**"Schedule conflicts detected"**
- Review conflicts in preview
- Adjust date range
- Enable optimization

**"Referee already assigned"**
- Choose different referee
- Use auto-assign for automatic distribution

---

This fixture management system provides enterprise-grade scheduling capabilities with automatic generation, intelligent optimization, and comprehensive referee management.
