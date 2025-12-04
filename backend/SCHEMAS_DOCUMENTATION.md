# MongoDB Schemas Documentation

## Overview
This document describes all MongoDB schemas for the Football Management System with role-based access control.

**Note**: This system is specifically designed for football (soccer) leagues and competitions.

## Role-Based Access Control

### Roles Hierarchy (Numeric Values)
```javascript
SUPERADMIN: 100      // Full system access
LEAGUE_ADMIN: 80     // League-wide administration
LEAGUE_MANAGER: 60   // League operations management
TEAM_MANAGER: 40     // Team-specific management
REFEREE: 30          // Match officiating and result entry
DATA_CLERK: 20       // Data entry only
VIEWER: 0            // Read-only access
```

### Permission System
- Higher role values have more permissions
- Permissions can be league-specific or global
- Superadmin bypasses all permission checks

---

## Schema Definitions

### 1. User Schema
**Purpose**: Manages user accounts with role-based permissions

**Key Fields**:
- `role`: Numeric value from ROLES constant
- `leagues`: Array of league-specific role assignments
- `teams`: Array of team associations for team managers
- `isActive`: Account status flag

**Methods**:
- `hasPermission(requiredRole, leagueId)`: Check if user has permission
- `getRoleName()`: Get human-readable role name
- `matchPassword(password)`: Verify password

**Indexes**:
- `email`: Unique index for login
- `role`: For permission queries

---

### 2. League Schema
**Purpose**: Top-level organization for sports competitions

**Key Fields**:
- `name`: Unique league name
- `sport`: Type of sport (football, basketball, etc.)
- `settings`: Configuration for points, team limits, etc.
- `isActive`: League status

**Settings Object**:
```javascript
{
  pointsForWin: 3,
  pointsForDraw: 1,
  pointsForLoss: 0,
  maxTeamsPerDivision: 20,
  minPlayersPerTeam: 11,
  maxPlayersPerTeam: 25
}
```

**Virtual Fields**:
- `seasons`: All seasons for this league

---

### 3. Season Schema
**Purpose**: Time-bound competition period within a league

**Key Fields**:
- `league`: Reference to parent league
- `startDate` / `endDate`: Season duration
- `status`: upcoming, registration, active, completed, cancelled
- `registrationStartDate` / `registrationEndDate`: Team registration period

**Validations**:
- End date must be after start date
- Unique season name per league

**Virtual Fields**:
- `divisions`: All divisions in this season

---

### 4. Division Schema
**Purpose**: Groups teams within a season (e.g., Premier, First Division)

**Key Fields**:
- `season`: Reference to parent season
- `league`: Reference to parent league
- `level`: Division tier (premier, first, second, etc.)
- `teams`: Array of team references
- `maxTeams`: Maximum teams allowed

**Validations**:
- Cannot exceed maxTeams limit
- Unique division name per season

---

### 5. Team Schema
**Purpose**: Manages team information and roster

**Key Fields**:
- `league`, `division`, `season`: Organizational references
- `manager`: Team manager user reference
- `coaches`: Array of coaching staff with roles
- `players`: Embedded player documents (see Player subdocument)
- `homeVenue`: Venue information
- `maxPlayers`: Roster size limit

**Player Subdocument**:
```javascript
{
  user: ObjectId,           // Optional link to user account
  firstName: String,
  lastName: String,
  jerseyNumber: Number,
  position: String,
  dateOfBirth: Date,
  status: 'active' | 'injured' | 'suspended' | 'inactive',
  stats: {
    gamesPlayed: Number,
    goals: Number,
    assists: Number,
    yellowCards: Number,
    redCards: Number
  }
}
```

**Validations**:
- Unique jersey numbers within team
- Cannot exceed maxPlayers limit

**Methods**:
- `getActivePlayers()`: Returns only active players

---

### 6. Fixture Schema
**Purpose**: Manages match scheduling and results

**Key Fields**:
- `homeTeam` / `awayTeam`: Team references
- `scheduledDate`: Match date and time
- `venue`: Match location details
- `status`: scheduled, postponed, live, completed, cancelled, abandoned
- `referee`, `assistantReferees`, `fourthOfficial`: Match officials
- `result`: Score and match outcome
- `events`: Array of match events (goals, cards, substitutions)
- `statistics`: Detailed match statistics
- `isVerified`: Result verification flag

**Result Object**:
```javascript
{
  homeScore: Number,
  awayScore: Number,
  halfTimeHomeScore: Number,
  halfTimeAwayScore: Number,
  winner: 'home' | 'away' | 'draw' | null,
  penalties: { homeScore: Number, awayScore: Number }
}
```

**Match Event Object**:
```javascript
{
  type: 'goal' | 'own_goal' | 'penalty' | 'yellow_card' | 'red_card' | 'substitution' | 'injury',
  team: ObjectId,
  player: ObjectId,
  minute: Number,
  additionalInfo: String,
  playerOut: ObjectId  // For substitutions
}
```

**Validations**:
- Home and away teams must be different
- Completed fixtures must have scores

**Methods**:
- `determineWinner()`: Calculate match winner
- `addEvent(eventData)`: Add match event and update score

---

### 7. Standing Schema
**Purpose**: Tracks team performance and league table position

**Key Fields**:
- `team`, `division`, `season`, `league`: References
- `played`, `won`, `drawn`, `lost`: Match statistics
- `goalsFor`, `goalsAgainst`, `goalDifference`: Goal statistics
- `points`: Total points
- `home` / `away`: Venue-specific statistics
- `form`: Last 5 match results ['W', 'D', 'L']
- `currentStreak`: Current winning/drawing/losing streak
- `cleanSheets`: Matches without conceding
- `failedToScore`: Matches without scoring

**Automatic Calculations**:
- Goal difference calculated on save
- Points calculated based on league settings

**Methods**:
- `updateFromFixture(fixture, pointsConfig)`: Update standings from match result

**Indexes**:
- Unique: division + season + team
- Sorted: division + points + goalDifference

---

### 8. Notification Schema
**Purpose**: User notifications and alerts

**Key Fields**:
- `recipient`: User receiving notification
- `sender`: User who triggered notification (optional)
- `type`: Notification category
- `title` / `message`: Notification content
- `relatedEntity`: Link to related entity (fixture, team, etc.)
- `priority`: low, medium, high, urgent
- `isRead`: Read status
- `action`: Optional action button with URL
- `expiresAt`: Auto-delete date

**Notification Types**:
- fixture_scheduled, fixture_updated, fixture_cancelled
- result_posted
- team_invitation, player_added, player_removed
- role_assigned
- league_announcement
- standing_updated
- system_alert

**Methods**:
- `markAsRead()`: Mark notification as read

**Static Methods**:
- `createNotification(data)`: Create single notification
- `sendBulkNotifications(recipients, data)`: Send to multiple users

---

### 9. AuditLog Schema
**Purpose**: Track all system actions for security and compliance

**Key Fields**:
- `user`: User who performed action
- `action`: Action type (see enum below)
- `entityType` / `entityId`: Affected entity
- `description`: Human-readable description
- `changes`: Before/after values for updates
- `ipAddress` / `userAgent`: Request metadata
- `status`: success, failure, pending
- `createdAt`: Auto-expires after 90 days

**Action Types**:
- User: login, logout, created, updated, deleted, role_changed
- League: created, updated, deleted
- Season: created, updated, deleted
- Team: created, updated, deleted, player_added, player_removed
- Fixture: created, updated, deleted, result_entered, result_verified
- Standing: updated, recalculated
- Other: data_export, settings_changed

**Static Methods**:
- `logAction(logData)`: Create audit log entry
- `getUserActivity(userId, limit)`: Get user's activity history
- `getEntityHistory(entityType, entityId, limit)`: Get entity change history

---

## Utility Functions

### Standing Calculator (`utils/standingCalculator.js`)

**Functions**:
1. `recalculateStandings(divisionId, seasonId)`: Recalculate entire division standings
2. `updateStandingsFromFixture(fixtureId)`: Update standings after single match
3. `getStandingsTable(divisionId, seasonId)`: Get formatted standings table

### Notification Service (`utils/notificationService.js`)

**Functions**:
1. `sendNotification(recipientId, data)`: Send to single user
2. `sendBulkNotifications(recipientIds, data)`: Send to multiple users
3. `notifyFixtureScheduled(fixture)`: Auto-notify about new match
4. `notifyResultPosted(fixture)`: Auto-notify about match result
5. `notifyRoleAssigned(userId, role, leagueName)`: Notify role change
6. `notifyPlayerAdded(teamId, playerName)`: Notify team about new player

---

## Middleware

### Authentication (`middleware/auth.js`)
- `protect`: Verify JWT token
- `authorize(...roles)`: Check user role

### Permissions (`middleware/permissions.js`)
- `checkPermission(permission)`: Verify user has permission
- `checkLeaguePermission(permission)`: Verify league-specific permission
- `checkTeamOwnership`: Verify team manager access

### Audit Logger (`middleware/auditLogger.js`)
- `auditLog(action, entityType)`: Auto-log actions
- `logAction(req, action, ...)`: Manual logging

---

## Indexes Summary

**Performance Optimizations**:
- User: email (unique), role
- League: name + sport, isActive
- Season: league + name (unique), status + startDate
- Division: season + name (unique), league + season
- Team: league + name, division + season, players.jerseyNumber
- Fixture: league + season + division, homeTeam + awayTeam + scheduledDate, status + scheduledDate
- Standing: division + season + team (unique), division + points + goalDifference
- Notification: recipient + isRead + createdAt, expiresAt (TTL)
- AuditLog: user + createdAt, action + createdAt, entityType + entityId + createdAt

---

## Usage Examples

### Creating a Complete League Structure
```javascript
// 1. Create League
const league = await League.create({
  name: "Premier League",
  sport: "football",
  country: "England",
  createdBy: adminUserId
});

// 2. Create Season
const season = await Season.create({
  name: "2024/2025",
  league: league._id,
  startDate: new Date("2024-08-01"),
  endDate: new Date("2025-05-31"),
  status: "active",
  createdBy: adminUserId
});

// 3. Create Division
const division = await Division.create({
  name: "Premier Division",
  season: season._id,
  league: league._id,
  level: "premier",
  createdBy: adminUserId
});

// 4. Create Teams and add to division
const team = await Team.create({
  name: "Manchester United",
  league: league._id,
  division: division._id,
  season: season._id,
  manager: managerUserId,
  createdBy: adminUserId
});
```

### Recording Match Result
```javascript
const fixture = await Fixture.findById(fixtureId);

// Add goals
fixture.addEvent({
  type: 'goal',
  team: homeTeamId,
  player: playerId,
  minute: 23
});

// Complete match
fixture.status = 'completed';
fixture.determineWinner();
await fixture.save();

// Update standings
await standingCalculator.updateStandingsFromFixture(fixtureId);

// Send notifications
await notificationService.notifyResultPosted(fixture);
```

This schema design provides a robust foundation for managing sports leagues with comprehensive role-based access control, audit logging, and automated notifications.
