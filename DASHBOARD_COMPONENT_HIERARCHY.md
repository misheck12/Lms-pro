# Dashboard Framework - Component Hierarchy

## Visual Component Structure

```
App.js
│
├── Layout.js
│   │
│   ├── DashboardHeader.js
│   │   ├── Logo/Title (clickable)
│   │   ├── Search Bar (desktop only)
│   │   │   └── SearchIcon + InputBase
│   │   ├── Role Indicator Chip
│   │   ├── Notifications Button
│   │   │   ├── Badge (unread count)
│   │   │   └── NotificationsIcon
│   │   ├── Profile Avatar Button
│   │   ├── Mobile Menu Button (mobile only)
│   │   │
│   │   ├── Mobile Drawer (mobile)
│   │   │   └── List of Menu Items
│   │   │
│   │   ├── Notifications Menu
│   │   │   ├── Header ("Notifications")
│   │   │   ├── Notification List
│   │   │   │   └── Notification Items
│   │   │   │       ├── Icon (type-based)
│   │   │   │       ├── Title + Priority Chip
│   │   │   │       ├── Message
│   │   │   │       ├── Timestamp
│   │   │   │       └── Delete Button
│   │   │   └── "View All" Button
│   │   │
│   │   └── Profile Menu
│   │       ├── User Info (name, email)
│   │       ├── My Profile MenuItem
│   │       ├── Settings MenuItem
│   │       └── Logout MenuItem
│   │
│   └── Container
│       └── Outlet (renders child routes)
│           │
│           ├── Dashboard.js
│           │   ├── Welcome Header
│           │   │   ├── Greeting (time-based)
│           │   │   └── Subtitle
│           │   │
│           │   ├── Stats Cards Grid
│           │   │   └── Stats Card (x4)
│           │   │       ├── Title
│           │   │       ├── Value (large)
│           │   │       ├── Trend Indicator
│           │   │       └── Icon Avatar
│           │   │
│           │   ├── Main Content Grid
│           │   │   ├── QuickActionsPanel (8 cols)
│           │   │   │   ├── Title
│           │   │   │   └── Action Buttons Grid
│           │   │   │       └── Action Button (x2-4)
│           │   │   │           ├── Icon
│           │   │   │           └── Label
│           │   │   │
│           │   │   └── NotificationsCenter (4 cols, compact)
│           │   │       ├── Header
│           │   │       │   ├── Title + Badge
│           │   │       │   └── Actions (Refresh, Mark All Read)
│           │   │       ├── Notification List (5 items)
│           │   │       │   └── Notification Item
│           │   │       │       ├── Icon
│           │   │       │       ├── Title + Priority
│           │   │       │       ├── Message
│           │   │       │       ├── Timestamp
│           │   │       │       └── Delete Button
│           │   │       └── "View All" Button
│           │   │
│           │   ├── Upcoming Matches Widget (6 cols)
│           │   │   ├── Title
│           │   │   ├── Match List
│           │   │   │   └── Match Item (x3)
│           │   │   │       ├── Avatar Icon
│           │   │   │       ├── Teams
│           │   │   │       └── Date/Time
│           │   │   └── "View All Fixtures" Button
│           │   │
│           │   └── Recent Activity Widget (6 cols)
│           │       ├── Title
│           │       ├── Activity List
│           │       │   └── Activity Item (x3)
│           │       │       ├── Avatar Icon
│           │       │       ├── Title
│           │       │       ├── Subtitle
│           │       │       └── Timestamp
│           │       └── "View All Activity" Button
│           │
│           ├── Search.js
│           │   ├── Page Title
│           │   ├── Search Input Card
│           │   │   └── TextField
│           │   │       ├── SearchIcon
│           │   │       └── Input
│           │   │
│           │   └── Results Card
│           │       ├── Header
│           │       │   ├── Title
│           │       │   └── Result Count Chip
│           │       ├── Tabs
│           │       │   ├── Leagues Tab
│           │       │   ├── Teams Tab
│           │       │   ├── Fixtures Tab
│           │       │   ├── Referees Tab
│           │       │   └── Players Tab
│           │       │
│           │       └── Tab Content
│           │           └── Result List
│           │               └── Result Item
│           │                   ├── Avatar Icon
│           │                   ├── Primary Text
│           │                   └── Secondary Text + Chips
│           │
│           └── [Other Routes...]
│               ├── Leagues
│               ├── Teams
│               ├── Fixtures
│               ├── Referees
│               ├── Statistics
│               └── Events
```

---

## Component Relationships

### Parent-Child Relationships

```
Layout
├── DashboardHeader (always visible)
└── Outlet (route-specific content)
    ├── Dashboard (uses QuickActionsPanel, NotificationsCenter)
    ├── Search (standalone)
    └── Other Pages
```

### Shared Components

```
usePermissions Hook
├── Used by: DashboardHeader
├── Used by: QuickActionsPanel
├── Used by: Dashboard
└── Used by: All Protected Components

PermissionGate Component
├── Used in: DashboardHeader (menu items)
├── Used in: QuickActionsPanel (actions)
└── Used in: Dashboard (widgets)
```

---

## Data Flow

### Authentication Flow
```
User Login
    ↓
authSlice (Redux)
    ↓
localStorage (persist)
    ↓
usePermissions Hook
    ↓
Components (role-based rendering)
```

### Notification Flow
```
Backend Event
    ↓
API Call (GET /notifications)
    ↓
NotificationsCenter State
    ↓
Display in Header Badge
    ↓
Display in Dropdown Menu
    ↓
Display in Dashboard Widget
```

### Search Flow
```
User Input (Header)
    ↓
Navigate to /search?q=query
    ↓
Search Component
    ↓
API Call (GET /search?q=query)
    ↓
Display Results in Tabs
    ↓
Click Result → Navigate to Detail
```

### Navigation Flow
```
User Action (click)
    ↓
useNavigate Hook
    ↓
React Router
    ↓
Layout (persistent)
    ↓
Outlet (new content)
```

---

## State Management

### Component State (useState)

**DashboardHeader:**
- `mobileMenuOpen` - Mobile drawer state
- `notificationAnchor` - Notification menu anchor
- `profileAnchor` - Profile menu anchor
- `searchQuery` - Search input value

**QuickActionsPanel:**
- No local state (uses hooks only)

**NotificationsCenter:**
- `notifications` - Array of notifications
- `loading` - Loading state

**Dashboard:**
- `stats` - Dashboard statistics
- `loading` - Loading state

**Search:**
- `query` - Search query
- `activeTab` - Active tab index
- `loading` - Loading state
- `results` - Search results object

### Global State (Redux)

**authSlice:**
- `user` - Current user object
- `token` - JWT token
- `isLoading` - Auth loading state
- `isError` - Auth error state
- `isSuccess` - Auth success state
- `message` - Auth message

---

## Props Flow

### DashboardHeader
```javascript
// No props (uses hooks)
useNavigate()
useDispatch()
useTheme()
useMediaQuery()
usePermissions()
```

### QuickActionsPanel
```javascript
// No props (uses hooks)
useNavigate()
usePermissions()
```

### NotificationsCenter
```javascript
Props:
- compact: boolean (optional, default: false)

Hooks:
- useState()
- useEffect()
- useTheme()
```

### Dashboard
```javascript
// No props (uses hooks)
useNavigate()
usePermissions()
useState()
useEffect()
```

### Search
```javascript
// No props (uses hooks)
useSearchParams()
useNavigate()
useState()
useEffect()
```

---

## Event Handlers

### DashboardHeader Events
```javascript
handleLogout()           // Logout user
handleSearch()           // Submit search
handleNotificationClick() // Open notifications
handleProfileClick()     // Open profile menu
handleMobileMenuToggle() // Toggle mobile menu
handleMenuItemClick()    // Navigate from menu
```

### QuickActionsPanel Events
```javascript
onClick()               // Navigate to action target
```

### NotificationsCenter Events
```javascript
handleMarkAsRead()      // Mark notification as read
handleMarkAllAsRead()   // Mark all as read
handleDelete()          // Delete notification
handleRefresh()         // Refresh notifications
handleNotificationClick() // Navigate to related entity
```

### Dashboard Events
```javascript
handleCardClick()       // Navigate from stats card
handleActionClick()     // Navigate from quick action
handleMatchClick()      // Navigate to fixture
handleActivityClick()   // Navigate to activity
```

### Search Events
```javascript
handleSearchSubmit()    // Submit search
handleTabChange()       // Change active tab
handleResultClick()     // Navigate to result
```

---

## Styling Hierarchy

### Theme Provider (Material-UI)
```
ThemeProvider
├── Primary Color: #1976d2
├── Secondary Color: #9c27b0
├── Success Color: #2e7d32
├── Error Color: #d32f2f
├── Warning Color: #ed6c02
└── Info Color: #0288d1
```

### Component Styling
```
sx prop (inline styles)
├── Responsive breakpoints
├── Theme spacing
├── Theme colors
└── Custom styles

Styled Components (if needed)
└── Custom styled components
```

### Responsive Breakpoints
```
xs: 0px      (mobile)
sm: 600px    (tablet)
md: 900px    (small desktop)
lg: 1200px   (desktop)
xl: 1536px   (large desktop)
```

---

## Routing Structure

```
/
├── /login (public)
├── /register (public)
├── /unauthorized (public)
│
└── / (protected, Layout wrapper)
    ├── /dashboard (Dashboard)
    ├── /search (Search)
    │
    ├── /leagues
    │   ├── / (LeagueList)
    │   ├── /:id (LeagueDetails)
    │   ├── /create (LeagueForm, ADMIN+)
    │   └── /:id/edit (LeagueForm, MANAGER+)
    │
    ├── /teams
    │   ├── / (Teams)
    │   └── /:id (TeamDetails)
    │
    ├── /fixtures
    │   ├── / (FixtureList)
    │   └── /:id/result (MatchResult)
    │
    ├── /referees
    │   ├── / (RefereeManagement)
    │   ├── /:id (RefereeProfile)
    │   └── /available-fixtures (AvailableFixtures, REFEREE)
    │
    ├── /standings/:divisionId (StandingsTable)
    ├── /statistics (StatisticsDashboard)
    ├── /events (Events)
    │
    └── /admin (MANAGER+)
        ├── /permissions (PermissionMatrix)
        └── /roles (RoleManagement, ADMIN+)
```

---

## Hook Dependencies

### usePermissions
```javascript
Dependencies:
- useSelector (Redux)
- hasPermission (util)
- hasRole (util)
- getRolePermissions (util)
- getRoleName (util)

Returns:
- user
- hasPermission()
- hasRole()
- permissions
- roleName
- isAuthenticated
```

### useNavigate
```javascript
From: react-router-dom
Usage: Navigate programmatically
```

### useDispatch
```javascript
From: react-redux
Usage: Dispatch Redux actions
```

### useTheme
```javascript
From: @mui/material
Usage: Access Material-UI theme
```

### useMediaQuery
```javascript
From: @mui/material
Usage: Responsive breakpoint detection
```

---

## Performance Considerations

### Memoization Opportunities
```javascript
// Expensive computations
const statsCards = useMemo(() => getStatsCards(), [role]);

// Expensive components
const MemoizedStatsCard = memo(StatsCard);

// Callbacks
const handleClick = useCallback(() => {
  navigate('/path');
}, [navigate]);
```

### Code Splitting
```javascript
// Lazy load routes
const Dashboard = lazy(() => import('./pages/Dashboard'));
const Search = lazy(() => import('./pages/Search'));
```

### Debouncing
```javascript
// Search input
const debouncedSearch = debounce(performSearch, 300);
```

---

## Testing Structure

### Unit Tests
```
DashboardHeader.test.js
├── renders correctly
├── shows role indicator
├── opens mobile menu
├── handles search
├── shows notifications
└── handles logout

QuickActionsPanel.test.js
├── renders role-specific actions
├── navigates on click
└── shows correct icons

NotificationsCenter.test.js
├── displays notifications
├── marks as read
├── deletes notification
└── refreshes data

Dashboard.test.js
├── renders stats cards
├── shows quick actions
├── displays notifications
└── handles navigation

Search.test.js
├── performs search
├── displays results
├── switches tabs
└── navigates to result
```

---

## Accessibility Tree

```
App
├── Navigation (role="navigation")
│   ├── Logo (role="link")
│   ├── Search (role="search")
│   ├── Notifications (role="button", aria-label)
│   └── Profile (role="button", aria-label)
│
├── Main (role="main")
│   ├── Heading (h1)
│   ├── Stats (role="region")
│   ├── Actions (role="region")
│   └── Notifications (role="region")
│
└── Menus (role="menu")
    ├── Mobile Menu (role="navigation")
    ├── Notifications Menu (role="menu")
    └── Profile Menu (role="menu")
```

---

## Summary

The dashboard framework follows a clear hierarchical structure with:

✅ **Clear Parent-Child Relationships**
✅ **Unidirectional Data Flow**
✅ **Separation of Concerns**
✅ **Reusable Components**
✅ **Consistent Patterns**
✅ **Performance Optimized**
✅ **Accessible Structure**
✅ **Testable Architecture**

This structure makes the codebase maintainable, scalable, and easy to understand.
