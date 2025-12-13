# Dynamic Standings System Documentation

## Overview
Comprehensive standings management system with automatic calculations, tie-breaker rules, historical tracking, and multi-format export capabilities.

## Features

### 1. Automatic Point Calculation
- **Real-time updates** when match results are entered
- **Configurable points system** (default: Win=3, Draw=1, Loss=0)
- **Automatic recalculation** on demand
- **Home/Away breakdown** tracking
- **Form tracking** (last 5 matches)

### 2. Tie-Breaker Rules (FIFA/UEFA Standard)
The system applies the following tie-breaker rules in order:

1. **Points** - Total points earned
2. **Goal Difference** - Goals scored minus goals conceded
3. **Goals Scored** - Total goals scored
4. **Head-to-Head Points** - Points earned in matches between tied teams
5. **Head-to-Head Goal Difference** - GD in matches between tied teams
6. **Head-to-Head Goals Scored** - Goals scored in matches between tied teams
7. **Away Goals in Head-to-Head** - Away goals in matches between tied teams
8. **Total Away Goals** - Total away goals in all matches
9. **Total Wins** - Number of matches won
10. **Alphabetical Order** - Team name (as final tie-breaker)

### 3. Historical Tracking
- **Matchweek snapshots** - Save standings after each matchweek
- **Position trends** - Track team position changes over time
- **Comparison tool** - Compare standings between any two matchweeks
- **Historical analysis** - View team performance progression

### 4. Export Functionality
Export standings in multiple formats:
- **JSON** - Standard format with metadata
- **Detailed JSON** - Complete statistics and breakdowns
- **CSV** - Spreadsheet-compatible format
- **PDF** - Professional league table document

### 5. Advanced Statistics
- **Clean sheets** tracking
- **Failed to score** tracking
- **Current streak** (wins, draws, losses)
- **Position changes** (up/down indicators)
- **Highest/lowest position** reached
- **Win percentage** calculations
- **Average goals** scored/conceded

## API Endpoints

### Standings Management
```
GET    /api/standings/divisions/:divisionId/standings
       - Get current standings for a division
       - Query params: seasonId

GET    /api/standings/:id
       - Get single team standing details

POST   /api/standings/divisions/:divisionId/standings/recalculate
       - Recalculate all standings (LEAGUE_MANAGER+)
       - Body: { seasonId }
```

### Export Endpoints
```
GET    /api/standings/divisions/:divisionId/standings/export
       - Export standings in various formats
       - Query params: seasonId, format (json|csv|pdf|detailed)
       - Returns: File download
```

### Historical Tracking
```
POST   /api/standings/divisions/:divisionId/standings/snapshot
       - Create standings snapshot for a matchweek
       - Body: { seasonId, matchweek }
       - Access: LEAGUE_MANAGER+

GET    /api/standings/divisions/:divisionId/standings/history
       - Get all historical snapshots
       - Query params: seasonId

GET    /api/standings/divisions/:divisionId/standings/compare
       - Compare standings between two matchweeks
       - Query params: seasonId, matchweek1, matchweek2
```

### Team-Specific Endpoints
```
GET    /api/standings/teams/:teamId/standings
       - Get team's standing history across seasons

GET    /api/standings/teams/:teamId/position-trend
       - Get team's position trend over time
       - Query params: divisionId, seasonId
```

## Data Models

### Standing Model
```javascript
{
  league: ObjectId,
  season: ObjectId,
  division: ObjectId,
  team: ObjectId,
  
  // Overall statistics
  played: Number,
  won: Number,
  drawn: Number,
  lost: Number,
  goalsFor: Number,
  goalsAgainst: Number,
  goalDifference: Number,
  points: Number,
  
  // Home/Away breakdown
  home: {
    played, won, drawn, lost,
    goalsFor, goalsAgainst
  },
  away: {
    played, won, drawn, lost,
    goalsFor, goalsAgainst
  },
  
  // Form and streaks
  form: ['W', 'D', 'L'], // Last 5 matches
  currentStreak: {
    type: 'W'|'D'|'L',
    count: Number
  },
  
  // Additional stats
  cleanSheets: Number,
  failedToScore: Number,
  
  // Position tracking
  previousPosition: Number,
  highestPosition: Number,
  lowestPosition: Number
}
```

### StandingHistory Model
```javascript
{
  league: ObjectId,
  season: ObjectId,
  division: ObjectId,
  snapshotDate: Date,
  matchweek: Number,
  
  standings: [{
    position: Number,
    team: ObjectId,
    played: Number,
    won: Number,
    drawn: Number,
    lost: Number,
    goalsFor: Number,
    goalsAgainst: Number,
    goalDifference: Number,
    points: Number,
    form: [String],
    positionChange: Number
  }]
}
```

## Frontend Components

### 1. EnhancedStandings Component
**Location**: `frontend/src/pages/standings/EnhancedStandings.js`

Main standings component with three tabs:

#### Tab 1: Overall Table
- Full league table with all statistics
- Position indicators (up/down arrows)
- Color-coded positions (Champions League, Europa, Relegation)
- Form chips (last 5 matches)
- Click team for detailed view

#### Tab 2: Home/Away Tables
- Side-by-side comparison
- Separate rankings for home and away performance
- Identifies home/away specialists

#### Tab 3: Statistics
- Top 5 teams with detailed stats
- Win rate progress bars
- Clean sheets and streaks
- Visual performance indicators

**Features**:
- Export menu (JSON, CSV, PDF, Detailed)
- Recalculate button (LEAGUE_MANAGER+)
- Responsive design
- Legend with color explanations

### 2. PositionTrendChart Component
**Location**: `frontend/src/components/PositionTrendChart.js`

Visual position tracking over time:
- Line chart showing position changes
- Multi-team comparison (up to 5 teams)
- Matchweek-by-matchweek tracking
- Interactive team selection
- Color-coded lines

### 3. StandingsTable Component (Simple)
**Location**: `frontend/src/pages/standings/StandingsTable.js`

Basic standings table:
- Clean, simple layout
- Essential statistics only
- Quick loading
- Mobile-friendly

## Workflow

### Standard Workflow
```
1. Match result entered
   ↓
2. Standings automatically updated
   ↓
3. Tie-breaker rules applied
   ↓
4. Position changes calculated
   ↓
5. Form updated
   ↓
6. Streaks tracked
```

### Matchweek Snapshot Workflow
```
1. Matchweek completes
   ↓
2. LEAGUE_MANAGER creates snapshot
   ↓
3. Current standings saved to history
   ↓
4. Position changes recorded
   ↓
5. Historical data available for analysis
```

### Export Workflow
```
1. User clicks Export button
   ↓
2. Selects format (JSON/CSV/PDF)
   ↓
3. System generates file
   ↓
4. File downloads automatically
```

## Tie-Breaker Implementation

### Example Scenario
Three teams tied on 30 points:

```
Team A: 30 pts, +15 GD, 45 GF
Team B: 30 pts, +15 GD, 45 GF
Team C: 30 pts, +15 GD, 45 GF
```

System checks head-to-head:
```
Head-to-Head Results:
Team A vs Team B: 2-1, 1-1 (A: 4 pts, +1 GD)
Team A vs Team C: 1-0, 0-2 (A: 3 pts, -1 GD)
Team B vs Team C: 3-0, 1-1 (B: 4 pts, +3 GD)

Final Order:
1. Team B (4 H2H pts, +3 H2H GD)
2. Team A (4 H2H pts, +1 H2H GD)
3. Team C (1 H2H pt, -4 H2H GD)
```

## Export Formats

### JSON Export
```json
{
  "metadata": {
    "league": "Premier League",
    "season": "2024/25",
    "division": "Division 1",
    "exportDate": "2024-12-04T...",
    "totalTeams": 20
  },
  "standings": [
    {
      "position": 1,
      "team": "Team Name",
      "played": 15,
      "won": 10,
      "drawn": 3,
      "lost": 2,
      "goalsFor": 32,
      "goalsAgainst": 15,
      "goalDifference": 17,
      "points": 33,
      "form": "WWDWL",
      "homeRecord": "6-1-1",
      "awayRecord": "4-2-1",
      "cleanSheets": 7,
      "currentStreak": "2W"
    }
  ]
}
```

### CSV Export
```csv
Position,Team,Played,Won,Drawn,Lost,Goals For,Goals Against,Goal Difference,Points,Form,Home Record,Away Record,Clean Sheets,Failed to Score,Current Streak
1,Team Name,15,10,3,2,32,15,17,33,WWDWL,6-1-1,4-2-1,7,2,2W
```

### PDF Export
Professional league table with:
- League header and metadata
- Color-coded positions
- Complete statistics
- Legend and abbreviations
- Generated timestamp

## Usage Examples

### Get Current Standings
```javascript
const response = await api.get(`/standings/divisions/${divisionId}/standings`, {
  params: { seasonId }
});
const standings = response.data.data;
```

### Export to PDF
```javascript
const response = await api.get(
  `/standings/divisions/${divisionId}/standings/export`,
  {
    params: { format: 'pdf', seasonId },
    responseType: 'blob'
  }
);

const blob = response.data;
const url = window.URL.createObjectURL(blob);
const link = document.createElement('a');
link.href = url;
link.download = `standings-${Date.now()}.pdf`;
link.click();
```

### Create Snapshot
```javascript
await api.post(
  `/standings/divisions/${divisionId}/standings/snapshot`,
  {
    seasonId,
    matchweek: 15
  }
);
```

### Get Position Trend
```javascript
const response = await api.get(
  `/standings/teams/${teamId}/position-trend`,
  {
    params: { divisionId, seasonId }
  }
);
const trend = response.data.data;
// Returns: [{ matchweek: 1, position: 5, points: 3 }, ...]
```

### Compare Matchweeks
```javascript
const response = await api.get(
  `/standings/divisions/${divisionId}/standings/compare`,
  {
    params: {
      seasonId,
      matchweek1: 10,
      matchweek2: 15
    }
  }
);
const comparison = response.data.data;
```

## Best Practices

1. **Create snapshots regularly** after each matchweek for historical tracking
2. **Recalculate standings** if manual adjustments are made
3. **Export data** regularly for backup purposes
4. **Use detailed JSON** for comprehensive analysis
5. **Monitor tie-breaker scenarios** in close competitions
6. **Track position trends** for performance analysis

## Performance Considerations

### Optimizations
- Indexed queries on division, season, and points
- Efficient tie-breaker algorithm
- Cached head-to-head calculations
- Batch updates for recalculation
- Lazy loading for historical data

### Scalability
- Handles 100+ teams per division
- Supports multiple concurrent divisions
- Efficient snapshot storage
- Fast export generation

## Future Enhancements

1. **Fair Play Points** - Additional tie-breaker based on discipline
2. **Live Updates** - WebSocket for real-time standings
3. **Predictive Analysis** - Forecast final positions
4. **Mobile App** - Dedicated standings app
5. **Social Sharing** - Share standings on social media
6. **Custom Tie-Breakers** - League-specific rules
7. **Playoff Scenarios** - Calculate playoff possibilities
8. **Relegation Calculator** - Points needed to avoid relegation

## Error Handling

### Common Errors
- **Division not found**: Invalid division ID
- **No standings data**: No teams in division
- **Snapshot exists**: Snapshot already created for matchweek
- **Export failed**: Invalid format or missing data
- **Permission denied**: User lacks required permission

## Security

- **Public access** for viewing standings
- **LEAGUE_MANAGER+** required for recalculation
- **LEAGUE_MANAGER+** required for snapshots
- **Audit logging** for all modifications
- **Rate limiting** on export endpoints (recommended)

## Testing

### Test Scenarios
1. Basic standings calculation
2. Tie-breaker rules application
3. Head-to-head scenarios
4. Historical snapshot creation
5. Export format validation
6. Position trend accuracy
7. Comparison calculations

## Conclusion

The dynamic standings system provides a complete, professional solution for league table management with automatic calculations, comprehensive tie-breaker rules, historical tracking, and flexible export options. It's production-ready and scalable for leagues of any size.
