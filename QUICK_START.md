# Quick Start Guide - Football League Management System

## 🚀 Getting Started in 5 Minutes

### Prerequisites
- Node.js (v14+)
- MongoDB (v4.4+)
- npm or yarn

### 1. Clone and Install

```bash
# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

### 2. Configure Environment

**Backend** (`backend/.env`):
```env
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb://localhost:27017/football-league
JWT_SECRET=your-super-secret-jwt-key-change-this
JWT_EXPIRE=30d
```

**Frontend** (`frontend/.env`):
```env
REACT_APP_API_URL=http://localhost:5000/api
```

### 3. Start the Application

```bash
# Terminal 1 - Start backend
cd backend
npm start

# Terminal 2 - Start frontend
cd frontend
npm start
```

### 4. Access the Application

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000/api
- **Health Check**: http://localhost:5000/api/health

## 👤 First User Setup

### Create Superadmin Account

1. Register at http://localhost:3000/register
2. Use MongoDB to manually set role to 100:

```javascript
// In MongoDB shell or Compass
db.users.updateOne(
  { email: "admin@example.com" },
  { $set: { role: 100 } }
)
```

## 📋 Common Tasks

### Create a League

1. Login as SUPERADMIN or LEAGUE_ADMIN
2. Navigate to **Leagues** → **Create League**
3. Fill in league details:
   - Name, description
   - Points system (Win: 3, Draw: 1, Loss: 0)
   - Team limits (11-30 players)
   - Substitution rules

### Create a Season

1. Go to **League Details**
2. Click **Add Season**
3. Set start/end dates
4. Set status (upcoming, registration, active)

### Add Teams

1. Navigate to **Teams** → **Create Team**
2. Fill team information
3. Add players with positions and jersey numbers

### Generate Fixtures

1. Go to **Fixtures** → **Generate Fixtures**
2. Select division and format:
   - Double Round-Robin (home & away)
   - Single Round-Robin
   - Knockout
3. Set date range
4. Preview and generate

### Enter Match Results

1. Go to **Fixtures**
2. Click **Enter Result** on a fixture
3. **Result Tab**: Enter scores
4. **Events Tab**: Add goals, cards, substitutions
5. **Statistics Tab**: Enter match stats
6. Click **Verify Result** (LEAGUE_MANAGER+)

### View Statistics

1. Navigate to **Statistics**
2. Select division
3. View:
   - Top Scorers
   - Top Assists
   - Disciplinary Records

## 🔐 User Roles Quick Reference

| Role | Level | Can Do |
|------|-------|--------|
| SUPERADMIN | 100 | Everything |
| LEAGUE_ADMIN | 80 | Manage leagues, users, roles |
| LEAGUE_MANAGER | 60 | Manage fixtures, verify results |
| TEAM_MANAGER | 40 | Manage own team roster |
| REFEREE | 30 | Update match results |
| DATA_CLERK | 20 | Enter results and statistics |
| VIEWER | 0 | View only |

## 📱 Key Features

### ✅ League Management
- Create multiple leagues
- Configure points system
- Manage seasons and divisions
- Export league data

### ✅ Team Management
- Register teams
- Manage rosters (18 positions)
- Track player statistics
- Jersey number validation

### ✅ Fixture Scheduling
- Automatic generation (3 formats)
- Manual scheduling
- Referee assignment
- Venue management
- Rescheduling with reasons

### ✅ Match Results
- Score entry (FT & HT)
- 9 event types
- 11 statistical categories
- Result verification
- Timeline visualization

### ✅ Statistics & Analytics
- Player statistics
- Team statistics
- Top scorers/assists
- Disciplinary records
- Form tracking

### ✅ Standings
- Automatic calculation
- Goal difference
- Form (last 5 matches)
- Streaks tracking

## 🛠️ API Testing

### Using cURL

```bash
# Register user
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com","password":"password123","firstName":"John","lastName":"Doe"}'

# Login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com","password":"password123"}'

# Get leagues (with token)
curl http://localhost:5000/api/leagues \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

## 📚 Documentation

- **SYSTEM_STATUS.md** - Complete feature list
- **MATCH_RESULT_SYSTEM.md** - Result management guide
- **RBAC_DOCUMENTATION.md** - Permissions reference
- **SCHEMAS_DOCUMENTATION.md** - Database schemas
- **FIXTURE_MANAGEMENT.md** - Fixture system guide
- **LEAGUE_MANAGEMENT_API.md** - API reference

## 🐛 Troubleshooting

### MongoDB Connection Error
```bash
# Check MongoDB is running
mongod --version

# Start MongoDB
mongod
```

### Port Already in Use
```bash
# Change PORT in backend/.env
PORT=5001

# Or kill process using port
# Windows
netstat -ano | findstr :5000
taskkill /PID <PID> /F

# Linux/Mac
lsof -ti:5000 | xargs kill -9
```

### CORS Error
- Ensure backend is running
- Check REACT_APP_API_URL in frontend/.env
- Verify CORS is enabled in backend/server.js

## 🎯 Next Steps

1. ✅ Create your first league
2. ✅ Add teams and players
3. ✅ Generate fixtures
4. ✅ Enter match results
5. ✅ View statistics and standings
6. ✅ Assign roles to users
7. ✅ Explore admin features

## 💡 Tips

- **Use SUPERADMIN** for initial setup
- **Assign LEAGUE_ADMIN** to trusted users
- **DATA_CLERK** role is perfect for match day data entry
- **Verify results** to lock them from changes
- **Export league data** regularly for backups
- **Check audit logs** for compliance

## 🆘 Support

For issues or questions:
1. Check documentation files
2. Review error messages in browser console
3. Check backend logs in terminal
4. Verify permissions for the action
5. Ensure database is running

## 🎉 You're Ready!

Your football league management system is now running. Start by creating a league, adding teams, and scheduling fixtures. The system will handle the rest!

**Happy Managing! ⚽**
