# Dashboard Framework - Quick Reference

## Components Overview

### 1. DashboardHeader
**File**: `frontend/src/components/DashboardHeader.js`
- Responsive navigation header
- Search bar (desktop)
- Notifications dropdown
- Profile menu
- Mobile drawer menu
- Role indicator chip

### 2. QuickActionsPanel
**File**: `frontend/src/components/QuickActionsPanel.js`
- Role-specific action buttons
- Dynamic based on permissions
- Direct navigation to common tasks

### 3. NotificationsCenter
**File**: `frontend/src/components/NotificationsCenter.js`
- Real-time notification display
- Mark as read/unread
- Delete notifications
- Priority indicators
- Compact/full modes

### 4. Enhanced Dashboard
**File**: `frontend/src/pages/Dashboard.js`
- Personalized greeting
- Role-based stats cards
- Quick actions integration
- Upcoming matches
- Recent activity

### 5. Search Component
**File**: `frontend/src/pages/Search.js`
- Global search across entities
- Tabbed results
- Click to navigate

---

## Quick Actions by Role

### SUPERADMIN / LEAGUE_ADMIN
- Create League
- Manage Roles

### LEAGUE_MANAGER
- Generate Fixtures
- Assign Referees
- Enter Results
- View Reports

### TEAM_MANAGER
- Manage Team
- View Fixtures
- Team Statistics

### REFEREE
- Claim Fixtures
- My Assignments
- Update Availability

### COACH
- View Team
- View Fixtures

### VIEWER
- View Leagues
- View Fixtures
- View Statistics

---

## Role Colors

| Role | Value | Color |
|------|-------|-------|
| SUPERADMIN | 100 | Red (error) |
| LEAGUE_ADMIN | 80 | Orange (warning) |
| LEAGUE_MANAGER | 60 | Blue (primary) |
| TEAM_MANAGER | 40 | Purple (secondary) |
| REFEREE | 30 | Light Blue (info) |
| COACH | 20 | Default |
| VIEWER | 0 | Default |

---

## Notification Types

| Type | Priority | Icon | Color |
|------|----------|------|-------|
| fixture_claimed | Medium | CheckCircle | Green |
| fixture_unclaimed | High | Warning | Orange |
| match_result | High | Info | Blue |
| team_update | Low | Info | Blue |
| standing_update | Low | Info | Blue |

---

## Navigation Menu

### All Roles
- Dashboard
- Leagues
- Teams
- Fixtures
- Referees
- Statistics
- Events
- Search

### REFEREE Only
- Available Fixtures

### LEAGUE_MANAGER+
- Admin Menu
  - Permission Matrix
  - Role Management (ADMIN+)

---

## Search Categories

1. **Leagues** - Name, season
2. **Teams** - Name, short name, division
3. **Fixtures** - Home/away teams, date
4. **Referees** - Name, license level
5. **Players** - Name, team, position

---

## Usage Examples

### Check User Role
```javascript
import usePermissions from '../hooks/usePermissions';

const { hasRole, roleName } = usePermissions();

if (hasRole(ROLES.LEAGUE_MANAGER)) {
  // Show manager features
}
```

### Conditional Rendering
```jsx
<PermissionGate minRole={ROLES.REFEREE}>
  <Button>Referee Only</Button>
</PermissionGate>
```

### Navigate from Quick Action
```javascript
{
  label: 'My Action',
  icon: <MyIcon />,
  color: 'primary',
  onClick: () => navigate('/my-route')
}
```

### Add Notification Handler
```javascript
const handleMarkAsRead = async (id) => {
  await api.put(`/notifications/${id}/read`);
  setNotifications(prev =>
    prev.map(n => n._id === id ? { ...n, isRead: true } : n)
  );
};
```

---

## Responsive Breakpoints

| Size | Range | Device |
|------|-------|--------|
| xs | 0-600px | Mobile |
| sm | 600-900px | Tablet |
| md | 900-1200px | Small Desktop |
| lg | 1200-1536px | Desktop |
| xl | 1536px+ | Large Desktop |

---

## Mobile Adaptations

### Header
- Hamburger menu
- Abbreviated logo ("FLM")
- Search icon only
- Compact profile

### Dashboard
- Single column
- Stacked cards
- Full-width components
- Touch-friendly

### Quick Actions
- 2 columns
- Full-width buttons
- Larger targets

---

## Color Palette

```javascript
primary: '#1976d2'      // Blue
secondary: '#9c27b0'    // Purple
success: '#2e7d32'      // Green
error: '#d32f2f'        // Red
warning: '#ed6c02'      // Orange
info: '#0288d1'         // Light Blue
```

---

## Common Tasks

### Add New Widget to Dashboard
1. Create widget component
2. Import in Dashboard.js
3. Add to Grid with role check
4. Style with Card/CardContent

### Add New Quick Action
1. Open QuickActionsPanel.js
2. Add to appropriate role section
3. Define label, icon, color, onClick
4. Test navigation

### Add New Notification Type
1. Define type in NotificationsCenter.js
2. Add icon mapping
3. Add priority level
4. Update backend to send notification

### Customize Stats Cards
1. Open Dashboard.js
2. Modify getStatsCards() function
3. Add/remove cards per role
4. Update API calls for real data

---

## File Structure

```
frontend/src/
├── components/
│   ├── DashboardHeader.js       # Main header
│   ├── QuickActionsPanel.js     # Quick actions
│   ├── NotificationsCenter.js   # Notifications
│   ├── Layout.js                # Page layout
│   ├── PermissionGate.js        # Permission wrapper
│   └── ProtectedRoute.js        # Route protection
├── pages/
│   ├── Dashboard.js             # Main dashboard
│   ├── Search.js                # Search page
│   └── ...
├── hooks/
│   └── usePermissions.js        # Permission hook
└── utils/
    └── permissions.js           # Permission utilities
```

---

## API Endpoints (TODO)

```
GET    /api/notifications
PUT    /api/notifications/:id/read
PUT    /api/notifications/read-all
DELETE /api/notifications/:id
GET    /api/search?q=query
GET    /api/dashboard/stats
GET    /api/dashboard/activity
GET    /api/dashboard/upcoming-matches
```

---

## Troubleshooting

### Menu not showing
- Check user role value
- Verify ROLES constants
- Check hasRole() function

### Notifications not updating
- Check API endpoint
- Verify state updates
- Check notification structure

### Search not working
- Verify route in App.js
- Check query parameter
- Verify API integration

### Mobile menu not opening
- Check drawer state
- Verify breakpoint
- Check event handlers

---

## Testing Checklist

- [ ] All roles see appropriate menu items
- [ ] Quick actions work for each role
- [ ] Notifications display correctly
- [ ] Search returns results
- [ ] Mobile menu opens/closes
- [ ] Profile menu works
- [ ] Role indicator shows correct color
- [ ] Stats cards display data
- [ ] Navigation works from all buttons
- [ ] Responsive on all screen sizes

---

## Performance Tips

1. Use React.memo for expensive components
2. Debounce search input (300ms)
3. Lazy load route components
4. Paginate long lists
5. Cache frequently accessed data
6. Optimize images
7. Use code splitting

---

## Accessibility Checklist

- [ ] Keyboard navigation works
- [ ] ARIA labels present
- [ ] Focus indicators visible
- [ ] Color contrast meets WCAG AA
- [ ] Alt text on images
- [ ] Semantic HTML used
- [ ] Screen reader tested

---

## Next Steps

1. Implement real API endpoints
2. Add WebSocket for real-time updates
3. Create additional widgets
4. Add dark mode
5. Implement keyboard shortcuts
6. Add dashboard customization
7. Create mobile app
8. Add offline support

---

**Last Updated**: December 4, 2025
**Version**: 1.0.0
