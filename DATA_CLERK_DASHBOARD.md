# Data Clerk Dashboard System

## Overview
Real-time match center interface for comprehensive statistics entry during live matches. Enables data clerks to record match events, statistics, and player performance metrics in real-time.

## Features

### 1. Live Match Center
- **Match Selection Panel**: List of live and upcoming matches
- **Real-time Updates**: Auto-refresh every 30 seconds
- **Connection Status**: Visual indicator for online/offline status
- **Match Filtering**: Filter by league or status
- **Quick Access**: One-click selection to begin data entry

### 2. Match Header Display
- **Team Names**: Large display of both teams
- **Live Score**: Real-time score updates
- **Half-Time Score**: Display of HT score
- **Match Details**: Date, time, venue, referee information
- **League/Division**: Competition and round information
- **Visual Design**: Color-coded header with team branding

### 3. Match Status Control
- **Start Match**: Change status from scheduled to live
- **End Match**: Complete the match and finalize data
- **Status Indicators**: Visual chips showing current status
- **Auto-Save**: Automatic data saving every 30 seconds
- **Manual Save**: On-demand save functionality
- **Last Saved**: Timestamp of last save operation

### 4. Match Events Entry

#### Event Types
- **Goals**: Regular goals, penalty goals, own goals
- **Cards**: Yellow cards, red cards
- **Substitutions**: Player in/out with minute
- **Injuries**: Player injury with severity
- **Penalty Miss**: Failed penalty attempts
- **VAR Decisions**: Video assistant referee decisions

#### Event Details
- **Minute**: Match minute (0-120)
- **Added Time**: Stoppage time minutes
- **Player**: Player involved in event
- **Team**: Home or away team
- **Additional Info**: Notes and context
- **Assist**: Goal assist player (for goals)
- **Player Out**: Substituted player (for subs)

#### Event Management
- **Quick Actions**: One-click buttons for common events
- **Event Timeline**: Chronological list of all events
- **Edit/Delete**: Modify or remove events
- **Auto Score Update**: Automatic score calculation
- **Event Icons**: Visual indicators for event types
- **Color Coding**: Status-based color schemes

### 5. Match Statistics Entry

#### Team Statistics
- **Possession**: Interactive slider (0-100%)
- **Shots**: Total shots and shots on target
- **Passes**: Total passes and pass accuracy %
- **Corners**: Corner kicks awarded
- **Fouls**: Fouls committed
- **Offsides**: Offside calls
- **Cards**: Yellow and red cards
- **Tackles**: Successful tackles
- **Saves**: Goalkeeper saves

#### Statistics Features
- **Dual Entry**: Separate forms for home and away teams
- **Auto-Calculation**: Possession auto-adjusts to 100%
- **Validation**: Min/max limits on all fields
- **Real-time Updates**: Instant visual feedback
- **Batch Save**: Save all statistics at once

### 6. Player Performance Metrics (In Development)

#### Individual Metrics
- **Rating**: Player rating (1-10)
- **Distance**: Distance covered in km
- **Tackles**: Successful tackles
- **Duels Won**: Physical duels won
- **Key Passes**: Passes leading to shots
- **Crosses**: Successful crosses
- **Dribbles**: Successful dribbles
- **Interceptions**: Ball interceptions
- **Clearances**: Defensive clearances
- **Shots**: Shots taken
- **Pass Accuracy**: Pass completion %
- **Aerial Duels**: Aerial duels won

#### Performance Features
- **Accordion View**: Expandable player cards
- **Team Grouping**: Organized by team
- **Lineup Integration**: Uses match lineups
- **Bulk Entry**: Enter metrics for all players
- **Save Functionality**: Batch save all metrics

### 7. Data Entry History
- **Recent Matches**: List of matches with data entered
- **Match Details**: Teams, scores, dates
- **Status Display**: Current match status
- **Last Updated**: Timestamp of last edit
- **Quick Access**: Click to view/edit past entries
- **Filtering**: Filter by date, league, status

## Backend API Endpoints

### Live Matches
```
GET /api/data-clerk/live-matches?leagueId=
- Returns: Live and upcoming matches (last 24h to next 6h)
- Auth: TEAM_MANAGER role required (DATA_CLERK equivalent)
```

### Match Details
```
GET /api/data-clerk/matches/:fixtureId
- Returns: Complete fixture details with lineups
- Auth: TEAM_MANAGER role required
```

### Match Status
```
PUT /api/data-clerk/matches/:fixtureId/status
Body: { status: 'live' | 'completed' | 'postponed' | 'abandoned' }
- Updates match status
- Logs audit trail
- Auth: TEAM_MANAGER role required
```

### Add Match Event
```
POST /api/data-clerk/matches/:fixtureId/events
Body: {
  type, team, player, minute, addedTime,
  additionalInfo, playerOut, assistedBy
}
- Adds event to match
- Auto-updates score for goals
- Updates card statistics
- Logs audit trail
- Auth: TEAM_MANAGER role required
```

### Delete Match Event
```
DELETE /api/data-clerk/matches/:fixtureId/events/:eventId
- Removes event from match
- Adjusts score if goal deleted
- Logs audit trail
- Auth: TEAM_MANAGER role required
```

### Update Match Statistics
```
PUT /api/data-clerk/matches/:fixtureId/statistics
Body: {
  homeTeam: { possession, shots, passes, ... },
  awayTeam: { possession, shots, passes, ... }
}
- Updates match statistics
- Logs audit trail
- Auth: TEAM_MANAGER role required
```

### Update Half-Time Score
```
PUT /api/data-clerk/matches/:fixtureId/halftime
Body: { halfTimeHomeScore, halfTimeAwayScore }
- Records half-time score
- Logs audit trail
- Auth: TEAM_MANAGER role required
```

### Data Entry History
```
GET /api/data-clerk/history?limit=20
- Returns: Matches where user entered data
- Sorted by most recent
- Auth: TEAM_MANAGER role required
```

### Team Players
```
GET /api/data-clerk/teams/:teamId/players
- Returns: Team roster for event entry
- Auth: TEAM_MANAGER role required
```

## Frontend Components

### Main Dashboard
**File**: `frontend/src/pages/data-clerk/DataClerkDashboard.js`
- Two-tab interface (Live Match Center, Entry History)
- Connection status indicator
- Role-based access control
- Auto-refresh functionality

### Component Files
1. **LiveMatchCenter.js**: Main match center with selector and entry panels
2. **MatchSelector.js**: List of live/upcoming matches
3. **MatchDataEntry.js**: Main data entry interface with tabs
4. **MatchHeader.js**: Match details header display
5. **MatchEvents.js**: Event entry and timeline
6. **MatchStatistics.js**: Statistics entry forms
7. **PlayerPerformance.js**: Player metrics entry (in development)
8. **DataEntryHistory.js**: Historical data entry records

## Data Flow

### Match Selection Flow
1. Data clerk opens dashboard
2. System fetches live/upcoming matches
3. Clerk selects match from list
4. System loads match details and lineups
5. Data entry interface displays

### Event Entry Flow
1. Clerk clicks quick action or add event
2. Dialog opens with event form
3. Clerk selects team, player, minute, type
4. System validates input
5. Event added to timeline
6. Score auto-updates if goal
7. Audit log created
8. Match details refreshed

### Statistics Update Flow
1. Clerk enters statistics for both teams
2. Possession slider auto-balances
3. Clerk clicks save
4. System validates all fields
5. Statistics saved to database
6. Audit log created
7. Success message displayed

### Auto-Save Flow
1. Auto-save enabled by default
2. Timer triggers every 30 seconds
3. Timestamp updated
4. No data sent (passive save)
5. Manual save sends actual data

## Security & Permissions

### Role Requirements
- All endpoints require TEAM_MANAGER role (20) or higher
- Used as DATA_CLERK equivalent role
- Future: Dedicated DATA_CLERK role at same level

### Audit Logging
All actions logged:
- Match status changes
- Event additions/deletions
- Statistics updates
- Half-time score updates

### Data Validation
- Event minute: 0-120
- Added time: 0-15
- Possession: 0-100% (auto-balanced)
- Statistics: Min/max limits enforced
- Required fields validated

## UI/UX Features

### Real-Time Updates
- Auto-refresh matches every 30 seconds
- Connection status monitoring
- Live score updates
- Event timeline updates

### Visual Indicators
- Status chips (live, completed, scheduled)
- Event type icons (goal, card, sub, injury)
- Color coding (success, warning, error)
- Connection status (connected/disconnected)

### Responsive Design
- Mobile-friendly layout
- Scrollable tabs
- Touch-friendly controls
- Adaptive grid system

### User Feedback
- Success/error alerts
- Loading states
- Save confirmations
- Last saved timestamp

## Integration Points

### With Fixture System
- Fetches live matches
- Updates match status
- Adds events to fixtures
- Updates scores and statistics

### With Team System
- Fetches team rosters
- Displays player information
- Links events to players

### With Audit System
- Logs all data entry actions
- Tracks user activity
- Records timestamps

### With Lineup System
- Fetches match lineups
- Displays starting XI
- Shows substitutes

## Future Enhancements

### Real-Time Sync
- WebSocket integration
- Live updates across clients
- Collaborative data entry
- Conflict resolution

### Advanced Features
- Video integration for event verification
- GPS tracking for player metrics
- Automated event detection (AI)
- Voice commands for hands-free entry
- Mobile app for on-field use

### Analytics
- Data quality scoring
- Entry speed metrics
- Accuracy tracking
- Performance reports

### Player Performance
- Complete PlayerPerformance model
- Heat maps
- Touch maps
- Advanced metrics (xG, xA)
- Video clips for events

## Testing Recommendations

### Unit Tests
- Component rendering
- Form validation
- Event calculations
- Score updates

### Integration Tests
- API endpoint responses
- Database operations
- Audit logging
- Real-time updates

### E2E Tests
- Complete match entry workflow
- Event addition/deletion
- Statistics entry
- History viewing

## Deployment Notes

### Environment Variables
- API base URL
- WebSocket URL (future)
- Auto-refresh interval
- Auto-save interval

### Dependencies
- @mui/material
- @mui/icons-material
- date-fns
- axios
- react-router-dom

### Browser Support
- Modern browsers required
- WebSocket support (future)
- Local storage for offline mode (future)

## Performance Considerations

### Optimization
- Debounced auto-save
- Lazy loading of player lists
- Pagination for history
- Caching of team rosters

### Scalability
- Handle multiple concurrent matches
- Support high-frequency updates
- Efficient event storage
- Optimized queries

## Documentation
- API documentation in controller comments
- Component prop documentation
- User guide for data clerks
- Training materials
