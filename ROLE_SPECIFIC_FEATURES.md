# Role-Specific Dashboard Features

## Overview
This document outlines the role-specific features available in each dashboard. All 7 roles now have dedicated dashboards with tailored functionality based on their permissions and responsibilities.

---

## Role Hierarchy and Dashboard Access

| Role Value | Role Name | Dashboard Route | Access Level |
|------------|-----------|-----------------|--------------|
| 100 | Super Admin | `/superadmin` | Full System Access |
| 80 | League Admin | `/league-admin` | League-Wide Administration |
| 60 | League Manager | `/league-manager` | League Operations |
| 40 | Team Manager | `/team-manager` | Team Management |
| 30 | Referee | `/referee-dashboard` | Match Officiating |
| 20 | Data Clerk | `/data-clerk` | Data Entry |
| 0 | Viewer | `/viewer` | Read-Only Access |

---

## 1. Super Admin Dashboard (Role: 100)

### Features
- **System-Wide Management**: Full control over all leagues, seasons, divisions, teams, and users
- **User Role Management**: Create, update, and manage all user roles and permissions
- **League Hierarchy Control**: Manage the 5-tier league structure
- **Global Analytics**: View system-wide statistics and reports
- **Audit Logs**: Access complete system audit trail
- **Settings**: Configure system-wide settings and parameters

### Key Components
- System Overview Stats
- User Management Panel
- League Hierarchy Manager
- Financial Overview
- Reports & Analytics
- Audit Log Viewer
- System Settings

### Unique Capabilities
✓ Create and delete leagues at any tier  
✓ Assign and manage all user roles  
✓ Access financial data across all leagues  
✓ Configure promotion/relegation rules  
✓ View and export audit logs  

---

## 2. League Admin Dashboard (Role: 80)

### Features
- **League-Specific Administration**: Full control over assigned league(s)
- **Season Management**: Create and manage seasons for the league
- **Division Management**: Organize teams into divisions
- **Team Registration**: Approve and manage team registrations
- **Referee Assignment**: Assign referees to league fixtures
- **Data Clerk Management**: Manage data clerks for the league
- **User Management**: Manage users within the league scope
- **Financial Management**: Handle league finances and fees
- **Announcements**: Broadcast league-wide announcements
- **Reports**: Generate league-specific reports

### Key Components
- League Overview
- Season & Division Management
- Team Management
- Fixture Scheduling
- Referee Management
- Data Clerk Management
- User Management
- Announcements Board
- Financial Dashboard
- Reports & Analytics
- Audit Logs (League-specific)
- Settings

### Unique Capabilities
✓ Create seasons and divisions  
✓ Approve team registrations  
✓ Assign and manage referees  
✓ Manage league-specific users  
✓ Configure league settings  
✓ Generate league reports  

---

## 3. League Manager Dashboard (Role: 60)

### Features
- **Operational Management**: Day-to-day league operations
- **Fixture Generation**: Create and schedule fixtures
- **Result Verification**: Verify match results entered by data clerks
- **Team Coordination**: Communicate with team managers
- **Schedule Management**: Manage fixture schedules and reschedules
- **Standing Updates**: Monitor and verify standings
- **Communications**: Send messages and announcements

### Key Components
- League Overview
- Fixture Management
- Schedule Configuration
- Result Verification
- Team Coordination
- Standings Monitor
- Statistics Dashboard
- Communications Hub
- Reports

### Unique Capabilities
✓ Generate fixture schedules  
✓ Verify match results  
✓ Reschedule fixtures  
✓ Coordinate with teams  
✓ Monitor league standings  

---

## 4. Team Manager Dashboard (Role: 40)

### Features
- **Team Management**: Full control over team operations
- **Roster Management**: Manage player rosters and positions
- **Match Preparation**: View upcoming fixtures and prepare lineups
- **Result Tracking**: Monitor team performance and results
- **Training Schedules**: Plan and track training sessions
- **Player Statistics**: View detailed player statistics
- **Communications**: Communicate with league officials

### Key Components
- Team Overview
- Roster Management
- Player Statistics
- Upcoming Fixtures
- Match Results
- Training Schedule
- Team Performance Analytics
- Team Communications
- Team Documents

### Unique Capabilities
✓ Add/remove players from roster  
✓ Assign player positions and jersey numbers  
✓ Submit match lineups  
✓ Schedule training sessions  
✓ View team-specific statistics  

---

## 5. Referee Dashboard (Role: 30)

### Features
- **Profile Management**: Manage referee profile and certifications
- **Availability Calendar**: Set weekly and date-specific availability
- **Fixture Claiming**: Claim available fixtures based on eligibility
- **Assignment Tracking**: View assigned fixtures and schedule
- **Performance Tracking**: Monitor personal performance metrics
- **Payment Information**: Track fixture fees and payments

### Key Components
- Referee Profile
- Availability Calendar
- Available Fixtures Browser
- My Assignments
- Performance Statistics
- Payment Tracking
- Rating History

### Unique Capabilities
✓ Set availability schedule  
✓ Claim available fixtures  
✓ View personal statistics  
✓ Track payment information  
✓ Manage certifications  

---

## 6. Data Clerk Dashboard (Role: 20)

### Features
- **Live Match Center**: Real-time match data entry
- **Result Entry**: Enter match results, events, and statistics
- **Data Verification**: Submit data for verification
- **Entry History**: View personal data entry history
- **Connection Monitoring**: Real-time connection status

### Key Components
- Live Match Center
- Match Event Entry
- Result Entry Form
- Statistics Entry
- Entry History
- Connection Status Monitor

### Unique Capabilities
✓ Enter live match data  
✓ Record match events (goals, cards, substitutions)  
✓ Submit match statistics  
✓ Track entry history  
✓ Real-time connection monitoring  

---

## 7. Viewer Dashboard (Role: 0) **[NEW]**

### Features
- **Read-Only Access**: View public league information
- **League Browser**: Browse all active leagues
- **Fixture Calendar**: View upcoming and past fixtures
- **Match Results**: View completed match results
- **League Standings**: Browse current standings by league and division
- **Statistics**: View league and player statistics
- **Team Information**: View team rosters and information

### Key Components
- Overview Stats (Leagues, Teams, Fixtures, Matches)
- Quick Navigation Panel
- Upcoming Fixtures List
- Recent Matches with Scores
- League Standings Browser
- Statistics Dashboard Access

### Unique Capabilities
✓ Browse all public data  
✓ View fixtures and results  
✓ Check league standings  
✓ Access statistics  
✓ **No modification permissions**  

---

## Role-Specific Feature Matrix

| Feature | Super Admin | League Admin | League Manager | Team Manager | Referee | Data Clerk | Viewer |
|---------|-------------|--------------|----------------|--------------|---------|------------|--------|
| **View Leagues** | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| **Create Leagues** | ✓ | ✗ | ✗ | ✗ | ✗ | ✗ | ✗ |
| **Manage Seasons** | ✓ | ✓ | ✗ | ✗ | ✗ | ✗ | ✗ |
| **Generate Fixtures** | ✓ | ✓ | ✓ | ✗ | ✗ | ✗ | ✗ |
| **View Fixtures** | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| **Assign Referees** | ✓ | ✓ | ✓ | ✗ | ✗ | ✗ | ✗ |
| **Claim Fixtures** | ✗ | ✗ | ✗ | ✗ | ✓ | ✗ | ✗ |
| **Enter Match Data** | ✓ | ✓ | ✓ | ✗ | ✗ | ✓ | ✗ |
| **Verify Results** | ✓ | ✓ | ✓ | ✗ | ✗ | ✗ | ✗ |
| **Manage Teams** | ✓ | ✓ | ✗ | ✗ | ✗ | ✗ | ✗ |
| **Manage Roster** | ✓ | ✗ | ✗ | ✓ | ✗ | ✗ | ✗ |
| **View Standings** | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| **View Statistics** | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| **Manage Users** | ✓ | ✓(League) | ✗ | ✗ | ✗ | ✗ | ✗ |
| **Send Announcements** | ✓ | ✓ | ✓ | ✗ | ✗ | ✗ | ✗ |
| **Access Audit Logs** | ✓ | ✓(League) | ✗ | ✗ | ✗ | ✗ | ✗ |
| **Financial Access** | ✓ | ✓(League) | ✗ | ✗ | ✗ | ✗ | ✗ |

---

## Implementation Details

### Dashboard Component Structure
Each dashboard follows a consistent structure:

```javascript
const [Role]Dashboard = () => {
  // State management
  const [activeTab, setActiveTab] = useState(0);
  const { user, hasRole } = usePermissions();
  
  // Role verification
  useEffect(() => {
    if (!hasRole(ROLES.[ROLE])) {
      navigate('/unauthorized');
    }
  }, [hasRole, navigate]);
  
  // Dashboard layout with role-specific components
  return (
    <DashboardLayout
      title="[Role] Dashboard"
      menuItems={menuItems}
      user={user}
      activeTab={activeTab}
      onTabChange={handleTabChange}
    >
      {/* Role-specific content */}
    </DashboardLayout>
  );
};
```

### Permission Checking
All role-specific features use the `usePermissions` hook:

```javascript
const { user, hasRole, hasPermission } = usePermissions();

// Check role level
if (hasRole(ROLES.LEAGUE_ADMIN)) {
  // Show admin features
}

// Check specific permission
if (hasPermission('fixture:create')) {
  // Show create fixture button
}
```

### Component Visibility
Components use `PermissionGate` to conditionally render:

```javascript
<PermissionGate permission="team:update">
  <Button>Edit Team</Button>
</PermissionGate>

<PermissionGate minRole={ROLES.LEAGUE_MANAGER}>
  <FixtureGenerator />
</PermissionGate>
```

---

## Testing Role-Specific Features

### Test Accounts Setup
Create test accounts for each role:

```bash
# Super Admin
Email: superadmin@test.com
Role: 100

# League Admin
Email: leagueadmin@test.com
Role: 80

# League Manager
Email: leaguemanager@test.com
Role: 60

# Team Manager
Email: teammanager@test.com
Role: 40

# Referee
Email: referee@test.com
Role: 30

# Data Clerk
Email: dataclerk@test.com
Role: 20

# Viewer
Email: viewer@test.com
Role: 0
```

### Test Scenarios

1. **Login with Each Role**: Verify correct dashboard is loaded
2. **Feature Visibility**: Ensure role-specific features are visible/hidden correctly
3. **Permission Enforcement**: Try accessing unauthorized features (should redirect to /unauthorized)
4. **Navigation**: Test navigation between allowed pages
5. **Data Access**: Verify scoped data access (e.g., League Admin sees only their league)

---

## Security Considerations

### Frontend Protection
- Route protection with `ProtectedRoute` component
- Component-level protection with `PermissionGate`
- Permission checking in hooks

### Backend Protection
- All API endpoints use permission middleware
- Role-based access control (RBAC)
- Resource ownership validation
- Audit logging for sensitive operations

### Best Practices
✓ Always verify permissions on backend  
✓ Use minimum required role for features  
✓ Log permission failures for security monitoring  
✓ Regularly review and update permission matrix  
✓ Test with actual role accounts, not just admin  

---

## Troubleshooting

### Issue: User sees features they shouldn't
**Solution**: 
- Check permission definitions in `utils/permissions.js`
- Verify `PermissionGate` usage in components
- Ensure backend middleware is applied to routes

### Issue: Dashboard not loading for a role
**Solution**:
- Check `roleRedirect.js` for correct dashboard path
- Verify route exists in `App.js`
- Check for typos in role names/values

### Issue: Unauthorized redirect loop
**Solution**:
- Check `ProtectedRoute` minRole or permission
- Verify user role value is correct
- Ensure dashboard component has correct role check

---

## Future Enhancements

1. **Multi-Role Support**: Allow users to have multiple roles and switch between them
2. **Custom Dashboards**: Allow users to customize their dashboard layout
3. **Dashboard Widgets**: Create reusable dashboard widgets
4. **Dark Mode**: Add theme switching for all dashboards
5. **Mobile Optimization**: Enhance mobile experience for all dashboards
6. **Real-Time Updates**: Add WebSocket support for live data updates
7. **Dashboard Analytics**: Track dashboard usage and feature adoption

---

## Summary

All 7 roles now have dedicated dashboards with tailored features:

✅ **Super Admin** - Full system control  
✅ **League Admin** - League administration  
✅ **League Manager** - Operational management  
✅ **Team Manager** - Team operations  
✅ **Referee** - Match officiating  
✅ **Data Clerk** - Data entry  
✅ **Viewer** - Read-only access *(NEW)*  

Every dashboard is protected, permission-gated, and optimized for its specific role's needs.
