# Role-Based Access Control (RBAC) Documentation

## Overview
Complete RBAC implementation for the Football League Management System with 7 role levels and granular permissions.

---

## Role Hierarchy

### Numeric Role Values
```javascript
SUPERADMIN: 100      // Full system access
LEAGUE_ADMIN: 80     // League-wide administration
LEAGUE_MANAGER: 60   // League operations management
TEAM_MANAGER: 40     // Team-specific management
REFEREE: 30          // Match officiating and result entry
DATA_CLERK: 20       // Data entry only
VIEWER: 0            // Read-only access
```

### Role Descriptions

#### SUPERADMIN (100)
- **Purpose**: System-wide administration
- **Access**: All features and all leagues
- **Typical Users**: System administrators, platform owners
- **Key Permissions**:
  - Create/delete leagues
  - Assign superadmin role
  - Access all audit logs
  - System settings management

#### LEAGUE_ADMIN (80)
- **Purpose**: League-level administration
- **Access**: Full control within assigned leagues
- **Typical Users**: League presidents, administrators
- **Key Permissions**:
  - Create/manage seasons and divisions
  - Assign roles (except superadmin)
  - Manage all teams in league
  - Verify match results
  - Access league audit logs

#### LEAGUE_MANAGER (60)
- **Purpose**: League operations management
- **Access**: Operational control within leagues
- **Typical Users**: League coordinators, operations managers
- **Key Permissions**:
  - Schedule fixtures
  - Manage teams
  - Verify results
  - Recalculate standings
  - Send notifications

#### TEAM_MANAGER (40)
- **Purpose**: Team-specific management
- **Access**: Own team only
- **Typical Users**: Team managers, coaches
- **Key Permissions**:
  - Manage own team roster
  - Add/remove players
  - Submit match lineups
  - View team statistics

#### REFEREE (30)
- **Purpose**: Match officiating
- **Access**: Match result entry
- **Typical Users**: Referees, match officials
- **Key Permissions**:
  - Enter match results
  - Add match events
  - Update match statistics
  - Approve lineups

#### DATA_CLERK (20)
- **Purpose**: Data entry
- **Access**: Limited data entry capabilities
- **Typical Users**: Data entry staff, assistants
- **Key Permissions**:
  - Enter match results
  - Add match events
  - Update player statistics
  - Read-only for most data

#### VIEWER (0)
- **Purpose**: Read-only access
- **Access**: View public information
- **Typical Users**: Fans, general public
- **Key Permissions**:
  - View leagues, teams, fixtures
  - View standings
  - View match results
  - No editing capabilities

---

## Permission Matrix

### Complete Permission List

#### League Management
| Permission | SUPER | L_ADMIN | L_MGR | T_MGR | REF | CLERK | VIEW |
|-----------|-------|---------|-------|-------|-----|-------|------|
| league:create | ✓ | | | | | | |
| league:read | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| league:update | ✓ | ✓ | | | | | |
| league:delete | ✓ | | | | | | |
| league:settings | ✓ | ✓ | | | | | |

#### Season Management
| Permission | SUPER | L_ADMIN | L_MGR | T_MGR | REF | CLERK | VIEW |
|-----------|-------|---------|-------|-------|-----|-------|------|
| season:create | ✓ | ✓ | | | | | |
| season:read | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| season:update | ✓ | ✓ | | | | | |
| season:delete | ✓ | ✓ | | | | | |
| season:activate | ✓ | ✓ | | | | | |

#### Team Management
| Permission | SUPER | L_ADMIN | L_MGR | T_MGR | REF | CLERK | VIEW |
|-----------|-------|---------|-------|-------|-----|-------|------|
| team:create | ✓ | ✓ | ✓ | | | | |
| team:read | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| team:update | ✓ | ✓ | ✓ | ✓* | | | |
| team:delete | ✓ | ✓ | | | | | |

*Own team only

#### Player Management
| Permission | SUPER | L_ADMIN | L_MGR | T_MGR | REF | CLERK | VIEW |
|-----------|-------|---------|-------|-------|-----|-------|------|
| player:add | ✓ | ✓ | ✓ | ✓ | | | |
| player:read | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| player:update | ✓ | ✓ | ✓ | ✓ | | | |
| player:remove | ✓ | ✓ | ✓ | ✓ | | | |
| player:stats:update | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | |

#### Fixture Management
| Permission | SUPER | L_ADMIN | L_MGR | T_MGR | REF | CLERK | VIEW |
|-----------|-------|---------|-------|-------|-----|-------|------|
| fixture:create | ✓ | ✓ | ✓ | | | | |
| fixture:read | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| fixture:update | ✓ | ✓ | ✓ | | | | |
| fixture:delete | ✓ | ✓ | | | | | |

#### Match Result Management
| Permission | SUPER | L_ADMIN | L_MGR | T_MGR | REF | CLERK | VIEW |
|-----------|-------|---------|-------|-------|-----|-------|------|
| result:enter | ✓ | ✓ | ✓ | | ✓ | ✓ | |
| result:update | ✓ | ✓ | ✓ | | ✓ | | |
| result:verify | ✓ | ✓ | ✓ | | | | |
| result:delete | ✓ | ✓ | | | | | |

#### User & Role Management
| Permission | SUPER | L_ADMIN | L_MGR | T_MGR | REF | CLERK | VIEW |
|-----------|-------|---------|-------|-------|-----|-------|------|
| user:create | ✓ | ✓ | | | | | |
| user:read | ✓ | ✓ | ✓ | | | | |
| user:update | ✓ | ✓ | | | | | |
| user:delete | ✓ | | | | | | |
| role:assign | ✓ | ✓ | | | | | |
| role:view | ✓ | ✓ | ✓ | | | | |

---

## Implementation

### Backend Middleware

#### 1. requirePermission
Check if user has specific permission:
```javascript
router.post('/teams',
  protect,
  requirePermission('team:create'),
  createTeam
);
```

#### 2. requireRole
Check if user has minimum role level:
```javascript
router.get('/admin/users',
  protect,
  requireRole(ROLES.LEAGUE_ADMIN),
  getUsers
);
```

#### 3. requireOwnership
Check if user owns the resource (for team managers):
```javascript
router.put('/teams/:id',
  protect,
  requireOwnership('Team', 'id'),
  updateTeam
);
```

#### 4. requireLeaguePermission
Check league-specific permissions:
```javascript
router.post('/leagues/:leagueId/seasons',
  protect,
  requireLeaguePermission('season:create'),
  createSeason
);
```

### Frontend Components

#### 1. ProtectedRoute
Route-level protection:
```jsx
<Route
  path="/admin/roles"
  element={
    <ProtectedRoute minRole={ROLES.LEAGUE_ADMIN}>
      <RoleManagement />
    </ProtectedRoute>
  }
/>
```

#### 2. PermissionGate
Component-level protection:
```jsx
<PermissionGate permission="team:create">
  <Button>Create Team</Button>
</PermissionGate>
```

#### 3. usePermissions Hook
Permission checking in components:
```jsx
const { hasPermission, hasRole, roleName } = usePermissions();

if (hasPermission('fixture:create')) {
  // Show create fixture button
}
```

---

## API Endpoints

### Role Management

#### GET /api/roles
Get all available roles
- **Access**: LEAGUE_MANAGER+
- **Returns**: List of roles with permissions

#### GET /api/roles/:roleValue/permissions
Get permissions for specific role
- **Access**: LEAGUE_MANAGER+
- **Returns**: Permission list

#### POST /api/roles/assign
Assign global role to user
- **Access**: LEAGUE_ADMIN+
- **Body**: `{ userId, role }`
- **Returns**: Updated user

#### POST /api/roles/assign-league
Assign league-specific role
- **Access**: LEAGUE_ADMIN+
- **Body**: `{ userId, leagueId, role }`
- **Returns**: Updated user

#### DELETE /api/roles/revoke-league
Revoke league-specific role
- **Access**: LEAGUE_ADMIN+
- **Body**: `{ userId, leagueId }`
- **Returns**: Success message

#### GET /api/roles/my-permissions
Get current user's permissions
- **Access**: Authenticated users
- **Returns**: User's permissions

---

## Admin Panel Features

### 1. Role Management Page
- View all users and their roles
- Assign/change user roles
- View role hierarchy
- Filter users by role
- Audit role changes

### 2. Permission Matrix Page
- View complete permission matrix
- See which roles have which permissions
- Search permissions
- Export permission report

### 3. User Management
- Create new users
- Assign roles (global and league-specific)
- Activate/deactivate users
- View user activity logs

---

## Security Features

### 1. Hierarchical Permissions
- Higher roles inherit lower role permissions
- Superadmin bypasses all checks
- Cannot assign role higher than your own

### 2. League-Specific Roles
- Users can have different roles in different leagues
- League-specific roles override global role for that league
- Flexible multi-league management

### 3. Audit Logging
- All role changes logged
- Permission checks logged
- User activity tracked
- 90-day retention

### 4. Resource Ownership
- Team managers can only access their own teams
- Automatic ownership validation
- Prevents unauthorized access

---

## Usage Examples

### Example 1: Creating a Team
```javascript
// Backend route
router.post('/teams',
  protect,                          // Must be authenticated
  requirePermission('team:create'), // Must have permission
  auditLog('team_created', 'team'), // Log the action
  createTeam                        // Controller
);

// Frontend component
<PermissionGate permission="team:create">
  <Button onClick={handleCreateTeam}>
    Create Team
  </Button>
</PermissionGate>
```

### Example 2: Updating Own Team
```javascript
// Backend route
router.put('/teams/:id',
  protect,
  requireOwnership('Team', 'id'),  // Check ownership
  requirePermission('team:update'),
  updateTeam
);

// Frontend
const { hasPermission } = usePermissions();

if (hasPermission('team:update')) {
  // Show edit button
}
```

### Example 3: League-Specific Access
```javascript
// Backend route
router.post('/leagues/:leagueId/seasons',
  protect,
  requireLeaguePermission('season:create'),
  createSeason
);

// User has TEAM_MANAGER globally but LEAGUE_ADMIN in League A
// Can create seasons in League A but not in League B
```

---

## Best Practices

### 1. Always Use Middleware
- Never check permissions in controllers
- Use middleware for consistent enforcement
- Combine multiple middleware as needed

### 2. Principle of Least Privilege
- Assign minimum necessary role
- Use league-specific roles when possible
- Regular permission audits

### 3. Frontend + Backend Validation
- Frontend for UX (hide/show elements)
- Backend for security (enforce permissions)
- Never trust frontend alone

### 4. Audit Everything
- Log all role changes
- Log permission denials
- Monitor suspicious activity

### 5. Clear Role Definitions
- Document each role's purpose
- Train users on role capabilities
- Regular role reviews

---

## Testing Permissions

### Manual Testing
1. Create users with different roles
2. Test each permission level
3. Verify ownership checks
4. Test league-specific roles

### Automated Testing
```javascript
describe('RBAC Tests', () => {
  it('should allow LEAGUE_ADMIN to create season', async () => {
    // Test implementation
  });

  it('should deny VIEWER from creating team', async () => {
    // Test implementation
  });

  it('should allow TEAM_MANAGER to update own team', async () => {
    // Test implementation
  });
});
```

---

## Troubleshooting

### Common Issues

**Issue**: User can't access resource they should have access to
- Check user's role value
- Verify permission is defined
- Check league-specific roles
- Review audit logs

**Issue**: Permission denied errors
- Verify JWT token is valid
- Check role assignment
- Ensure middleware order is correct
- Review permission matrix

**Issue**: Role changes not taking effect
- User may need to re-login
- Check token expiration
- Verify role was saved to database

---

This RBAC system provides enterprise-grade access control with flexibility for multi-league management while maintaining security and auditability.
