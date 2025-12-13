# Match Result Management System

## Overview
Complete system for entering, managing, and verifying football match results with events, statistics, and timeline tracking.

## Features

### 1. Result Entry
- **Full-time and half-time scores** for both teams
- **Penalty shootout** support (if applicable)
- **Automatic winner determination** based on scores
- **Standings auto-update** when results are saved
- **Permission-based access** (DATA_CLERK+)

### 2. Match Events
Track all significant match events with detailed information:

#### Event Types
- **goal**: Regular goal
- **penalty_goal**: Goal from penalty kick
- **own_goal**: Own goal
- **penalty_miss**: Missed penalty
- **yellow_card**: Yellow card booking
- **red_card**: Red card sending off
- **substitution**: Player substitution
- **injury**: Player injury
- **var_decision**: VAR (Video Assistant Referee) decision

#### Event Details
- Minute of occurrence
- Added time (injury time)
- Player involved
- Team
- Additional information/notes
- Assisted by (for goals)
- Player out (for substitutions)

### 3. Match Statistics
Comprehensive statistics for both teams:
- **Possession** (percentage)
- **Shots** (total and on target)
- **Corners**
- **Fouls**
- **Offsides**
- **Passes** (total and accuracy percentage)
- **Tackles**
- **Saves** (goalkeeper)

### 4. Result Verification
- **League Manager** can verify completed results
- **Verified results cannot be modified**
- **Audit trail** for all verifications
- **Notifications** sent on verification

### 5. Player Statistics
Automatic tracking of player performance:
- Goals scored
- Assists provided
- Yellow cards received
- Red cards received
- Appearances
- Minutes played

## API Endpoints

### Result Management
```
POST   /api/fixtures/:id/result          - Enter match result
PUT    /api/fixtures/:id/statistics      - Update match statistics
PUT    /api/fixtures/:id/verify          - Verify result (LEAGUE_MANAGER+)
```

### Event Management
```
POST   /api/fixtures/:id/events          - Add match event
PUT    /api/fixtures/:id/events/:eventId - Update match event
DELETE /api/fixtures/:id/events/:eventId - Delete match event (LEAGUE_MANAGER+)
GET    /api/fixtures/:id/timeline        - Get match timeline
```

### Statistics Endpoints
```
GET /api/statistics/players/:playerId                      - Player statistics
GET /api/statistics/teams/:teamId                          - Team statistics
GET /api/statistics/divisions/:divisionId/top-scorers      - Top scorers
GET /api/statistics/divisions/:divisionId/top-assists      - Top assists
GET /api/statistics/divisions/:divisionId/disciplinary     - Disciplinary records
GET /api/statistics/fixtures/:fixtureId                    - Match summary
```

## Frontend Components

### 1. MatchResult Component
**Location**: `frontend/src/pages/fixtures/MatchResult.js`

Main component for entering and managing match results with three tabs:

#### Tab 1: Result
- Enter full-time and half-time scores
- Save result button
- Disabled when verified

#### Tab 2: Events
- List all match events chronologically
- Add new events (dialog)
- Delete events (LEAGUE_MANAGER+)
- Event icons and color coding

#### Tab 3: Statistics
- Enter match statistics for both teams
- All 11 statistical categories
- Save statistics button

**Features**:
- Real-time validation
- Permission-based UI elements
- Verify result button (LEAGUE_MANAGER+)
- Success/error notifications
- Verified status indicator

### 2. StatisticsDashboard Component
**Location**: `frontend/src/pages/statistics/StatisticsDashboard.js`

Displays aggregated statistics with three tabs:

#### Top Scorers
- Ranked list of goal scorers
- Goals and penalties breakdown
- Trophy icons for top 3
- Team information

#### Top Assists
- Ranked list of assist providers
- Total assists count
- Trophy icons for top 3

#### Disciplinary Records
- Yellow and red cards
- Total disciplinary points
- Sorted by severity

**Features**:
- Division filter
- Season filter
- Responsive tables
- Color-coded chips

### 3. MatchTimeline Component
**Location**: `frontend/src/components/MatchTimeline.js`

Visual timeline of match events:
- Chronological event display
- Event icons and colors
- Score display
- Half-time score
- Player names with assists
- Additional information

## Permissions

### Result Entry
- **DATA_CLERK**: Can enter results and statistics
- **REFEREE**: Can update results and events
- **LEAGUE_MANAGER**: Can verify results, delete events
- **LEAGUE_ADMIN**: Can delete results

### Event Management
- **DATA_CLERK**: Can add events
- **REFEREE**: Can update events
- **LEAGUE_MANAGER**: Can delete events

## Workflow

### Standard Match Result Entry
1. **DATA_CLERK** enters the match result (scores)
2. **DATA_CLERK** adds match events (goals, cards, substitutions)
3. **DATA_CLERK** enters match statistics
4. **LEAGUE_MANAGER** reviews and verifies the result
5. Result becomes locked and standings are finalized

### Verification Rules
- Only completed fixtures can be verified
- Verified results cannot be modified
- Verification requires LEAGUE_MANAGER role
- Audit log entry created on verification

## Data Flow

### Result Entry
```
User enters result → API validates → Update fixture → Update standings → Send notifications
```

### Event Addition
```
User adds event → API validates → Update fixture → Update player stats → Return updated fixture
```

### Statistics Update
```
User enters stats → API validates → Update fixture statistics → Return updated fixture
```

## Automatic Updates

### When Result is Entered
1. Fixture status set to 'completed'
2. Winner determined automatically
3. Standings recalculated
4. Notifications sent to relevant users

### When Event is Added
1. Event added to fixture
2. Score updated (if goal)
3. Player statistics updated
4. Timeline updated

## Statistics Aggregation

### Player Statistics
- Calculated from all fixtures in a season
- Includes: appearances, goals, assists, cards
- Goals per match ratio
- Clean sheets (for goalkeepers)

### Team Statistics
- Played, won, drawn, lost
- Goals for/against, goal difference
- Clean sheets, failed to score
- Biggest win/loss
- Win/unbeaten streaks
- Average goals scored/conceded

## Frontend Routes

```javascript
/fixtures                    - List all fixtures
/fixtures/:id/result        - Enter/view match result
/statistics                 - Statistics dashboard
```

## Redux Actions

```javascript
enterResult(id, result)           - Enter match result
updateStatistics(id, statistics)  - Update match statistics
addMatchEvent(id, event)          - Add match event
deleteMatchEvent(id, eventId)     - Delete match event
verifyResult(id)                  - Verify result
getMatchTimeline(id)              - Get match timeline
```

## Usage Examples

### Enter Match Result
```javascript
const result = {
  homeScore: 2,
  awayScore: 1,
  halfTimeHomeScore: 1,
  halfTimeAwayScore: 0
};

await api.post(`/fixtures/${fixtureId}/result`, result);
```

### Add Goal Event
```javascript
const event = {
  type: 'goal',
  team: homeTeamId,
  player: playerId,
  minute: 23,
  addedTime: 0,
  assistedBy: assistPlayerId,
  additionalInfo: 'Header from corner'
};

await api.post(`/fixtures/${fixtureId}/events`, event);
```

### Update Statistics
```javascript
const statistics = {
  homeTeam: {
    possession: 58,
    shots: 12,
    shotsOnTarget: 6,
    corners: 5,
    fouls: 8
  },
  awayTeam: {
    possession: 42,
    shots: 8,
    shotsOnTarget: 3,
    corners: 3,
    fouls: 12
  }
};

await api.put(`/fixtures/${fixtureId}/statistics`, statistics);
```

## Best Practices

1. **Enter results promptly** after matches
2. **Add events in chronological order** for better timeline
3. **Include assist information** for goals when available
4. **Verify results** only after thorough review
5. **Use additional info** field for context
6. **Enter accurate statistics** for better analytics

## Error Handling

### Common Errors
- **Cannot modify verified result**: Result has been verified and locked
- **Fixture not found**: Invalid fixture ID
- **Invalid event type**: Event type not recognized
- **Player not found**: Player ID invalid or not in team
- **Permission denied**: User lacks required permission

## Future Enhancements

1. **Live match updates** with WebSocket
2. **Video highlights** integration
3. **Heat maps** and advanced analytics
4. **Mobile app** for on-field data entry
5. **Automated statistics** from video analysis
6. **Player ratings** system
7. **Match reports** generation
8. **Social media** integration for results
