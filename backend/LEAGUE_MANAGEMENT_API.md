# League Management API Documentation

## Overview
Complete API documentation for league, season, and division management in the Football League Management System.

---

## League Management

### GET /api/leagues
Get all leagues

**Access**: Public

**Query Parameters**:
- `isActive` (boolean) - Filter by active status
- `country` (string) - Filter by country
- `search` (string) - Search in name and description

**Response**:
```json
{
  "success": true,
  "count": 5,
  "data": [
    {
      "_id": "...",
      "name": "Premier League",
      "country": "England",
      "description": "...",
      "isActive": true,
      "settings": {
        "pointsForWin": 3,
        "pointsForDraw": 1,
        "pointsForLoss": 0,
        "maxTeamsPerDivision": 20
      },
      "createdBy": {...},
      "createdAt": "...",
      "updatedAt": "..."
    }
  ]
}
```

### GET /api/leagues/:id
Get single league with statistics

**Access**: Public

**Response**:
```json
{
  "success": true,
  "data": {
    "_id": "...",
    "name": "Premier League",
    "seasonsCount": 5,
    "activeSeason": {...}
  }
}
```

### POST /api/leagues
Create new league

**Access**: SUPERADMIN

**Request Body**:
```json
{
  "name": "Premier League",
  "description": "Top tier football league",
  "country": "England",
  "region": "London",
  "contactEmail": "contact@league.com",
  "contactPhone": "+44...",
  "website": "https://...",
  "isActive": true,
  "settings": {
    "pointsForWin": 3,
    "pointsForDraw": 1,
    "pointsForLoss": 0,
    "maxTeamsPerDivision": 20,
    "minPlayersPerTeam": 11,
    "maxPlayersPerTeam": 25,
    "maxSubstitutions": 5,
    "matchDuration": 90
  }
}
```

### PUT /api/leagues/:id
Update league

**Access**: LEAGUE_ADMIN+

**Request Body**: Same as POST (partial updates allowed)

### DELETE /api/leagues/:id
Delete league

**Access**: SUPERADMIN

**Note**: Cannot delete league with existing seasons

### GET /api/leagues/:id/stats
Get league statistics

**Access**: Public

**Response**:
```json
{
  "success": true,
  "data": {
    "totalSeasons": 10,
    "activeSeasons": 1,
    "totalDivisions": 4,
    "totalTeams": 80,
    "activeTeams": 75
  }
}
```

### PUT /api/leagues/:id/settings
Update league settings only

**Access**: LEAGUE_ADMIN+

**Request Body**:
```json
{
  "pointsForWin": 3,
  "pointsForDraw": 1,
  "maxSubstitutions": 5
}
```

### GET /api/leagues/:id/export
Export complete league data

**Access**: LEAGUE_ADMIN+

**Response**:
```json
{
  "success": true,
  "data": {
    "league": {...},
    "seasons": [...],
    "divisions": [...],
    "teams": [...],
    "exportDate": "...",
    "version": "1.0"
  }
}
```

---

## Season Management

### GET /api/leagues/:leagueId/seasons
Get all seasons for a league

**Access**: Public

**Query Parameters**:
- `status` (string) - Filter by status (upcoming, registration, active, completed, cancelled)

**Response**:
```json
{
  "success": true,
  "count": 3,
  "data": [
    {
      "_id": "...",
      "name": "2024/2025",
      "league": {...},
      "startDate": "2024-08-01",
      "endDate": "2025-05-31",
      "status": "active",
      "registrationStartDate": "2024-06-01",
      "registrationEndDate": "2024-07-31"
    }
  ]
}
```

### GET /api/seasons/:id
Get single season

**Access**: Public

**Response**:
```json
{
  "success": true,
  "data": {
    "_id": "...",
    "name": "2024/2025",
    "divisionsCount": 4
  }
}
```

### POST /api/leagues/:leagueId/seasons
Create new season

**Access**: LEAGUE_ADMIN+

**Request Body**:
```json
{
  "name": "2024/2025",
  "startDate": "2024-08-01",
  "endDate": "2025-05-31",
  "registrationStartDate": "2024-06-01",
  "registrationEndDate": "2024-07-31",
  "status": "upcoming",
  "description": "Season description"
}
```

**Validation**:
- End date must be after start date
- Season name must be unique per league

### PUT /api/seasons/:id
Update season

**Access**: LEAGUE_ADMIN+

**Request Body**: Same as POST (partial updates allowed)

### DELETE /api/seasons/:id
Delete season

**Access**: LEAGUE_ADMIN+

**Note**: Cannot delete season with existing divisions

### PUT /api/seasons/:id/activate
Activate season (deactivates others in same league)

**Access**: LEAGUE_ADMIN+

**Response**:
```json
{
  "success": true,
  "data": {
    "_id": "...",
    "status": "active"
  }
}
```

### GET /api/seasons/:id/stats
Get season statistics

**Access**: Public

**Response**:
```json
{
  "success": true,
  "data": {
    "totalDivisions": 4,
    "totalFixtures": 380,
    "completedFixtures": 200,
    "upcomingFixtures": 180
  }
}
```

---

## Division Management

### GET /api/seasons/:seasonId/divisions
Get all divisions for a season

**Access**: Public

**Response**:
```json
{
  "success": true,
  "count": 4,
  "data": [
    {
      "_id": "...",
      "name": "Premier Division",
      "season": {...},
      "league": {...},
      "level": "premier",
      "maxTeams": 20,
      "teams": [...],
      "isActive": true
    }
  ]
}
```

### GET /api/divisions/:id
Get single division

**Access**: Public

**Response**:
```json
{
  "success": true,
  "data": {
    "_id": "...",
    "name": "Premier Division",
    "teams": [...],
    "fixturesCount": 380
  }
}
```

### POST /api/seasons/:seasonId/divisions
Create new division

**Access**: LEAGUE_ADMIN+

**Request Body**:
```json
{
  "name": "Premier Division",
  "level": "premier",
  "description": "Top tier division",
  "maxTeams": 20,
  "isActive": true
}
```

**Validation**:
- Division name must be unique per season

### PUT /api/divisions/:id
Update division

**Access**: LEAGUE_MANAGER+

**Request Body**: Same as POST (partial updates allowed)

### DELETE /api/divisions/:id
Delete division

**Access**: LEAGUE_ADMIN+

**Note**: 
- Cannot delete division with existing fixtures
- Automatically deletes associated standings

### POST /api/divisions/:id/teams
Add team to division

**Access**: LEAGUE_MANAGER+

**Request Body**:
```json
{
  "teamId": "..."
}
```

**Actions**:
- Adds team to division
- Updates team's division and season
- Creates standing entry for team

**Validation**:
- Team must exist
- Team not already in division
- Division not full (maxTeams limit)

### DELETE /api/divisions/:id/teams/:teamId
Remove team from division

**Access**: LEAGUE_MANAGER+

**Actions**:
- Removes team from division
- Deletes standing entry

---

## Nested Routes

The API uses nested routes for hierarchical resources:

```
/api/leagues/:leagueId/seasons
/api/seasons/:seasonId/divisions
```

This structure reflects the data hierarchy:
- League → Seasons → Divisions → Teams

---

## Common Response Codes

- `200` - Success
- `201` - Created
- `400` - Bad Request (validation error)
- `401` - Unauthorized (not authenticated)
- `403` - Forbidden (insufficient permissions)
- `404` - Not Found
- `500` - Server Error

---

## Error Response Format

```json
{
  "success": false,
  "error": "Error message here"
}
```

---

## Audit Logging

All create, update, and delete operations are automatically logged with:
- User who performed the action
- Action type
- Entity type and ID
- Before/after values (for updates)
- IP address and user agent
- Timestamp

---

## Data Export Format

Exported league data includes:
- Complete league information
- All seasons
- All divisions
- All teams
- Export metadata (date, version)

The export is in JSON format and can be used for:
- Backups
- Data migration
- Reporting
- Analysis

---

## Best Practices

1. **Always check permissions** before allowing operations
2. **Validate dates** - ensure end dates are after start dates
3. **Check dependencies** before deletion
4. **Use transactions** for operations affecting multiple collections
5. **Log all administrative actions** for audit trail
6. **Implement pagination** for large result sets
7. **Cache frequently accessed data** (league settings, active seasons)

---

## Example Workflows

### Creating a Complete League Structure

1. Create League (SUPERADMIN)
```
POST /api/leagues
```

2. Create Season (LEAGUE_ADMIN)
```
POST /api/leagues/:leagueId/seasons
```

3. Create Divisions (LEAGUE_ADMIN)
```
POST /api/seasons/:seasonId/divisions
```

4. Add Teams to Divisions (LEAGUE_MANAGER)
```
POST /api/divisions/:divisionId/teams
```

### Activating a New Season

1. Create new season
2. Create divisions for new season
3. Activate the season (deactivates previous)
```
PUT /api/seasons/:id/activate
```

### Exporting League Data

1. Get league data
```
GET /api/leagues/:id/export
```

2. Save JSON file locally
3. Use for backup or migration

---

This API provides complete league management capabilities with proper access control, validation, and audit logging.
