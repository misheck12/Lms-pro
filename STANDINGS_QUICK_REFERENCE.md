# Standings System - Quick Reference

## 🚀 Quick Start

### View Standings
```
Navigate to: /standings/:divisionId
```

### Export Standings
```
Click Export → Select Format (JSON/CSV/PDF)
```

### Create Snapshot (LEAGUE_MANAGER+)
```
POST /api/standings/divisions/:divisionId/standings/snapshot
Body: { seasonId, matchweek }
```

## 📊 API Endpoints

### GET Endpoints
```
/standings/divisions/:divisionId/standings
  → Get current standings

/standings/divisions/:divisionId/standings/export?format=pdf
  → Export standings (json|csv|pdf|detailed)

/standings/divisions/:divisionId/standings/history
  → Get historical snapshots

/standings/divisions/:divisionId/standings/compare?matchweek1=10&matchweek2=15
  → Compare two matchweeks

/standings/teams/:teamId/position-trend?divisionId=X&seasonId=Y
  → Get team position over time

/standings/:id
  → Get single standing details

/standings/teams/:teamId/standings
  → Get team's standing history
```

### POST Endpoints
```
/standings/divisions/:divisionId/standings/recalculate
  → Recalculate all standings (LEAGUE_MANAGER+)

/standings/divisions/:divisionId/standings/snapshot
  → Create historical snapshot (LEAGUE_MANAGER+)
```

## 🏆 Tie-Breaker Rules (in order)

1. **Points** - Total points
2. **Goal Difference** - GF - GA
3. **Goals Scored** - Total goals
4. **H2H Points** - Points in matches between tied teams
5. **H2H Goal Difference** - GD in H2H matches
6. **H2H Goals Scored** - Goals in H2H matches
7. **H2H Away Goals** - Away goals in H2H matches
8. **Total Away Goals** - All away goals
9. **Total Wins** - Number of wins
10. **Alphabetical** - Team name

## 📈 Statistics Tracked

### Overall
- Played, Won, Drawn, Lost
- Goals For, Goals Against, Goal Difference
- Points

### Home/Away
- Separate P-W-D-L-GF-GA for home and away

### Additional
- Form (last 5 matches: W/D/L)
- Current streak (type and count)
- Clean sheets
- Failed to score
- Position (current, previous, highest, lowest)

## 🎨 UI Features

### Enhanced Standings Component

**Tab 1: Overall**
- Full league table
- Position indicators (↑↓)
- Color-coded positions
- Form chips

**Tab 2: Home/Away**
- Side-by-side tables
- Separate rankings

**Tab 3: Statistics**
- Top 5 teams
- Win rate bars
- Performance cards

### Position Trend Chart
- Line chart
- Multi-team comparison (max 5)
- Matchweek tracking

## 📥 Export Formats

### JSON
```json
{
  "metadata": { ... },
  "standings": [
    {
      "position": 1,
      "team": "Team Name",
      "points": 33,
      ...
    }
  ]
}
```

### CSV
```
Position,Team,Played,Won,Drawn,Lost,...
1,Team Name,15,10,3,2,...
```

### PDF
- Professional league table
- Color-coded positions
- Complete statistics
- Legend included

### Detailed JSON
- Complete statistics
- Home/Away breakdown
- All metadata

## 🔐 Permissions

| Action | Required Role |
|--------|---------------|
| View standings | VIEWER (0) |
| Export | VIEWER (0) |
| Recalculate | LEAGUE_MANAGER (60) |
| Create snapshot | LEAGUE_MANAGER (60) |

## 💡 Common Tasks

### After Each Matchweek
```javascript
// 1. Results are entered automatically
// 2. Standings update automatically
// 3. Create snapshot for history
await api.post(`/standings/divisions/${divisionId}/standings/snapshot`, {
  seasonId,
  matchweek: currentMatchweek
});
```

### Export for Reports
```javascript
// Get PDF for printing
const response = await api.get(
  `/standings/divisions/${divisionId}/standings/export`,
  { params: { format: 'pdf' }, responseType: 'blob' }
);
// Download automatically
```

### Analyze Team Performance
```javascript
// Get position trend
const trend = await api.get(
  `/standings/teams/${teamId}/position-trend`,
  { params: { divisionId, seasonId } }
);
// Display in chart
```

### Compare Progress
```javascript
// Compare two matchweeks
const comparison = await api.get(
  `/standings/divisions/${divisionId}/standings/compare`,
  { params: { matchweek1: 10, matchweek2: 15 } }
);
```

## 🎯 Color Coding

| Color | Meaning | Positions |
|-------|---------|-----------|
| 🟢 Green | Champions League | 1-4 |
| 🔵 Blue | Europa League | 5-6 |
| ⚪ White | Mid-table | 7-17 |
| 🔴 Red | Relegation | 18-20 |

## 📊 Form Indicators

| Symbol | Meaning | Color |
|--------|---------|-------|
| W | Win | Green |
| D | Draw | Gray |
| L | Loss | Red |

## 🔄 Automatic Updates

Standings update automatically when:
- Match result is entered
- Match result is verified
- Recalculate is triggered

## ⚡ Performance Tips

1. **Create snapshots regularly** - After each matchweek
2. **Use simple view** for quick loading
3. **Export detailed JSON** for comprehensive analysis
4. **Limit trend chart** to 5 teams max
5. **Cache export files** for repeated downloads

## 🐛 Troubleshooting

### Standings not updating
```
→ Check if result is marked as 'completed'
→ Try manual recalculate
→ Verify league points configuration
```

### Export not working
```
→ Check format parameter
→ Verify division has standings
→ Check browser download settings
```

### Position trend empty
```
→ Create snapshots first
→ Snapshots needed after each matchweek
→ Historical data builds over time
```

### Tie-breaker not working
```
→ Ensure all fixtures are completed
→ Check head-to-head fixtures exist
→ Verify result data is accurate
```

## 📱 Mobile Support

All components are responsive:
- Tables scroll horizontally
- Charts adapt to screen size
- Export works on mobile
- Touch-friendly interface

## 🔗 Related Systems

- **Match Results** → Updates standings
- **Fixtures** → Provides match data
- **Teams** → Team information
- **Statistics** → Additional analytics

## 📚 Documentation

- **STANDINGS_SYSTEM.md** - Complete documentation
- **STANDINGS_IMPLEMENTATION_SUMMARY.md** - Implementation details
- **QUICK_START.md** - General system guide

## 🎉 Quick Tips

1. ✅ Standings update automatically on result entry
2. ✅ Create snapshots for historical tracking
3. ✅ Use PDF export for official documents
4. ✅ Use CSV export for spreadsheet analysis
5. ✅ Monitor position trends for performance insights
6. ✅ Compare matchweeks to track progress
7. ✅ Check tie-breaker rules for close competitions
8. ✅ Export regularly for backup

## 🚀 Next Steps

1. Enter match results
2. View updated standings
3. Create matchweek snapshot
4. Export for reports
5. Analyze trends
6. Compare progress

**Happy Managing! ⚽📊**
