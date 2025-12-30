# Role-Based Dashboard System - Complete Architecture

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                        FOOTBALL LEAGUE MANAGEMENT SYSTEM                     │
│                           Role-Based Dashboard Access                        │
└─────────────────────────────────────────────────────────────────────────────┘

                                    LOGIN
                                      ↓
                          [Authentication & Role Check]
                                      ↓
                        ┌─────────────┴─────────────┐
                        │   roleRedirect.js         │
                        │   Determines Dashboard    │
                        └─────────────┬─────────────┘
                                      ↓
        ┌─────────────┬───────┬──────┴──────┬──────┬───────┬─────────┐
        │             │       │             │      │       │         │
        ↓             ↓       ↓             ↓      ↓       ↓         ↓

┌──────────────┐ ┌──────────┐ ┌──────────┐ ┌────────┐ ┌────────┐ ┌────────┐ ┌────────┐
│ SUPER ADMIN  │ │  LEAGUE  │ │  LEAGUE  │ │  TEAM  │ │REFEREE │ │  DATA  │ │ VIEWER │
│   (100)      │ │  ADMIN   │ │ MANAGER  │ │MANAGER │ │  (30)  │ │ CLERK  │ │  (0)   │
│              │ │   (80)   │ │   (60)   │ │  (40)  │ │        │ │  (20)  │ │  [NEW] │
└──────┬───────┘ └────┬─────┘ └────┬─────┘ └───┬────┘ └───┬────┘ └───┬────┘ └───┬────┘
       │              │            │            │          │          │          │
       ↓              ↓            ↓            ↓          ↓          ↓          ↓
  /superadmin   /league-admin /league-manager /team-mgr /referee  /data-clerk /viewer


┌─────────────────────────────────────────────────────────────────────────────┐
│                         ROLE-SPECIFIC FEATURES                               │
└─────────────────────────────────────────────────────────────────────────────┘

┌──────────────────────────────────────────────────────────────────────────┐
│ SUPER ADMIN DASHBOARD (/superadmin) - Role: 100                          │
├──────────────────────────────────────────────────────────────────────────┤
│ ✓ System Overview          ✓ User Management       ✓ League Hierarchy   │
│ ✓ Global Analytics         ✓ Financial Control     ✓ Audit Logs         │
│ ✓ Settings                 ✓ Reports               ✓ Full System Access  │
└──────────────────────────────────────────────────────────────────────────┘

┌──────────────────────────────────────────────────────────────────────────┐
│ LEAGUE ADMIN DASHBOARD (/league-admin) - Role: 80                        │
├──────────────────────────────────────────────────────────────────────────┤
│ ✓ League Overview          ✓ Season Management     ✓ Division Setup     │
│ ✓ Team Registration        ✓ Referee Assignment    ✓ Data Clerk Mgmt    │
│ ✓ User Management          ✓ Announcements         ✓ Financial Mgmt     │
│ ✓ League Reports           ✓ League Audit Logs     ✓ League Settings    │
└──────────────────────────────────────────────────────────────────────────┘

┌──────────────────────────────────────────────────────────────────────────┐
│ LEAGUE MANAGER DASHBOARD (/league-manager) - Role: 60                    │
├──────────────────────────────────────────────────────────────────────────┤
│ ✓ League Overview          ✓ Fixture Generation    ✓ Schedule Config    │
│ ✓ Result Verification      ✓ Team Coordination     ✓ Standings Monitor  │
│ ✓ Statistics Dashboard     ✓ Communications        ✓ Reports            │
└──────────────────────────────────────────────────────────────────────────┘

┌──────────────────────────────────────────────────────────────────────────┐
│ TEAM MANAGER DASHBOARD (/team-manager) - Role: 40                        │
├──────────────────────────────────────────────────────────────────────────┤
│ ✓ Team Overview            ✓ Roster Management     ✓ Player Statistics  │
│ ✓ Upcoming Fixtures        ✓ Match Results         ✓ Training Schedule  │
│ ✓ Team Performance         ✓ Communications        ✓ Team Documents     │
└──────────────────────────────────────────────────────────────────────────┘

┌──────────────────────────────────────────────────────────────────────────┐
│ REFEREE DASHBOARD (/referee-dashboard) - Role: 30                        │
├──────────────────────────────────────────────────────────────────────────┤
│ ✓ Referee Profile          ✓ Availability Calendar ✓ Available Fixtures │
│ ✓ My Assignments           ✓ Performance Stats     ✓ Payment Tracking   │
│ ✓ Rating History           ✓ Certifications        ✓ Fixture Claiming   │
└──────────────────────────────────────────────────────────────────────────┘

┌──────────────────────────────────────────────────────────────────────────┐
│ DATA CLERK DASHBOARD (/data-clerk) - Role: 20                            │
├──────────────────────────────────────────────────────────────────────────┤
│ ✓ Live Match Center        ✓ Match Event Entry     ✓ Result Entry       │
│ ✓ Statistics Entry         ✓ Entry History         ✓ Connection Status  │
│ ✓ Data Verification        ✓ Real-time Monitoring  ✓ Entry Tracking     │
└──────────────────────────────────────────────────────────────────────────┘

┌──────────────────────────────────────────────────────────────────────────┐
│ VIEWER DASHBOARD (/viewer) - Role: 0 [NEW]                               │
├──────────────────────────────────────────────────────────────────────────┤
│ ✓ Quick Stats              ✓ Upcoming Fixtures     ✓ Recent Matches     │
│ ✓ League Standings         ✓ Statistics View       ✓ Navigation Panel   │
│ ✗ NO MODIFICATION ACCESS   ✓ Read-Only Everything  ✓ Public Data Only   │
└──────────────────────────────────────────────────────────────────────────┘


┌─────────────────────────────────────────────────────────────────────────────┐
│                         PERMISSION ENFORCEMENT                               │
└─────────────────────────────────────────────────────────────────────────────┘

┌──────────────┐
│  Frontend    │
│  Protection  │
├──────────────┤
│ App.js       │──→ Route protection with ProtectedRoute
│              │
│ Dashboards   │──→ Role verification in useEffect
│              │──→ Redirect to /unauthorized if no access
│              │
│ Components   │──→ PermissionGate for conditional rendering
│              │──→ usePermissions hook for checks
└──────────────┘

┌──────────────┐
│   Backend    │
│  Protection  │
├──────────────┤
│ Middleware   │──→ requirePermission(permission)
│              │──→ requireRole(minRole)
│              │──→ requireOwnership(resourceModel)
│              │
│ Routes       │──→ All endpoints protected
│              │──→ JWT authentication required
│              │
│ Audit        │──→ All actions logged
│              │──→ IP tracking for security
└──────────────┘


┌─────────────────────────────────────────────────────────────────────────────┐
│                           COMPONENT STRUCTURE                                │
└─────────────────────────────────────────────────────────────────────────────┘

Each Dashboard Component:
├── DashboardLayout (Shared)
│   ├── Header (User info, notifications, search)
│   ├── Sidebar (Role-based navigation)
│   └── Content Area
│       ├── Quick Stats
│       ├── Tab Navigation
│       └── Tab Content (Role-specific components)

Example - Viewer Dashboard:
ViewerDashboard
├── DashboardLayout
│   ├── Header
│   ├── Navigation Tabs
│   └── Content
│       ├── ViewerQuickStats
│       ├── ViewerUpcomingFixtures
│       ├── ViewerRecentMatches
│       └── ViewerLeagueStandings


┌─────────────────────────────────────────────────────────────────────────────┐
│                         AUTHENTICATION FLOW                                  │
└─────────────────────────────────────────────────────────────────────────────┘

1. User Login
   ↓
2. Backend validates credentials
   ↓
3. Generate JWT token (includes role)
   ↓
4. Return user data { id, name, email, role, token }
   ↓
5. Frontend stores in Redux (auth slice)
   ↓
6. getRoleDashboard(user.role) → determines route
   ↓
7. Navigate to role-specific dashboard
   ↓
8. Dashboard component verifies role
   ↓
9. Render role-specific features


┌─────────────────────────────────────────────────────────────────────────────┐
│                    FEATURE ACCESS MATRIX                                     │
└─────────────────────────────────────────────────────────────────────────────┘

LEGEND: ✓ = Full Access | ◐ = Scoped Access | ✗ = No Access

┌──────────────────────┬──────┬──────┬──────┬──────┬──────┬──────┬──────┐
│ Feature              │Super │League│League│ Team │Refer-│ Data │Viewer│
│                      │Admin │Admin │ Mgr  │ Mgr  │ ee   │Clerk │      │
├──────────────────────┼──────┼──────┼──────┼──────┼──────┼──────┼──────┤
│ View Leagues         │  ✓   │  ✓   │  ✓   │  ✓   │  ✓   │  ✓   │  ✓   │
│ Create Leagues       │  ✓   │  ✗   │  ✗   │  ✗   │  ✗   │  ✗   │  ✗   │
│ Manage Seasons       │  ✓   │  ✓   │  ✗   │  ✗   │  ✗   │  ✗   │  ✗   │
│ Generate Fixtures    │  ✓   │  ✓   │  ✓   │  ✗   │  ✗   │  ✗   │  ✗   │
│ View Fixtures        │  ✓   │  ✓   │  ✓   │  ✓   │  ✓   │  ✓   │  ✓   │
│ Assign Referees      │  ✓   │  ✓   │  ✓   │  ✗   │  ✗   │  ✗   │  ✗   │
│ Claim Fixtures       │  ✗   │  ✗   │  ✗   │  ✗   │  ✓   │  ✗   │  ✗   │
│ Enter Match Data     │  ✓   │  ✓   │  ✓   │  ✗   │  ✗   │  ✓   │  ✗   │
│ Verify Results       │  ✓   │  ✓   │  ✓   │  ✗   │  ✗   │  ✗   │  ✗   │
│ Manage All Teams     │  ✓   │  ◐   │  ✗   │  ✗   │  ✗   │  ✗   │  ✗   │
│ Manage Own Team      │  ✓   │  ✗   │  ✗   │  ✓   │  ✗   │  ✗   │  ✗   │
│ View Standings       │  ✓   │  ✓   │  ✓   │  ✓   │  ✓   │  ✓   │  ✓   │
│ View Statistics      │  ✓   │  ✓   │  ✓   │  ✓   │  ✓   │  ✓   │  ✓   │
│ Manage Users         │  ✓   │  ◐   │  ✗   │  ✗   │  ✗   │  ✗   │  ✗   │
│ Send Announcements   │  ✓   │  ✓   │  ✓   │  ✗   │  ✗   │  ✗   │  ✗   │
│ Access Audit Logs    │  ✓   │  ◐   │  ✗   │  ✗   │  ✗   │  ✗   │  ✗   │
│ Financial Access     │  ✓   │  ◐   │  ✗   │  ✗   │  ✗   │  ✗   │  ✗   │
└──────────────────────┴──────┴──────┴──────┴──────┴──────┴──────┴──────┘

Note: ◐ = League Admin has scoped access (only their league)


┌─────────────────────────────────────────────────────────────────────────────┐
│                              SUMMARY                                         │
└─────────────────────────────────────────────────────────────────────────────┘

✅ ALL 7 ROLES HAVE DEDICATED DASHBOARDS
✅ ROLE-SPECIFIC FEATURES PROPERLY IMPLEMENTED
✅ PERMISSION ENFORCEMENT AT ALL LEVELS
✅ COMPREHENSIVE DOCUMENTATION PROVIDED
✅ SECURITY BEST PRACTICES FOLLOWED
✅ CONSISTENT USER EXPERIENCE ACROSS ROLES

Status: IMPLEMENTATION COMPLETE ✓
```
