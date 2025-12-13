# Data Clerk Dashboard - Quick Reference

## API Endpoints

### Live Matches
```
GET /api/data-clerk/live-matches?leagueId=
Auth: TEAM_MANAGER+
Returns: Live and upcoming matches
```

### Match Details
```
GET /api/data-clerk/matches/:fixtureId
Auth: TEAM_MANAGER+
Returns: Fixture details with lineups
```

### Match Status
```
PUT /api/data-clerk/matches/:fixtureId/status
Auth: TEAM_MANAGER+
Body: { status: 'live' | 'completed' | 'postponed' | 'abandoned' }
```

### Add Event
```
POST /api/data-clerk/matches/:fixtureId/events
Auth: TEAM_MANAGER+
Body: { type, team, player, minute, addedTime, additionalInfo, playerOut, assistedBy }
```

### Delete Event
```
DELETE /api/data-clerk/matches/:fixtureId/events/:eventId
Auth: TEAM_MANAGER+
```

### Update Statistics
```
PUT /api/data-clerk/matches/:fixtureId/statistics
Auth: TEAM_MANAGER+
Body: { homeTeam: {...}, awayTeam: {...} }
```

### Half-Time Score
```
PUT /api/data-clerk/matches/:fixtureId/halftime
Auth: TEAM_MANAGER+
Body: { halfTimeHomeScore, halfTimeAwayScore }
```

### Entry History
```
GET /api/data-clerk/history?limit=20
Auth: TEAM_MANAGER+
Returns: User's data entry history
```

### Team Players
```
GET /api/data-clerk/teams/:teamId/players
Auth: TEAM_MANAGER+
Returns: Team roster
```

## Frontend Routes

```
/data-clerk - Main dashboard (TEAM_MANAGER role required)
```

## Component Structure

```
DataClerkDashboard (Main)
├── LiveMatchCenter (Tab 0)
│   ├── MatchSelector
│   └── MatchDataEntry
│       ├── MatchHeader
│       ├── MatchEvents (Tab 0)
│       ├── MatchStatistics (Tab 1)
│       └── PlayerPerformance (Tab 2)
└── DataEntryHistory (Tab 1)
```

## Event Types

- `goal` - Regular goal
- `penalty_goal` - Penalty goal
- `own_goal` - Own goal
- `penalty_miss` - Missed penalty
- `yellow_card` - Yellow card
- `red_card` - Red card
- `substitution` - Player substitution
- `injury` - Player injury

## Statistics Fields

### Per Team (11 fields)
- Possession (0-100%)
- Shots (0-50)
- Shots on Target (0-50)
- Corners (0-30)
- Fouls (0-50)
- Offsides (0-30)
- Yellow Cards (0-10)
- Red Cards (0-5)
- Passes (0-1000)
- Pass Accuracy % (0-100)
- Tackles (0-100)
- Saves (0-30)

## Player Metrics (12 fields)

- Rating (1-10)
- Distance (km)
- Tackles
- Duels Won
- Key Passes
- Crosses
- Dribbles
- Interceptions
- Clearances
- Shots
- Pass Accuracy %
- Aerial Duels Won

## Quick Actions

### Match Status
- **Start Match**: scheduled → live
- **End Match**: live → completed

### Event Entry
- **Goal Button**: Quick add goal
- **Yellow Card Button**: Quick add yellow
- **Red Card Button**: Quick add red
- **Substitution Button**: Quick add sub
- **Injury Button**: Quick add injury

### Auto Features
- **Auto-Refresh**: Every 30 seconds
- **Auto-Save**: Every 30 seconds (timestamp only)
- **Auto Score**: Goals update score automatically
- **Auto Balance**: Possession totals 100%

## Data Flow

### Add Event Flow
1. Click quick action or add event
2. Select team
3. Select player
4. Enter minute and added time
5. Add optional info (assist, player out)
6. Submit
7. Score auto-updates
8. Timeline refreshes

### Update Statistics Flow
1. Enter home team stats
2. Enter away team stats
3. Adjust possession slider
4. Click save
5. Success message
6. Match refreshes

### Match Selection Flow
1. View live matches list
2. Click match
3. Match details load
4. Data entry interface displays
5. Begin entering data

## Keyboard Shortcuts (Future)

- `G` - Add goal
- `Y` - Add yellow card
- `R` - Add red card
- `S` - Add substitution
- `Ctrl+S` - Save statistics
- `Ctrl+R` - Refresh matches

## Common Tasks

### Start a Match
1. Select match from list
2. Click "Start Match" button
3. Status changes to LIVE
4. Begin data entry

### Add a Goal
1. Click "Goal" quick action
2. Select team
3. Select scorer
4. Enter minute
5. Optional: Select assist
6. Submit
7. Score updates automatically

### Record Half-Time
1. Enter HT scores in statistics tab
2. Or use dedicated HT endpoint
3. Scores display in header

### End a Match
1. Ensure all events recorded
2. Verify statistics complete
3. Click "End Match" button
4. Status changes to COMPLETED

## Troubleshooting

### Match Not Appearing
- Check match is within 24h window
- Verify match status (scheduled/live)
- Refresh matches list

### Event Not Saving
- Check all required fields filled
- Verify player selected
- Check minute is valid (0-120)
- Check network connection

### Score Not Updating
- Verify event type is goal-related
- Check team selection correct
- Refresh match details

### Statistics Not Saving
- Verify all fields have valid values
- Check possession totals 100%
- Ensure network connected

## Best Practices

### Data Entry
- Start match when kickoff occurs
- Record events in real-time
- Use quick actions for speed
- Add details in additional info
- Verify scores match reality

### Statistics
- Update possession regularly
- Record stats at half-time
- Final update at full-time
- Double-check accuracy
- Save frequently

### Event Timeline
- Keep chronological order
- Delete mistakes immediately
- Add context in notes
- Verify player names
- Check minute accuracy

## File Locations

### Backend
- Controller: `backend/controllers/dataClerkController.js`
- Routes: `backend/routes/dataClerk.js`
- Models: Fixture, MatchLineup, Team

### Frontend
- Main: `frontend/src/pages/data-clerk/DataClerkDashboard.js`
- Components: `frontend/src/pages/data-clerk/components/*.js`

### Documentation
- Full docs: `DATA_CLERK_DASHBOARD.md`
- Quick ref: `DATA_CLERK_QUICK_REFERENCE.md`
- Summary: `DATA_CLERK_IMPLEMENTATION_SUMMARY.md`

## Testing Checklist

- [ ] Live matches load correctly
- [ ] Match selection works
- [ ] Status changes work
- [ ] Events add correctly
- [ ] Events delete correctly
- [ ] Score updates automatically
- [ ] Statistics save correctly
- [ ] Possession auto-balances
- [ ] History displays correctly
- [ ] Auto-refresh works
- [ ] Connection status updates
- [ ] Mobile responsive
- [ ] Error handling works
- [ ] Audit logs created

## Support

For issues or questions:
1. Check documentation
2. Verify API endpoints
3. Check browser console
4. Review audit logs
5. Contact system administrator
