# Dashboard Framework Documentation

## Overview
A comprehensive, responsive dashboard framework with role-based navigation, notifications center, search functionality, and quick actions panel. The framework adapts to user roles, displaying relevant information and actions based on permissions.

---

## Components

### 1. DashboardHeader
**Location**: `frontend/src/components/DashboardHeader.js`

A responsive header component with:
- **Logo/Title**: Clickable to navigate to dashboard
- **Search Bar**: Desktop search with autocomplete (mobile: icon only)
- **Role Indicator**: Color-coded chip showing user role
- **Notifications**: Badge with unread count and dropdown menu
- **Profile Menu**: User avatar with dropdown (profile, settings, logout)
- **Mobile Menu**: Drawer navigation for mobile devices

#### Features:
- Responsive design (mobile/desktop)
- Role-based menu items
- Real-time notification updates
- Search functionality
- Color-coded role indicators
- Sticky positioning

#### Role Colors:
```javascript
SUPERADMIN (100)    → Red (error)
LEAGUE_ADMIN (80)   → Orange (warning)
LEAGUE_MANAGER (60) → Blue (primary)
TEAM_MANAGER (40)   → Purple (secondary)
REFEREE (30)        → Light Blue (info)
COACH (20)          → Default
VIEWER (0)          → Default
```

#### Menu Items:
- Dashboard (All roles)
- Leagues (All roles)
- Teams (All roles)
- Fixtures (All roles)
- Referees (All roles)
- Available Fixtures (REFEREE only)
- Statistics (All roles)
- Events (All roles)
- Admin (LEAGUE_MANAGER+)

---

### 2. QuickActionsPanel
**Location**: `frontend/src/components/QuickActionsPanel.js`

Role-specific quick action buttons for common tasks.

#### Actions by Role:

**SUPERADMIN / LEAGUE_ADMIN:**
- Create League
- Manage Roles

**LEAGUE_MANAGER:**
- Generate Fixtures
- Assign Referees
- Enter Results
- View Reports

**TEAM_MANAGER:**
- Manage Team
- View Fixtures
- Team Statistics

**REFEREE:**
- Claim Fixtures
- My Assignments
- Update Availability

**COACH:**
- View Team
- View Fixtures

**VIEWER:**
- View Leagues
- View Fixtures
- View Statistics

#### Features:
- Dynamic button generation based on role
- Color-coded actions
- Icon-based visual hierarchy
- Responsive grid layout
- Direct navigation to relevant pages

---

### 3. NotificationsCenter
**Location**: `frontend/src/components/NotificationsCenter.js`

Centralized notification management system.

#### Features:
- **Real-time Updates**: Automatic refresh
- **Priority Levels**: High, Medium, Low
- **Notification Types**:
  - fixture_claimed
  - fixture_scheduled
  - match_result
  - team_update
  - standing_update
  - warnings
  - errors
- **Actions**:
  - Mark as read (individual)
  - Mark all as read
  - Delete notification
  - Refresh
- **Compact Mode**: Shows 5 most recent (for dashboard)
- **Full Mode**: Shows all notifications (dedicated page)

#### Notification Structure:
```javascript
{
  _id: string,
  type: string,
  title: string,
  message: string,
  priority: 'high' | 'medium' | 'low',
  isRead: boolean,
  createdAt: Date
}
```

#### Priority Colors:
- High: Red (error)
- Medium: Orange (warning)
- Low: Blue (info)

---

### 4. Enhanced Dashboard
**Location**: `frontend/src/pages/Dashboard.js`

Main dashboard with role-based widgets and statistics.

#### Features:
- **Personalized Greeting**: Time-based (morning/afternoon/evening)
- **Stats Cards**: Role-specific metrics with trends
- **Quick Actions Panel**: Integrated quick actions
- **Notifications Center**: Compact notification view
- **Upcoming Matches**: Next scheduled fixtures
- **Recent Activity**: Latest system events
- **Responsive Layout**: Adapts to screen size

#### Stats Cards by Role:

**LEAGUE_MANAGER:**
- Active Leagues (with trend)
- Total Teams (with trend)
- Upcoming Fixtures (with trend)
- Active Referees (with trend)

**TEAM_MANAGER:**
- My Teams
- Next Fixtures
- League Position

**REFEREE:**
- My Assignments
- Available Fixtures
- Average Rating

**VIEWER:**
- Leagues
- Teams
- Fixtures

#### Card Features:
- Hover effects (lift animation)
- Trend indicators (up/down arrows)
- Click to navigate
- Loading states
- Color-coded icons

---

### 5. Search Component
**Location**: `frontend/src/pages/Search.js`

Global search functionality across all entities.

#### Search Categories:
1. **Leagues**: Name, season
2. **Teams**: Name, short name, division
3. **Fixtures**: Home/away teams, date
4. **Referees**: Name, license level
5. **Players**: Name, team, position

#### Features:
- **Tabbed Results**: Separate tabs for each category
- **Result Count**: Shows count per category
- **Quick Navigation**: Click to view details
- **Empty States**: Helpful messages when no results
- **Loading States**: Progress indicator during search
- **Responsive Design**: Mobile-friendly layout

#### Search Flow:
1. User enters query in header search bar
2. Navigates to `/search?q=query`
3. Search component performs search
4. Results displayed in categorized tabs
5. Click result to navigate to detail page

---

## Layout Structure

### Updated Layout Component
**Location**: `frontend/src/components/Layout.js`

Simplified layout using new DashboardHeader:
```jsx
<Box>
  <DashboardHeader />
  <Container>
    <Outlet />
  </Container>
</Box>
```

#### Features:
- Sticky header
- Responsive container
- Consistent padding
- Background color
- Max width control

---

## Responsive Design

### Breakpoints:
- **xs**: 0-600px (Mobile)
- **sm**: 600-900px (Tablet)
- **md**: 900-1200px (Small Desktop)
- **lg**: 1200-1536px (Desktop)
- **xl**: 1536px+ (Large Desktop)

### Mobile Adaptations:
1. **Header**:
   - Hamburger menu instead of full navigation
   - Abbreviated logo ("FLM")
   - Search icon only (no search bar)
   - Compact profile menu

2. **Dashboard**:
   - Single column layout
   - Stacked stats cards
   - Full-width components
   - Touch-friendly buttons

3. **Quick Actions**:
   - 2 columns on mobile
   - Full-width buttons
   - Larger touch targets

4. **Notifications**:
   - Full-width cards
   - Simplified layout
   - Swipe gestures (future)

---

## Role-Based Features

### Permission Checking:
```javascript
import usePermissions from '../hooks/usePermissions';

const { hasRole, hasPermission, roleName } = usePermissions();

// Check role
if (hasRole(ROLES.LEAGUE_MANAGER)) {
  // Show manager features
}

// Check permission
if (hasPermission('fixture:create')) {
  // Show create button
}
```

### Conditional Rendering:
```jsx
<PermissionGate minRole={ROLES.REFEREE}>
  <Button>Referee Only Feature</Button>
</PermissionGate>
```

---

## Navigation System

### Menu Structure:
```
Dashboard
├── Leagues
│   ├── League List
│   ├── League Details
│   └── Create League (ADMIN+)
├── Teams
│   ├── Team List
│   └── Team Details
├── Fixtures
│   ├── Fixture List
│   ├── Generate Fixtures (MANAGER+)
│   └── Match Results
├── Referees
│   ├── Referee List
│   ├── Referee Profile
│   └── Available Fixtures (REFEREE)
├── Statistics
│   └── Statistics Dashboard
├── Events
│   └── Activity Feed
├── Search
│   └── Global Search
└── Admin (MANAGER+)
    ├── Permission Matrix
    └── Role Management (ADMIN+)
```

---

## Notification System

### Notification Types:

#### 1. Fixture Claimed
- **Trigger**: Referee claims fixture
- **Recipients**: League managers
- **Priority**: Medium
- **Icon**: CheckCircle (green)

#### 2. Fixture Unclaimed
- **Trigger**: Referee unclaims fixture
- **Recipients**: League managers
- **Priority**: High
- **Icon**: Warning (orange)

#### 3. Match Result
- **Trigger**: Match result submitted
- **Recipients**: League managers, team managers
- **Priority**: High
- **Icon**: Info (blue)

#### 4. Team Update
- **Trigger**: Team roster changed
- **Recipients**: League managers
- **Priority**: Low
- **Icon**: Info (blue)

#### 5. Standing Update
- **Trigger**: Standings recalculated
- **Recipients**: All users
- **Priority**: Low
- **Icon**: Info (blue)

### Notification Actions:
```javascript
// Mark as read
await api.put(`/notifications/${id}/read`);

// Mark all as read
await api.put('/notifications/read-all');

// Delete notification
await api.delete(`/notifications/${id}`);

// Get notifications
const response = await api.get('/notifications');
```

---

## Search Functionality

### Search Implementation:

#### Frontend:
```javascript
// Search from header
const handleSearch = (e) => {
  e.preventDefault();
  if (searchQuery.trim()) {
    navigate(`/search?q=${encodeURIComponent(searchQuery)}`);
  }
};
```

#### Backend (TODO):
```javascript
// Search endpoint
GET /api/search?q=query&type=teams

// Response
{
  success: true,
  data: {
    leagues: [...],
    teams: [...],
    fixtures: [...],
    referees: [...],
    players: [...]
  }
}
```

### Search Features:
- **Fuzzy Matching**: Tolerates typos
- **Multi-entity**: Searches across all types
- **Relevance Sorting**: Most relevant first
- **Pagination**: Load more results
- **Filters**: Filter by type, date, status

---

## Styling & Theming

### Color Palette:
```javascript
primary: '#1976d2',      // Blue
secondary: '#9c27b0',    // Purple
success: '#2e7d32',      // Green
error: '#d32f2f',        // Red
warning: '#ed6c02',      // Orange
info: '#0288d1',         // Light Blue
```

### Typography:
- **Headings**: Roboto, 600 weight
- **Body**: Roboto, 400 weight
- **Captions**: Roboto, 400 weight, smaller size

### Spacing:
- **Card Padding**: 24px
- **Grid Spacing**: 24px
- **Component Margin**: 16px
- **Section Margin**: 32px

### Elevation:
- **Cards**: elevation={2}
- **Header**: elevation={2}
- **Dialogs**: elevation={8}
- **Menus**: elevation={4}

---

## Performance Optimization

### Best Practices:
1. **Lazy Loading**: Load components on demand
2. **Memoization**: Use React.memo for expensive components
3. **Debouncing**: Debounce search input
4. **Pagination**: Limit results per page
5. **Caching**: Cache frequently accessed data
6. **Code Splitting**: Split by route

### Example:
```javascript
// Lazy load components
const Dashboard = lazy(() => import('./pages/Dashboard'));

// Memoize expensive components
const MemoizedStatsCard = memo(StatsCard);

// Debounce search
const debouncedSearch = debounce(performSearch, 300);
```

---

## Accessibility

### Features:
- **Keyboard Navigation**: Tab through all interactive elements
- **ARIA Labels**: Descriptive labels for screen readers
- **Focus Indicators**: Visible focus states
- **Color Contrast**: WCAG AA compliant
- **Alt Text**: Images have descriptive alt text
- **Semantic HTML**: Proper heading hierarchy

### Example:
```jsx
<IconButton
  aria-label="Open notifications"
  onClick={handleNotificationClick}
>
  <Badge badgeContent={unreadCount} color="error">
    <NotificationsIcon />
  </Badge>
</IconButton>
```

---

## Testing

### Unit Tests:
```javascript
// Test role-based rendering
test('shows admin menu for league manager', () => {
  const { getByText } = render(<DashboardHeader />);
  expect(getByText('Admin')).toBeInTheDocument();
});

// Test search functionality
test('performs search on submit', async () => {
  const { getByPlaceholderText, getByRole } = render(<Search />);
  const input = getByPlaceholderText('Search...');
  fireEvent.change(input, { target: { value: 'test' } });
  fireEvent.submit(getByRole('form'));
  await waitFor(() => {
    expect(mockApi.get).toHaveBeenCalledWith('/search?q=test');
  });
});
```

---

## Future Enhancements

### Planned Features:
1. **Real-time Notifications**: WebSocket integration
2. **Advanced Search**: Filters, sorting, facets
3. **Customizable Dashboard**: Drag-and-drop widgets
4. **Dark Mode**: Theme toggle
5. **Keyboard Shortcuts**: Quick navigation
6. **Export Dashboard**: PDF/Excel export
7. **Dashboard Templates**: Pre-configured layouts
8. **Widget Library**: Additional widget types
9. **Mobile App**: React Native version
10. **Offline Support**: PWA capabilities

---

## Integration Guide

### Adding New Dashboard Widget:

1. **Create Widget Component**:
```javascript
// components/widgets/MyWidget.js
const MyWidget = () => {
  return (
    <Card>
      <CardContent>
        {/* Widget content */}
      </CardContent>
    </Card>
  );
};
```

2. **Add to Dashboard**:
```javascript
// pages/Dashboard.js
import MyWidget from '../components/widgets/MyWidget';

// In render
<Grid item xs={12} md={6}>
  <MyWidget />
</Grid>
```

3. **Add Role Check** (if needed):
```javascript
{hasRole(ROLES.LEAGUE_MANAGER) && (
  <Grid item xs={12} md={6}>
    <MyWidget />
  </Grid>
)}
```

### Adding New Quick Action:

```javascript
// components/QuickActionsPanel.js
if (hasRole(ROLES.MY_ROLE)) {
  actions.push({
    label: 'My Action',
    icon: <MyIcon />,
    color: 'primary',
    onClick: () => navigate('/my-route')
  });
}
```

### Adding New Notification Type:

```javascript
// components/NotificationsCenter.js
const getNotificationIcon = (type) => {
  switch (type) {
    case 'my_notification':
      return <MyIcon color="primary" />;
    // ... other cases
  }
};
```

---

## Troubleshooting

### Common Issues:

**1. Menu not showing for role:**
- Check role value in user object
- Verify hasRole() function
- Check ROLES constant values

**2. Notifications not updating:**
- Check API endpoint
- Verify notification structure
- Check state updates

**3. Search not working:**
- Verify search route
- Check API integration
- Verify query parameter handling

**4. Mobile menu not opening:**
- Check drawer state
- Verify mobile breakpoint
- Check event handlers

---

## API Requirements

### Endpoints Needed:

```javascript
// Notifications
GET    /api/notifications
PUT    /api/notifications/:id/read
PUT    /api/notifications/read-all
DELETE /api/notifications/:id

// Search
GET    /api/search?q=query&type=all

// Dashboard Stats
GET    /api/dashboard/stats

// Recent Activity
GET    /api/dashboard/activity

// Upcoming Matches
GET    /api/dashboard/upcoming-matches
```

---

## Conclusion

The dashboard framework provides a comprehensive, role-based interface for the Football League Management System. It's responsive, accessible, and extensible, with clear patterns for adding new features and widgets.

**Key Benefits:**
- ✅ Role-based access control
- ✅ Responsive design
- ✅ Real-time notifications
- ✅ Global search
- ✅ Quick actions
- ✅ Customizable widgets
- ✅ Accessible
- ✅ Performance optimized
