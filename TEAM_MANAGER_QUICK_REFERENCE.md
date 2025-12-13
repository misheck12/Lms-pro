# Team Manager Dashboard - Quick Reference

## Access
- **URL**: `/team-manager` or `/team-manager/:teamId`
- **Required Role**: TEAM_MANAGER (20) or higher
- **Navigation**: Main menu → "My Team"
- **Ownership**: Can only access own teams (unless LEAGUE_MANAGER+)

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/team-manager/:teamId/dashboard` | Team overview |
| GET | `/api/team-manager/:teamId/roster` | Get roster with stats |
| POST | `/api/team-manager/:teamId/roster` | Add player |
| PUT | `/api/team-manager/:teamId/roster/:playerId` | Update player |
| DELETE | `/api/team-manager/:teamId/roster/:playerId` | Remove player |
| GET | `/api/team-manager/:teamId/fixtures` | Get fixtures |
| GET | `/api/team-manager/:teamId/financials` | Get financials |
| POST | `/api/team-manager/:teamId/communications` | Send message |
| GET | `/api/team-manager/:teamId/training` | Get training schedule |
| PUT | `/api/team-manager/:teamId/training` | Update training schedule |
| GET | `/api/team-manager/:teamId/injuries` | Get injured players |

## Dashboard Tabs

### 1. Overview
- Team info and statistics
- Squad stats (total, active, injured)
- Match stats (played, wins, win rate)
- Upcoming fixtures (next 5)
- Recent results (last 5)
- Unread notifications

### 2. Roster
- Player table with statistics
- Add/edit/delete players
- Jersey number validation
- Status management (active, injured, suspended, inactive)
- Player statistics (apps, goals, assists, cards)

### 3. Fixtures
- Upcoming fixtures tab
- Past results tab
- Fixture details (date, venue, referee)
- Result indicators (W/L/D)

### 4. Financials
- Budget overview (total, allocated, remaining)
- Expense breakdown
- Revenue sources
- Net balance
- Transaction history

### 5. Communications
- Send to league officials or referee
- Priority levels (low, normal, high, urgent)
- Subject and message
- Recipient confirmation

### 6. Training
- Weekly schedule view
- Add/edit/delete sessions
- Day, time, location
- Training types (training, match, recovery, tactical, fitness)
- Notes field

### 7. Injuries
- Injured players list
- Player details and statistics
- Injury count summary
- Management guidelines

## Common Tasks

### Add a Player
1. Go to Roster tab
2. Click "Add Player"
3. Enter details (name, jersey, position, etc.)
4. Click "Add"

### Update Player Status
1. Go to Roster tab
2. Click edit icon on player
3. Change status (active/injured/suspended/inactive)
4. Click "Update"

### View Upcoming Fixtures
1. Go to Fixtures tab
2. View "Upcoming" tab
3. See fixture details

### Send Communication
1. Go to Communications tab
2. Select recipient (league/referee)
3. Choose priority
4. Enter subject and message
5. Click "Send Communication"

### Add Training Session
1. Go to Training tab
2. Click "Add Session"
3. Select day and times
4. Enter location and type
5. Click "Add"

### Check Injuries
1. Go to Injuries tab
2. View injured players list
3. Update status in Roster tab to mark recovered

## Player Positions

### General Positions
- Goalkeeper
- Defender
- Midfielder
- Forward

### Detailed Positions
- **GK** - Goalkeeper
- **CB** - Center Back
- **LB** - Left Back
- **RB** - Right Back
- **LWB** - Left Wing Back
- **RWB** - Right Wing Back
- **CDM** - Defensive Midfielder
- **CM** - Central Midfielder
- **CAM** - Attacking Midfielder
- **LM** - Left Midfielder
- **RM** - Right Midfielder
- **LW** - Left Winger
- **RW** - Right Winger
- **ST** - Striker
- **CF** - Center Forward

## Player Status

- **Active**: Available for selection
- **Injured**: Currently injured
- **Suspended**: Serving suspension
- **Inactive**: Not available

## Training Types

- **Training**: Regular training session
- **Match**: Match day
- **Recovery**: Recovery session
- **Tactical**: Tactical training
- **Fitness**: Fitness training

## Communication Recipients

- **League Officials**: League managers and admins
- **Next Match Referee**: Referee assigned to next fixture

## Priority Levels

- **Low**: General information
- **Normal**: Standard updates
- **High**: Important notices
- **Urgent**: Critical alerts

## Player Statistics

Automatically calculated from fixtures:
- **Appearances**: Matches played
- **Goals**: Goals scored
- **Assists**: Assists provided
- **Yellow Cards**: Yellow cards received
- **Red Cards**: Red cards received

## Financial Categories

### Expenses
- Player Salaries
- Equipment
- Travel
- Facilities
- Medical
- Other

### Revenue
- Sponsorships
- Ticket Sales
- Merchandise
- Donations

## Validation Rules

- Jersey numbers must be unique within team
- Jersey numbers: 0-999
- Required fields: First name, last name, jersey number, position
- Training times: Start time must be before end time
- Communication: Subject and message required

## Security

- Ownership verification on all operations
- TEAM_MANAGER role required
- Audit logging enabled
- Higher roles can access any team

## Tips

1. **Roster**: Keep jersey numbers organized and unique
2. **Fixtures**: Check upcoming fixtures regularly for preparation
3. **Financials**: Monitor budget usage percentage
4. **Communications**: Use appropriate priority levels
5. **Training**: Plan weekly schedule in advance
6. **Injuries**: Update player status promptly for accurate tracking

## Files

### Backend
- `backend/controllers/teamManagerController.js`
- `backend/routes/teamManager.js`
- `backend/models/Team.js` (updated)

### Frontend
- `frontend/src/pages/team-manager/TeamManagerDashboard.js`
- `frontend/src/pages/team-manager/components/*.js` (7 files)

### Modified
- `backend/server.js`
- `frontend/src/App.js`
- `frontend/src/components/DashboardHeader.js`

## Quick Stats

- **11 API Endpoints**
- **7 Dashboard Tabs**
- **8 React Components**
- **11 Controller Functions**
- **18 Player Positions**
- **4 Player Status Types**
- **5 Training Types**
