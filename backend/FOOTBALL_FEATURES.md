# Football-Specific Features

## Overview
This system is exclusively designed for football (soccer) league management with comprehensive features tailored to the sport.

---

## Football Positions

### Position Categories
1. **Goalkeeper (GK)**
2. **Defender**
   - Centre Back (CB)
   - Left Back (LB)
   - Right Back (RB)
   - Left Wing Back (LWB)
   - Right Wing Back (RWB)
   - Sweeper (SW)

3. **Midfielder**
   - Defensive Midfielder (CDM)
   - Central Midfielder (CM)
   - Attacking Midfielder (CAM)
   - Left Midfielder (LM)
   - Right Midfielder (RM)
   - Left Winger (LW)
   - Right Winger (RW)

4. **Forward**
   - Striker (ST)
   - Centre Forward (CF)
   - Left Forward (LF)
   - Right Forward (RF)

---

## Formations

Supported tactical formations:
- **4-4-2** - Classic balanced formation
- **4-3-3** - Attacking formation with wingers
- **4-2-3-1** - Modern defensive midfield setup
- **3-5-2** - Wing-back heavy formation
- **3-4-3** - Attacking three at the back
- **5-3-2** - Defensive formation
- **4-5-1** - Defensive midfield heavy
- **4-1-4-1** - Single pivot formation
- **3-4-2-1** - Christmas tree formation
- **4-3-2-1** - Narrow attacking formation

---

## Match Management

### Match Events
- **Goals**: Regular goals with assist tracking
- **Penalty Goals**: Penalty kicks scored
- **Penalty Misses**: Failed penalty attempts
- **Own Goals**: Goals scored against own team
- **Yellow Cards**: Cautions
- **Red Cards**: Dismissals
- **Substitutions**: Player changes (max 5 per team)
- **Injuries**: Player injury tracking
- **VAR Decisions**: Video Assistant Referee calls

### Match Statistics
Each team tracks:
- Possession percentage (0-100%)
- Total shots
- Shots on target
- Corners
- Fouls committed
- Offsides
- Yellow cards
- Red cards
- Total passes
- Pass accuracy percentage
- Tackles
- Goalkeeper saves

### Match Lineups
- **Starting XI**: Exactly 11 players with formation
- **Substitutes**: Bench players
- **Captain**: One designated captain per team
- **Goalkeeper**: Exactly one in starting XI
- **Player Ratings**: 0-10 scale
- **Minutes Played**: Tracking for each player

---

## Player Statistics

### Individual Player Stats
- **Appearances**: Total matches played
- **Goals**: Goals scored
- **Assists**: Goals assisted
- **Yellow Cards**: Total cautions
- **Red Cards**: Total dismissals
- **Clean Sheets**: Matches without conceding (for goalkeepers)
- **Minutes Played**: Total playing time

### Player Profile
- Jersey number (0-999, unique per team)
- Position (Goalkeeper, Defender, Midfielder, Forward)
- Detailed position (GK, CB, LB, etc.)
- Date of birth
- Nationality
- Photo
- Status (active, injured, suspended, inactive)

---

## Team Management

### Team Information
- Team name and short name (max 10 chars)
- Team logo
- Team colors (primary and secondary)
- Home venue with capacity
- Founded year
- Contact information

### Coaching Staff
- **Head Coach**: Main team manager
- **Assistant Coach**: Supporting coach
- **Goalkeeper Coach**: Specialist for goalkeepers
- **Fitness Coach**: Physical conditioning
- **Technical Director**: Overall technical strategy

### Roster Limits
- Minimum players: 11
- Maximum players: 25 (configurable)
- Unique jersey numbers enforced

---

## League Settings

### Points System
- Points for win: 3 (default, configurable)
- Points for draw: 1 (default, configurable)
- Points for loss: 0 (default, configurable)

### Match Settings
- Match duration: 90 minutes (default)
- Maximum substitutions: 5 (default)
- Extra time: Up to 120 minutes supported

### League Structure
- Multiple divisions per season
- Maximum teams per division: 20 (configurable)
- Promotion/relegation support

---

## Standings & Rankings

### Standings Calculation
Teams ranked by:
1. Total points
2. Goal difference
3. Goals scored

### Standings Data
- Matches played
- Wins, draws, losses
- Goals for and against
- Goal difference
- Total points
- Home record (separate stats)
- Away record (separate stats)
- Form (last 5 matches: W/D/L)
- Current streak (wins/draws/losses)
- Clean sheets
- Failed to score count

---

## Match Result Workflow

1. **Schedule Fixture**
   - Set date, time, venue
   - Assign referee and officials
   - Notify teams

2. **Submit Lineups**
   - Both teams submit starting XI
   - Select formation
   - Designate captain
   - List substitutes

3. **Record Match Events**
   - Goals with minute and scorer
   - Cards with player and minute
   - Substitutions with in/out players
   - Injuries

4. **Enter Statistics**
   - Possession, shots, corners, etc.
   - Data clerk enters stats
   - Optional: Player ratings

5. **Verify Result**
   - League manager verifies
   - Standings auto-update
   - Notifications sent

6. **Audit Trail**
   - All actions logged
   - Change history tracked
   - User accountability

---

## Notifications

### Automatic Notifications
- Fixture scheduled
- Fixture rescheduled or cancelled
- Match result posted
- Player added/removed from roster
- Role assigned
- League announcements
- Standing updates

### Notification Priorities
- **Urgent**: Critical system alerts
- **High**: Match results, role changes
- **Medium**: Fixture schedules, player changes
- **Low**: General announcements

---

## Role-Based Access

### Football-Specific Permissions

**SUPERADMIN (100)**
- Full system access
- Create/delete leagues
- Manage all users

**LEAGUE_ADMIN (80)**
- Manage league settings
- Create seasons and divisions
- Assign roles
- Verify results

**LEAGUE_MANAGER (60)**
- Schedule fixtures
- Manage teams
- Enter results
- Recalculate standings

**TEAM_MANAGER (40)**
- Manage own team roster
- Submit lineups
- View team statistics

**REFEREE (30)**
- Enter match results
- Record match events
- Submit match reports

**DATA_CLERK (20)**
- Enter match statistics
- Update player data
- Read-only for most data

**VIEWER (0)**
- View public data only
- No editing permissions

---

## Validation Rules

### Match Validation
- Home and away teams must be different
- Match date must be in the future (for scheduling)
- Completed matches must have scores
- Starting XI must have exactly 11 players
- Exactly one goalkeeper in starting XI
- Exactly one captain per team
- Maximum 5 substitutions per team

### Player Validation
- Jersey numbers unique within team
- Team cannot exceed max players (25)
- Player must have position assigned
- Active players only in lineups

### Standings Validation
- Automatic recalculation after each match
- Points calculated based on league settings
- Goal difference auto-calculated
- Form limited to last 5 matches

---

## API Endpoints (Planned)

### Fixtures
- `GET /api/fixtures` - List all fixtures
- `GET /api/fixtures/:id` - Get fixture details
- `POST /api/fixtures` - Create fixture
- `PUT /api/fixtures/:id` - Update fixture
- `POST /api/fixtures/:id/lineup` - Submit lineup
- `POST /api/fixtures/:id/events` - Add match event
- `POST /api/fixtures/:id/verify` - Verify result

### Standings
- `GET /api/standings/:divisionId` - Get division standings
- `POST /api/standings/recalculate` - Recalculate standings

### Teams
- `GET /api/teams` - List teams
- `GET /api/teams/:id` - Get team details
- `POST /api/teams` - Create team
- `PUT /api/teams/:id` - Update team
- `POST /api/teams/:id/players` - Add player
- `DELETE /api/teams/:id/players/:playerId` - Remove player

### Players
- `GET /api/players/:id/stats` - Get player statistics
- `GET /api/players/:id/history` - Get player match history

This football-specific implementation ensures the system is optimized for managing football leagues with all the necessary features and validations.
