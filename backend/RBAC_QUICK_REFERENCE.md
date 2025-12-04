# RBAC Quick Reference Guide

## Role Values
```
SUPERADMIN: 100
LEAGUE_ADMIN: 80
LEAGUE_MANAGER: 60
TEAM_MANAGER: 40
REFEREE: 30
DATA_CLERK: 20
VIEWER: 0
```

## Common Middleware Usage

### Require Permission
```javascript
router.post('/teams',
  protect,
  requirePermission('team:create'),
  createTeam
);
```

### Require Role
```javascript
router.get('/admin',
  protect,
  requireRole(ROLES.LEAGUE_ADMIN),
  getAdminData
);
```

### Require Ownership
```javascript
router.put('/teams/:id',
  protect,
  requireOwnership('Team', 'id'),
  updateTeam
);
```

### League-Specific Permission
```javascript
router.post('/leagues/:leagueId/seasons',
  protect,
  requireLeaguePermission('season:create'),
  createSeason
);
```

## Frontend Components

### Protected Route
```jsx
<Route
  path="/admin"
  element={
    <ProtectedRoute minRole={ROLES.LEAGUE_ADMIN}>
      <AdminPanel />
    </ProtectedRoute>
  }
/>
```

### Permission Gate
```jsx
<PermissionGate permission="team:create">
  <Button>Create Team</Button>
</PermissionGate>
```

### usePermissions Hook
```jsx
const { hasPermission, hasRole, roleName } = usePermissions();

if (hasPermission('fixture:create')) {
  // Show button
}
```

## Key Permissions

### Most Common
- `league:read` - View leagues (VIEWER+)
- `team:create` - Create teams (LEAGUE_MANAGER+)
- `team:update` - Update teams (TEAM_MANAGER+ own team)
- `fixture:create` - Schedule matches (LEAGUE_MANAGER+)
- `result:enter` - Enter results (DATA_CLERK+)
- `result:verify` - Verify results (LEAGUE_MANAGER+)
- `role:assign` - Assign roles (LEAGUE_ADMIN+)

### Admin Only
- `league:create` - Create leagues (SUPERADMIN)
- `league:delete` - Delete leagues (SUPERADMIN)
- `user:delete` - Delete users (SUPERADMIN)
- `audit:read:all` - View all audit logs (SUPERADMIN)

## API Endpoints

### Role Management
- `GET /api/roles` - List all roles
- `GET /api/roles/my-permissions` - Get my permissions
- `POST /api/roles/assign` - Assign global role
- `POST /api/roles/assign-league` - Assign league role
- `DELETE /api/roles/revoke-league` - Revoke league role

## Testing Checklist

- [ ] VIEWER can only read data
- [ ] DATA_CLERK can enter results
- [ ] REFEREE can enter and update results
- [ ] TEAM_MANAGER can only manage own team
- [ ] LEAGUE_MANAGER can manage all teams in league
- [ ] LEAGUE_ADMIN can assign roles
- [ ] SUPERADMIN has full access
