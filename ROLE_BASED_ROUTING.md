# Role-Based Dashboard Routing Implementation

## Overview
This implementation ensures users are automatically redirected to their appropriate dashboard based on their role upon login or navigation.

## Role Hierarchy

| Role Value | Role Name | Dashboard Route |
|------------|-----------|-----------------|
| 100 | Super Admin | `/superadmin` |
| 80 | League Admin | `/league-admin` |
| 60 | League Manager | `/league-manager` |
| 40 | Team Manager | `/team-manager` |
| 30 | Referee | `/referee-dashboard` |
| 20 | Data Clerk | `/data-clerk` |
| 0 | Viewer | `/dashboard` |

## Implementation Components

### 1. Role Redirect Utility (`utils/roleRedirect.js`)
Provides helper functions to get dashboard routes based on user roles:
- `getRoleDashboard(userRole)` - Returns the dashboard route path
- `getRoleDashboardName(userRole)` - Returns the dashboard display name

### 2. Updated Login Flow
**Files Modified:**
- `frontend/src/pages/Login.js`
- `frontend/src/pages/Register.js`

**Changes:**
- Imports `getRoleDashboard` utility
- Redirects to role-specific dashboard instead of generic `/dashboard`
- Uses `user.role` to determine the correct dashboard route

```javascript
// Before
navigate('/dashboard');

// After
const dashboardRoute = user?.role ? getRoleDashboard(user.role) : '/dashboard';
navigate(dashboardRoute);
```

### 3. Enhanced App Routing (`frontend/src/App.js`)
**Changes:**
- Added `getDashboardRoute()` function to determine default dashboard
- Updated redirect logic for authenticated users
- Ensures role-based routing from app entry point

```javascript
const getDashboardRoute = () => {
  if (!user) return '/login';
  
  switch (user.role) {
    case ROLES.SUPERADMIN:
      return '/superadmin';
    case ROLES.LEAGUE_ADMIN:
      return '/league-admin';
    // ... other roles
    default:
      return '/dashboard';
  }
};
```

### 4. Updated Auth Controller (`backend/controllers/authController.js`)
**Changes:**
- Enhanced login response to include `avatar` field
- Consistent user data structure with both `id` and `_id`
- Ensures `role` is always included in response

```javascript
const userData = {
  id: user._id,
  _id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  avatar: user.avatar || null,
  token: generateToken(user._id)
};
```

### 5. Enhanced usePermissions Hook
**New Properties:**
- `dashboardRoute` - Gets user's role-specific dashboard route
- `dashboardName` - Gets user's dashboard display name

**Usage:**
```javascript
const { user, hasRole, dashboardRoute, dashboardName } = usePermissions();

// Navigate to user's dashboard
navigate(dashboardRoute);

// Display dashboard name
console.log(dashboardName); // "Super Admin Dashboard"
```

### 6. Dashboard Router Component
**File:** `frontend/src/components/DashboardRouter.js`

A helper component that automatically redirects users from generic routes to their role-specific dashboard.

## User Flow Examples

### 1. Super Admin Login
```
1. User logs in with Super Admin credentials
2. Backend returns role: 100
3. Frontend detects role and redirects to /superadmin
4. SuperAdminDashboard component loads
```

### 2. Team Manager Login
```
1. User logs in with Team Manager credentials
2. Backend returns role: 40
3. Frontend detects role and redirects to /team-manager
4. TeamManagerDashboard component loads
```

### 3. Unauthorized Access
```
1. Team Manager tries to access /superadmin
2. ProtectedRoute checks minRole={ROLES.SUPERADMIN}
3. User role (40) < required role (100)
4. User redirected to /unauthorized
```

## Protected Routes

All role-specific dashboards are protected with `ProtectedRoute` component:

```javascript
<Route
  path="superadmin"
  element={
    <ProtectedRoute minRole={ROLES.SUPERADMIN}>
      <SuperAdminDashboard />
    </ProtectedRoute>
  }
/>
```

## Security Features

1. **Backend Role Validation**: User roles are stored and validated on the backend
2. **Frontend Route Protection**: Protected routes check user roles before rendering
3. **Automatic Redirect**: Unauthorized access attempts redirect to `/unauthorized`
4. **Token-Based Auth**: JWT tokens include user role information
5. **Role Hierarchy**: Higher roles can access lower-level features

## Testing Role-Based Routing

### Test Scenarios:

1. **Login with Different Roles**
   - Create test users with different roles
   - Login and verify correct dashboard loads
   - Check URL matches role-specific route

2. **Direct URL Access**
   - Try accessing `/superadmin` as Team Manager
   - Verify redirect to `/unauthorized`
   - Try accessing own dashboard - should succeed

3. **Navigation Between Dashboards**
   - Navigate from role dashboard to `/dashboard`
   - Should redirect back to role-specific dashboard
   - Verify breadcrumbs and navigation work correctly

4. **Logout and Re-login**
   - Logout from role dashboard
   - Re-login with different role
   - Verify new dashboard loads correctly

## Common Issues and Solutions

### Issue: User redirected to wrong dashboard
**Solution:** 
- Check user role value in Redux state
- Verify `getRoleDashboard()` logic matches role values
- Ensure backend returns correct role

### Issue: Loop redirects after login
**Solution:**
- Check `useEffect` dependencies in Login component
- Ensure `reset()` is called after navigation
- Verify no conflicting redirects in App.js

### Issue: Protected route not blocking access
**Solution:**
- Verify `ProtectedRoute` component receives correct `minRole`
- Check `hasRole()` function logic
- Ensure user role is number type, not string

## Next Steps

1. **Add Role Management UI**: Allow admins to change user roles
2. **Role-Based Features**: Show/hide features based on roles
3. **Activity Logging**: Track role-based access attempts
4. **Role Permissions Matrix**: Visual display of what each role can do
5. **Multi-Role Support**: Allow users to have multiple roles and switch between them
