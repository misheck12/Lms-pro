# Role-Based Component Rendering System

## Overview
A comprehensive role-based component rendering system with central registry, permission-based filtering, and conditional rendering capabilities. This system provides fine-grained control over component visibility and access based on user roles and permissions.

---

## Architecture

### Core Components

1. **Component Registry** (`componentRegistry.js`)
   - Central registry of all components
   - Component metadata and configuration
   - Type and category classification

2. **Component Filters** (`componentFilters.js`)
   - Permission-based filtering logic
   - Access checking utilities
   - Component grouping and sorting

3. **React Components**
   - `ConditionalComponent` - Conditional rendering wrapper
   - `ComponentRenderer` - Dynamic component loader
   - `withComponentAccess` - HOC for access control

4. **Custom Hook** (`useComponentAccess.js`)
   - React hook for component access
   - Memoized access checks
   - Convenient API for components

---

## Component Registry

### Component Structure

```javascript
{
  id: 'componentId',              // Unique identifier
  name: 'Component Name',         // Display name
  type: 'page|widget|action|...',// Component type
  category: 'dashboard|league|...', // Category
  minRole: ROLES.VIEWER,          // Minimum role (optional)
  permissions: ['perm1', 'perm2'], // Required permissions (optional)
  requireAll: false,              // All permissions required? (default: false)
  path: '/path',                  // Route path (for pages)
  icon: 'IconName',               // Icon name (optional)
  description: 'Description',     // Component description
  order: 1,                       // Display order (optional)
  enabled: true                   // Enabled status (default: true)
}
```

### Component Types

```javascript
COMPONENT_TYPES = {
  PAGE: 'page',           // Full pages
  WIDGET: 'widget',       // Dashboard widgets
  ACTION: 'action',       // User actions/buttons
  MENU_ITEM: 'menu_item', // Navigation menu items
  FEATURE: 'feature',     // System features
  SECTION: 'section'      // Page sections
}
```

### Component Categories

```javascript
COMPONENT_CATEGORIES = {
  DASHBOARD: 'dashboard',
  LEAGUE: 'league',
  TEAM: 'team',
  FIXTURE: 'fixture',
  REFEREE: 'referee',
  STATISTICS: 'statistics',
  ADMIN: 'admin',
  USER: 'user'
}
```

---

## Usage Examples

### 1. Using ConditionalComponent

```jsx
import ConditionalComponent from '../components/ConditionalComponent';
import { COMPONENT_REGISTRY } from '../utils/componentRegistry';

function MyPage() {
  return (
    <div>
      <h1>My Page</h1>
      
      {/* Render component only if user has access */}
      <ConditionalComponent 
        component={COMPONENT_REGISTRY.createLeagueAction}
        fallback={<p>You don't have permission</p>}
      >
        <CreateLeagueButton />
      </ConditionalComponent>
    </div>
  );
}
```

### 2. Using ComponentRenderer

```jsx
import ComponentRenderer from '../components/ComponentRenderer';

function Dashboard() {
  return (
    <div>
      <h1>Dashboard</h1>
      
      {/* Dynamically render widget with access control */}
      <ComponentRenderer
        componentId="statsCards"
        props={{ data: myData }}
        loader={<CircularProgress />}
        fallback={<p>Widget not available</p>}
      />
    </div>
  );
}
```

### 3. Using withComponentAccess HOC

```jsx
import withComponentAccess from '../components/withComponentAccess';
import { COMPONENT_REGISTRY } from '../utils/componentRegistry';

// Original component
function CreateLeaguePage() {
  return <div>Create League Form</div>;
}

// Wrap with access control
const ProtectedCreateLeaguePage = withComponentAccess(
  CreateLeaguePage,
  COMPONENT_REGISTRY.leagueCreate,
  {
    redirect: '/unauthorized',
    onAccessDenied: (component) => {
      console.log('Access denied to', component.id);
    }
  }
);

export default ProtectedCreateLeaguePage;
```

### 4. Using useComponentAccess Hook

```jsx
import useComponentAccess from '../hooks/useComponentAccess';

function MyComponent() {
  const {
    canAccess,
    menuItems,
    actions,
    widgets,
    getActionsByCategory
  } = useComponentAccess();

  // Check if user can access a component
  if (!canAccess('createLeagueAction')) {
    return <p>No access</p>;
  }

  // Get accessible menu items
  const accessibleMenuItems = menuItems;

  // Get actions for specific category
  const leagueActions = getActionsByCategory('league');

  return (
    <div>
      <nav>
        {accessibleMenuItems.map(item => (
          <MenuItem key={item.id} {...item} />
        ))}
      </nav>
      
      <div>
        {leagueActions.map(action => (
          <ActionButton key={action.id} {...action} />
        ))}
      </div>
    </div>
  );
}
```

### 5. Using Component Filters

```jsx
import { 
  filterComponentsByAccess,
  getAccessibleActions,
  hasComponentAccess 
} from '../utils/componentFilters';
import { COMPONENT_REGISTRY } from '../utils/componentRegistry';

function MyComponent({ userRole }) {
  // Filter all components by access
  const allComponents = Object.values(COMPONENT_REGISTRY);
  const accessibleComponents = filterComponentsByAccess(allComponents, userRole);

  // Get accessible actions
  const actions = Object.values(COMPONENT_REGISTRY)
    .filter(c => c.type === 'action');
  const accessibleActions = getAccessibleActions(actions, userRole);

  // Check specific component access
  const canCreateLeague = hasComponentAccess(
    COMPONENT_REGISTRY.createLeagueAction,
    userRole
  );

  return (
    <div>
      <p>Accessible components: {accessibleComponents.length}</p>
      <p>Can create league: {canCreateLeague ? 'Yes' : 'No'}</p>
    </div>
  );
}
```

---

## Advanced Usage

### Custom Component Configuration

```javascript
// Define custom component
const customComponent = {
  id: 'myCustomComponent',
  name: 'My Custom Component',
  type: COMPONENT_TYPES.WIDGET,
  category: COMPONENT_CATEGORIES.DASHBOARD,
  minRole: ROLES.TEAM_MANAGER,
  permissions: ['team:read', 'team:update'],
  requireAll: false, // User needs ANY of the permissions
  description: 'Custom team widget',
  enabled: true
};

// Use in ConditionalComponent
<ConditionalComponent component={customComponent}>
  <MyCustomWidget />
</ConditionalComponent>
```

### Multiple Permission Requirements

```javascript
// Component requiring ALL permissions
const strictComponent = {
  id: 'strictComponent',
  name: 'Strict Component',
  type: COMPONENT_TYPES.FEATURE,
  category: COMPONENT_CATEGORIES.ADMIN,
  minRole: ROLES.LEAGUE_MANAGER,
  permissions: ['user:create', 'role:assign', 'league:update'],
  requireAll: true, // User needs ALL permissions
  enabled: true
};

// Component requiring ANY permission
const flexibleComponent = {
  id: 'flexibleComponent',
  name: 'Flexible Component',
  type: COMPONENT_TYPES.ACTION,
  category: COMPONENT_CATEGORIES.TEAM,
  minRole: ROLES.TEAM_MANAGER,
  permissions: ['player:add', 'player:update', 'player:remove'],
  requireAll: false, // User needs ANY permission
  enabled: true
};
```

### Batch Access Checking

```jsx
import useComponentAccess from '../hooks/useComponentAccess';

function MyComponent() {
  const { batchCheckAccess } = useComponentAccess();

  // Check multiple components at once
  const accessMap = batchCheckAccess([
    'createLeagueAction',
    'generateFixturesAction',
    'assignRefereeAction'
  ]);

  return (
    <div>
      {accessMap.createLeagueAction && <CreateLeagueButton />}
      {accessMap.generateFixturesAction && <GenerateFixturesButton />}
      {accessMap.assignRefereeAction && <AssignRefereeButton />}
    </div>
  );
}
```

### Access Details and Debugging

```jsx
import useComponentAccess from '../hooks/useComponentAccess';

function DebugComponent() {
  const { getAccessDetails } = useComponentAccess();

  const details = getAccessDetails('createLeagueAction');

  return (
    <div>
      <h3>Access Details</h3>
      <p>Has Access: {details.hasAccess ? 'Yes' : 'No'}</p>
      <p>Enabled: {details.checks.enabled ? 'Yes' : 'No'}</p>
      <p>Role Check: {details.checks.roleCheck ? 'Pass' : 'Fail'}</p>
      <p>Permission Check: {details.checks.permissionCheck ? 'Pass' : 'Fail'}</p>
      {details.reasons.length > 0 && (
        <div>
          <h4>Denial Reasons:</h4>
          <ul>
            {details.reasons.map((reason, i) => (
              <li key={i}>{reason}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
```

### Dynamic Menu Generation

```jsx
import useComponentAccess from '../hooks/useComponentAccess';
import { useNavigate } from 'react-router-dom';

function DynamicMenu() {
  const { menuItems } = useComponentAccess();
  const navigate = useNavigate();

  return (
    <nav>
      {menuItems.map(item => (
        <button
          key={item.id}
          onClick={() => navigate(item.path)}
        >
          {item.icon && <Icon name={item.icon} />}
          {item.name}
        </button>
      ))}
    </nav>
  );
}
```

### Role-Based Dashboard Widgets

```jsx
import useComponentAccess from '../hooks/useComponentAccess';
import { COMPONENT_CATEGORIES } from '../utils/componentRegistry';

function Dashboard() {
  const { getWidgetsByCategory } = useComponentAccess();

  const dashboardWidgets = getWidgetsByCategory(COMPONENT_CATEGORIES.DASHBOARD);

  return (
    <div className="dashboard">
      <h1>Dashboard</h1>
      <div className="widgets-grid">
        {dashboardWidgets.map(widget => (
          <ComponentRenderer
            key={widget.id}
            componentId={widget.id}
          />
        ))}
      </div>
    </div>
  );
}
```

---

## API Reference

### Component Registry Functions

```javascript
// Get component by ID
getComponent(componentId)

// Get all components
getAllComponents()

// Get components by type
getComponentsByType(type)

// Get components by category
getComponentsByCategory(category)

// Get components by type and category
getComponentsByTypeAndCategory(type, category)

// Get menu items (sorted by order)
getMenuItems()

// Get pages
getPages()

// Get widgets
getWidgets()

// Get actions
getActions()

// Get features
getFeatures()

// Get sections
getSections()
```

### Component Filter Functions

```javascript
// Check component access
hasComponentAccess(component, userRole)

// Filter components by access
filterComponentsByAccess(components, userRole)

// Filter with multiple criteria
filterComponents(components, filters)

// Group by category
groupComponentsByCategory(components)

// Group by type
groupComponentsByType(components)

// Get accessible menu items
getAccessibleMenuItems(menuItems, userRole)

// Get accessible actions
getAccessibleActions(actions, userRole, category?)

// Get accessible widgets
getAccessibleWidgets(widgets, userRole, category?)

// Get accessible pages
getAccessiblePages(pages, userRole)

// Get accessible features
getAccessibleFeatures(features, userRole)

// Get accessible sections
getAccessibleSections(sections, userRole)

// Check component by ID
canAccessComponent(componentId, registry, userRole)

// Get access details
getComponentAccessDetails(component, userRole)

// Batch check access
batchCheckComponentAccess(componentIds, registry, userRole)

// Get denied components
getDeniedComponents(components, userRole)

// Create filter function
createComponentFilter(userRole)

// Create access checker
createAccessChecker(registry, userRole)
```

### useComponentAccess Hook API

```javascript
const {
  // Core functions
  canAccess,                  // Check if user can access component
  getAccessDetails,           // Get detailed access information
  getAccessibleComponents,    // Filter components by access
  batchCheckAccess,           // Check multiple components at once
  
  // Accessible components by type
  menuItems,                  // Accessible menu items
  actions,                    // Accessible actions
  widgets,                    // Accessible widgets
  pages,                      // Accessible pages
  features,                   // Accessible features
  sections,                   // Accessible sections
  
  // Category-specific getters
  getActionsByCategory,       // Get actions for category
  getWidgetsByCategory,       // Get widgets for category
  
  // Utility functions
  componentFilter,            // Filter function
  accessChecker,              // Access checker function
  hasFeature,                 // Check feature access
  canSeeSection,              // Check section access
  canPerformAction,           // Check action access
  
  // Registry access
  getComponent,               // Get component from registry
  getAllComponents,           // Get all components
  
  // User info
  userRole,                   // Current user role
  isAuthenticated             // Authentication status
} = useComponentAccess();
```

---

## Component Types in Detail

### 1. Pages

Full-page components with routes.

```javascript
{
  id: 'leagueList',
  name: 'League List',
  type: COMPONENT_TYPES.PAGE,
  category: COMPONENT_CATEGORIES.LEAGUE,
  minRole: ROLES.VIEWER,
  permissions: ['league:read'],
  path: '/leagues',
  icon: 'SportsSoccer',
  description: 'View all leagues',
  enabled: true
}
```

### 2. Widgets

Dashboard or page widgets.

```javascript
{
  id: 'statsCards',
  name: 'Statistics Cards',
  type: COMPONENT_TYPES.WIDGET,
  category: COMPONENT_CATEGORIES.DASHBOARD,
  minRole: ROLES.VIEWER,
  description: 'Dashboard statistics cards',
  enabled: true
}
```

### 3. Actions

User actions or buttons.

```javascript
{
  id: 'createLeagueAction',
  name: 'Create League',
  type: COMPONENT_TYPES.ACTION,
  category: COMPONENT_CATEGORIES.LEAGUE,
  minRole: ROLES.SUPERADMIN,
  permissions: ['league:create'],
  icon: 'Add',
  description: 'Create new league action',
  enabled: true
}
```

### 4. Menu Items

Navigation menu items.

```javascript
{
  id: 'dashboardMenu',
  name: 'Dashboard',
  type: COMPONENT_TYPES.MENU_ITEM,
  category: COMPONENT_CATEGORIES.DASHBOARD,
  minRole: ROLES.VIEWER,
  path: '/dashboard',
  icon: 'Dashboard',
  description: 'Dashboard menu item',
  order: 1,
  enabled: true
}
```

### 5. Features

System features.

```javascript
{
  id: 'fixtureGeneration',
  name: 'Fixture Generation',
  type: COMPONENT_TYPES.FEATURE,
  category: COMPONENT_CATEGORIES.FIXTURE,
  minRole: ROLES.LEAGUE_MANAGER,
  permissions: ['fixture:create'],
  description: 'Automatic fixture generation',
  enabled: true
}
```

### 6. Sections

Page sections.

```javascript
{
  id: 'teamRosterSection',
  name: 'Team Roster',
  type: COMPONENT_TYPES.SECTION,
  category: COMPONENT_CATEGORIES.TEAM,
  minRole: ROLES.TEAM_MANAGER,
  permissions: ['player:add', 'player:update'],
  requireAll: false,
  description: 'Team roster management section',
  enabled: true
}
```

---

## Best Practices

### 1. Component Registration

```javascript
// ✅ Good: Clear, descriptive configuration
{
  id: 'createLeagueAction',
  name: 'Create League',
  type: COMPONENT_TYPES.ACTION,
  category: COMPONENT_CATEGORIES.LEAGUE,
  minRole: ROLES.SUPERADMIN,
  permissions: ['league:create'],
  description: 'Create new league action',
  enabled: true
}

// ❌ Bad: Incomplete configuration
{
  id: 'action1',
  type: 'action'
}
```

### 2. Permission Checking

```javascript
// ✅ Good: Use hook for consistent checking
const { canAccess } = useComponentAccess();
if (canAccess('createLeagueAction')) {
  // Show button
}

// ❌ Bad: Manual permission checking
if (user.role >= ROLES.SUPERADMIN) {
  // Inconsistent with registry
}
```

### 3. Conditional Rendering

```javascript
// ✅ Good: Use ConditionalComponent
<ConditionalComponent component={config}>
  <MyComponent />
</ConditionalComponent>

// ❌ Bad: Manual conditional rendering
{user.role >= ROLES.MANAGER && <MyComponent />}
```

### 4. HOC Usage

```javascript
// ✅ Good: Wrap at export
const ProtectedPage = withComponentAccess(
  MyPage,
  COMPONENT_REGISTRY.myPage
);
export default ProtectedPage;

// ❌ Bad: Wrap in render
function Parent() {
  const Protected = withComponentAccess(MyPage, config);
  return <Protected />;
}
```

---

## Performance Considerations

### 1. Memoization

The `useComponentAccess` hook uses `useMemo` and `useCallback` to prevent unnecessary recalculations.

### 2. Lazy Loading

`ComponentRenderer` uses React.lazy for code splitting:

```jsx
<ComponentRenderer
  componentId="statsCards"
  loader={<CircularProgress />}
/>
```

### 3. Batch Checking

Use `batchCheckAccess` for multiple components:

```javascript
// ✅ Good: Single batch check
const accessMap = batchCheckAccess(['comp1', 'comp2', 'comp3']);

// ❌ Bad: Multiple individual checks
const access1 = canAccess('comp1');
const access2 = canAccess('comp2');
const access3 = canAccess('comp3');
```

---

## Testing

### Unit Tests

```javascript
import { hasComponentAccess } from '../utils/componentFilters';
import { ROLES } from '../utils/permissions';

describe('Component Access', () => {
  const component = {
    id: 'test',
    minRole: ROLES.LEAGUE_MANAGER,
    permissions: ['league:create'],
    enabled: true
  };

  test('grants access to authorized user', () => {
    expect(hasComponentAccess(component, ROLES.SUPERADMIN)).toBe(true);
  });

  test('denies access to unauthorized user', () => {
    expect(hasComponentAccess(component, ROLES.VIEWER)).toBe(false);
  });
});
```

---

## Troubleshooting

### Component Not Showing

1. Check if component is enabled
2. Verify user role meets minimum requirement
3. Check permission requirements
4. Use `getAccessDetails()` for debugging

### Access Denied Unexpectedly

1. Verify component configuration
2. Check user role value
3. Verify permission definitions
4. Check `requireAll` setting

### Performance Issues

1. Use memoization
2. Implement lazy loading
3. Use batch checking
4. Optimize component registry

---

## Migration Guide

### From Manual Permission Checks

```javascript
// Before
{user.role >= ROLES.MANAGER && hasPermission(user.role, 'league:create') && (
  <CreateLeagueButton />
)}

// After
<ConditionalComponent component={COMPONENT_REGISTRY.createLeagueAction}>
  <CreateLeagueButton />
</ConditionalComponent>
```

### From PermissionGate

```javascript
// Before
<PermissionGate minRole={ROLES.MANAGER} permission="league:create">
  <CreateLeagueButton />
</PermissionGate>

// After
<ConditionalComponent component={COMPONENT_REGISTRY.createLeagueAction}>
  <CreateLeagueButton />
</ConditionalComponent>
```

---

## Conclusion

The role-based component rendering system provides:

✅ **Centralized Configuration**: Single source of truth for component access
✅ **Fine-Grained Control**: Role and permission-based access
✅ **Flexible Filtering**: Multiple filtering and grouping options
✅ **React Integration**: Hooks, HOCs, and components
✅ **Performance Optimized**: Memoization and lazy loading
✅ **Type Safe**: Clear component structure
✅ **Debuggable**: Access details and logging
✅ **Scalable**: Easy to add new components

**Version**: 1.0.0
**Last Updated**: December 4, 2025
