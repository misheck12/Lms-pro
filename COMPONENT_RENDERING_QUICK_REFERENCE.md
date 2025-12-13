# Component Rendering System - Quick Reference

## Quick Start

### 1. Check Component Access

```javascript
import useComponentAccess from '../hooks/useComponentAccess';

function MyComponent() {
  const { canAccess } = useComponentAccess();
  
  if (!canAccess('createLeagueAction')) {
    return <p>No access</p>;
  }
  
  return <CreateLeagueButton />;
}
```

### 2. Conditional Rendering

```jsx
import ConditionalComponent from '../components/ConditionalComponent';
import { COMPONENT_REGISTRY } from '../utils/componentRegistry';

<ConditionalComponent component={COMPONENT_REGISTRY.createLeagueAction}>
  <CreateLeagueButton />
</ConditionalComponent>
```

### 3. Protect Component with HOC

```javascript
import withComponentAccess from '../components/withComponentAccess';
import { COMPONENT_REGISTRY } from '../utils/componentRegistry';

const ProtectedPage = withComponentAccess(
  MyPage,
  COMPONENT_REGISTRY.leagueCreate
);

export default ProtectedPage;
```

### 4. Dynamic Component Loading

```jsx
import ComponentRenderer from '../components/ComponentRenderer';

<ComponentRenderer
  componentId="statsCards"
  props={{ data: myData }}
/>
```

---

## Component Types

| Type | Description | Example |
|------|-------------|---------|
| `page` | Full pages | League List, Dashboard |
| `widget` | Dashboard widgets | Stats Cards, Notifications |
| `action` | User actions | Create League, Generate Fixtures |
| `menu_item` | Navigation items | Dashboard Menu, Leagues Menu |
| `feature` | System features | Fixture Generation, Data Export |
| `section` | Page sections | Team Roster, Match Events |

---

## Component Categories

| Category | Description |
|----------|-------------|
| `dashboard` | Dashboard components |
| `league` | League management |
| `team` | Team management |
| `fixture` | Fixture management |
| `referee` | Referee management |
| `statistics` | Statistics and reports |
| `admin` | Administrative functions |
| `user` | User management |

---

## useComponentAccess Hook

```javascript
const {
  // Check access
  canAccess,              // canAccess('componentId')
  getAccessDetails,       // getAccessDetails('componentId')
  
  // Get accessible components
  menuItems,              // All accessible menu items
  actions,                // All accessible actions
  widgets,                // All accessible widgets
  pages,                  // All accessible pages
  features,               // All accessible features
  sections,               // All accessible sections
  
  // Category-specific
  getActionsByCategory,   // getActionsByCategory('league')
  getWidgetsByCategory,   // getWidgetsByCategory('dashboard')
  
  // Utilities
  hasFeature,             // hasFeature('fixtureGeneration')
  canSeeSection,          // canSeeSection('teamRosterSection')
  canPerformAction,       // canPerformAction('createLeagueAction')
  
  // User info
  userRole,               // Current user role value
  isAuthenticated         // Boolean
} = useComponentAccess();
```

---

## Component Configuration

```javascript
{
  id: 'componentId',              // Required: Unique ID
  name: 'Component Name',         // Required: Display name
  type: 'page|widget|action|...',// Required: Component type
  category: 'dashboard|league|...', // Required: Category
  minRole: ROLES.VIEWER,          // Optional: Minimum role
  permissions: ['perm1'],         // Optional: Required permissions
  requireAll: false,              // Optional: All perms required?
  path: '/path',                  // Optional: Route path
  icon: 'IconName',               // Optional: Icon name
  description: 'Description',     // Optional: Description
  order: 1,                       // Optional: Display order
  enabled: true                   // Optional: Enabled (default: true)
}
```

---

## Common Patterns

### Dynamic Menu

```jsx
const { menuItems } = useComponentAccess();

<nav>
  {menuItems.map(item => (
    <MenuItem key={item.id} to={item.path}>
      {item.name}
    </MenuItem>
  ))}
</nav>
```

### Role-Based Actions

```jsx
const { getActionsByCategory } = useComponentAccess();
const leagueActions = getActionsByCategory('league');

<div>
  {leagueActions.map(action => (
    <ActionButton key={action.id} {...action} />
  ))}
</div>
```

### Dashboard Widgets

```jsx
const { widgets } = useComponentAccess();

<Grid container>
  {widgets.map(widget => (
    <Grid item key={widget.id}>
      <ComponentRenderer componentId={widget.id} />
    </Grid>
  ))}
</Grid>
```

### Feature Flags

```jsx
const { hasFeature } = useComponentAccess();

{hasFeature('fixtureGeneration') && (
  <GenerateFixturesButton />
)}
```

### Section Visibility

```jsx
const { canSeeSection } = useComponentAccess();

{canSeeSection('teamRosterSection') && (
  <TeamRosterSection />
)}
```

---

## HOC Variants

### Basic HOC

```javascript
withComponentAccess(Component, componentConfig)
```

### With Options

```javascript
withComponentAccess(Component, componentConfig, {
  fallback: <CustomFallback />,
  redirect: '/unauthorized',
  onAccessDenied: (component) => console.log('Denied'),
  showAccessDenied: true
})
```

### Multiple Components

```javascript
withMultipleComponentAccess(Component, [comp1, comp2], {
  requireAll: true
})
```

### Feature-Based

```javascript
withFeatureAccess(Component, 'fixtureGeneration')
```

### Section-Based

```javascript
withSectionAccess(Component, 'teamRosterSection')
```

---

## Filter Functions

```javascript
import {
  hasComponentAccess,
  filterComponentsByAccess,
  getAccessibleActions,
  canAccessComponent
} from '../utils/componentFilters';

// Check single component
hasComponentAccess(component, userRole)

// Filter array
filterComponentsByAccess(components, userRole)

// Get accessible actions
getAccessibleActions(actions, userRole, category)

// Check by ID
canAccessComponent('componentId', registry, userRole)
```

---

## Registry Functions

```javascript
import {
  getComponent,
  getAllComponents,
  getComponentsByType,
  getComponentsByCategory,
  getMenuItems,
  getPages,
  getWidgets,
  getActions
} from '../utils/componentRegistry';

// Get by ID
const component = getComponent('componentId');

// Get by type
const pages = getPages();
const widgets = getWidgets();
const actions = getActions();

// Get by category
const leagueComponents = getComponentsByCategory('league');

// Get menu items (sorted)
const menuItems = getMenuItems();
```

---

## Access Details

```javascript
const { getAccessDetails } = useComponentAccess();

const details = getAccessDetails('componentId');
// Returns:
// {
//   hasAccess: boolean,
//   component: string,
//   checks: {
//     enabled: boolean,
//     roleCheck: boolean,
//     permissionCheck: boolean
//   },
//   reasons: string[]
// }
```

---

## Batch Checking

```javascript
const { batchCheckAccess } = useComponentAccess();

const accessMap = batchCheckAccess([
  'createLeagueAction',
  'generateFixturesAction',
  'assignRefereeAction'
]);

// Returns:
// {
//   createLeagueAction: true,
//   generateFixturesAction: false,
//   assignRefereeAction: true
// }
```

---

## Permission Requirements

### Single Permission

```javascript
{
  permissions: ['league:create']
}
```

### Multiple Permissions (ANY)

```javascript
{
  permissions: ['player:add', 'player:update'],
  requireAll: false  // User needs ANY permission
}
```

### Multiple Permissions (ALL)

```javascript
{
  permissions: ['user:create', 'role:assign'],
  requireAll: true  // User needs ALL permissions
}
```

---

## Error Handling

### ConditionalComponent

```jsx
<ConditionalComponent
  component={config}
  fallback={<p>Access Denied</p>}
  onAccessDenied={(component) => {
    console.log('Denied:', component.id);
  }}
>
  <MyComponent />
</ConditionalComponent>
```

### ComponentRenderer

```jsx
<ComponentRenderer
  componentId="statsCards"
  loader={<CircularProgress />}
  fallback={<p>Widget unavailable</p>}
  onAccessDenied={(component) => {
    console.log('No access to', component.id);
  }}
  onLoadError={(error) => {
    console.error('Load error:', error);
  }}
/>
```

### withComponentAccess

```javascript
withComponentAccess(Component, config, {
  fallback: <AccessDenied />,
  redirect: '/unauthorized',
  onAccessDenied: (component) => {
    logAccessDenied(component);
  },
  showAccessDenied: true
})
```

---

## Debugging

### Check Access Details

```jsx
const { getAccessDetails } = useComponentAccess();

console.log(getAccessDetails('componentId'));
```

### List All Accessible Components

```jsx
const { 
  menuItems, 
  actions, 
  widgets, 
  pages 
} = useComponentAccess();

console.log('Menu Items:', menuItems);
console.log('Actions:', actions);
console.log('Widgets:', widgets);
console.log('Pages:', pages);
```

### Get Denied Components

```javascript
import { getDeniedComponents } from '../utils/componentFilters';

const denied = getDeniedComponents(allComponents, userRole);
console.log('Denied:', denied);
```

---

## Best Practices

### ✅ Do

- Use `useComponentAccess` hook for consistency
- Register all components in central registry
- Use `ConditionalComponent` for conditional rendering
- Wrap pages with `withComponentAccess` HOC
- Use descriptive component IDs
- Set appropriate `minRole` and `permissions`
- Enable/disable components via `enabled` flag

### ❌ Don't

- Hardcode role checks in components
- Bypass component registry
- Create HOCs in render functions
- Forget to check `enabled` status
- Use inconsistent permission names
- Skip component registration

---

## Cheat Sheet

| Task | Code |
|------|------|
| Check access | `canAccess('componentId')` |
| Conditional render | `<ConditionalComponent component={config}>` |
| Protect page | `withComponentAccess(Page, config)` |
| Dynamic load | `<ComponentRenderer componentId="id" />` |
| Get menu items | `const { menuItems } = useComponentAccess()` |
| Get actions | `const { actions } = useComponentAccess()` |
| Get widgets | `const { widgets } = useComponentAccess()` |
| Check feature | `hasFeature('featureId')` |
| Check section | `canSeeSection('sectionId')` |
| Batch check | `batchCheckAccess(['id1', 'id2'])` |
| Access details | `getAccessDetails('componentId')` |
| Filter by category | `getActionsByCategory('league')` |

---

## File Locations

```
frontend/src/
├── utils/
│   ├── componentRegistry.js      # Central registry
│   └── componentFilters.js       # Filter utilities
├── components/
│   ├── ConditionalComponent.js   # Conditional wrapper
│   ├── ComponentRenderer.js      # Dynamic loader
│   └── withComponentAccess.js    # HOC
└── hooks/
    └── useComponentAccess.js     # React hook
```

---

## Quick Examples

### Example 1: Protected Button

```jsx
<ConditionalComponent component={COMPONENT_REGISTRY.createLeagueAction}>
  <Button>Create League</Button>
</ConditionalComponent>
```

### Example 2: Dynamic Menu

```jsx
const { menuItems } = useComponentAccess();
return menuItems.map(item => <MenuItem key={item.id} {...item} />);
```

### Example 3: Protected Page

```javascript
export default withComponentAccess(MyPage, COMPONENT_REGISTRY.myPage);
```

### Example 4: Feature Check

```jsx
const { hasFeature } = useComponentAccess();
return hasFeature('dataExport') && <ExportButton />;
```

### Example 5: Widget Grid

```jsx
const { widgets } = useComponentAccess();
return (
  <Grid>
    {widgets.map(w => <ComponentRenderer key={w.id} componentId={w.id} />)}
  </Grid>
);
```

---

**Version**: 1.0.0
**Last Updated**: December 4, 2025
