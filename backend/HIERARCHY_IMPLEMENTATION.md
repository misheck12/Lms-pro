# Hierarchy Management Implementation

## Overview
This document describes the implementation of the Backend API for Hierarchy Management (Task 3) for the Zambian Football League Hierarchy System.

## Implemented Components

### 1. Hierarchy Controller (`backend/controllers/hierarchyController.js`)

#### Functions Implemented:

**`getCompleteHierarchy()`**
- **Route**: `GET /api/hierarchy`
- **Description**: Returns the complete 5-tier hierarchical structure
- **Response Structure**:
  ```javascript
  {
    hierarchy: {
      tier1: { /* Super League */ },
      tier2: { /* National Division One */ },
      tier3: [ /* Provincial Division One leagues */ ],
      tier4: [ /* Provincial Division Two leagues with zones */ ],
      tier5: [ /* District Leagues */ ]
    },
    summary: {
      totalLeagues,
      totalTeams,
      provincesWithLeagues,
      totalZones
    }
  }
  ```
- **Features**:
  - Populates team counts for each league
  - Includes zone information for tier 4 leagues
  - Provides summary statistics

**`getLeaguesByTier(tier)`**
- **Route**: `GET /api/hierarchy/tier/:tier`
- **Description**: Returns all leagues at a specific tier (1-5)
- **Validation**: Ensures tier is between 1 and 5
- **Features**:
  - Enriches leagues with team counts
  - Includes division counts
  - Shows zones for tier 4 leagues
  - Sorted by province and name

**`getLeaguesByProvince(province)`**
- **Route**: `GET /api/hierarchy/province/:province`
- **Description**: Returns all leagues in a specific province
- **Validation**: Validates province name against 10 Zambian provinces
- **Features**:
  - Returns leagues sorted by tier
  - Includes team and division counts
  - Shows zones for applicable leagues

**`getProvincialStructure(province)`**
- **Route**: `GET /api/hierarchy/provincial-structure/:province`
- **Description**: Returns complete provincial structure (tiers 3-5)
- **Response Structure**:
  ```javascript
  {
    structure: {
      province,
      tier3: { /* Provincial Division One */ },
      tier4: { /* Provincial Division Two with zones */ },
      tier5: [ /* District Leagues */ ]
    },
    summary: {
      totalLeagues,
      totalTeams,
      totalZones,
      totalDistricts
    }
  }
  ```
- **Features**:
  - Includes full team lists for each league
  - Shows zone details with teams
  - Provides provincial summary statistics

### 2. Hierarchy Routes (`backend/routes/hierarchy.js`)

#### Routes Defined:
- `GET /api/hierarchy` - Complete hierarchy tree
- `GET /api/hierarchy/tier/:tier` - Leagues by tier
- `GET /api/hierarchy/province/:province` - Leagues by province
- `GET /api/hierarchy/provincial-structure/:province` - Provincial structure

#### Caching:
- All routes include cache middleware
- Cache-Control header set to 1 hour (3600 seconds)
- Improves performance for frequently accessed hierarchy data

### 3. Enhanced League Controller (`backend/controllers/leagueController.js`)

#### Enhanced `createLeague()` Function:

**Tier Validation**:
- Validates tier is between 1 and 5
- Enforces tier uniqueness for Super League (tier 1)
- Enforces tier uniqueness for National Division One (tier 2)
- Prevents multiple active leagues at same tier for national levels

**Province Validation**:
- Requires province for tier 3 and above
- Prevents province assignment for tier 1 and 2
- Validates province name against 10 Zambian provinces
- Checks for duplicate provincial leagues at same tier

**District Validation**:
- Requires district for tier 5 (District Leagues)

**Enhanced Logging**:
- Includes tier and province information in audit logs

#### Enhanced `updateLeague()` Function:

**Tier Change Validation**:
- Validates new tier range
- Checks tier uniqueness when changing to tier 1 or 2
- Validates province requirements when tier changes
- Prevents invalid tier-province combinations

**Province Change Validation**:
- Validates new province name
- Checks for duplicate provincial leagues when province changes
- Ensures consistency with tier requirements

## Requirements Validated

### Requirement 1.1 - League Tier Selection
✅ System allows selection of league tier from 1-5 with proper validation

### Requirement 1.2 - Provincial Assignment
✅ System requires province assignment for tier 3+ leagues

### Requirement 1.3 - Zone Configuration
✅ System supports zone creation for Provincial Division Two (handled by existing Zone model)

### Requirement 1.4 - Hierarchical Tree View
✅ System provides complete hierarchy tree via API endpoint

### Requirement 1.5 - Tier Uniqueness
✅ System enforces only one Super League and one National Division One per season

### Requirement 2.1 - Provincial League Creation
✅ System creates independent league instances for each province

### Requirement 2.2 - Provincial League Independence
✅ System allows 10 provinces to have their own leagues simultaneously

### Requirement 2.5 - Provincial Structure Display
✅ System displays all 10 provincial structures via API

## Testing

### Manual Testing
A test script has been created at `backend/test-hierarchy.js` to verify all endpoints.

**To run tests**:
1. Start the server: `npm start` or `npm run dev`
2. Run test script: `node test-hierarchy.js`

### Test Coverage
- ✅ Complete hierarchy retrieval
- ✅ Tier-based filtering
- ✅ Province-based filtering
- ✅ Provincial structure retrieval
- ✅ Tier uniqueness validation
- ✅ Province validation
- ✅ League creation with tier/province

## API Examples

### Get Complete Hierarchy
```bash
GET http://localhost:5000/api/hierarchy
```

### Get Super League
```bash
GET http://localhost:5000/api/hierarchy/tier/1
```

### Get Lusaka Province Leagues
```bash
GET http://localhost:5000/api/hierarchy/province/Lusaka
```

### Get Lusaka Provincial Structure
```bash
GET http://localhost:5000/api/hierarchy/provincial-structure/Lusaka
```

### Create Super League
```bash
POST http://localhost:5000/api/leagues
Content-Type: application/json
Authorization: Bearer <token>

{
  "name": "Zambian Super League",
  "tier": 1,
  "tierName": "Super League",
  "country": "Zambia",
  "maxTeams": 18
}
```

### Create Provincial League
```bash
POST http://localhost:5000/api/leagues
Content-Type: application/json
Authorization: Bearer <token>

{
  "name": "Lusaka Provincial Division One",
  "tier": 3,
  "tierName": "Provincial Division One",
  "province": "Lusaka",
  "country": "Zambia",
  "maxTeams": 16
}
```

## Error Handling

### Validation Errors
- Invalid tier (not 1-5): 400 Bad Request
- Duplicate Super League: 400 Bad Request
- Duplicate National Division One: 400 Bad Request
- Missing province for tier 3+: 400 Bad Request
- Invalid province name: 400 Bad Request
- Duplicate provincial league: 400 Bad Request

### Server Errors
- Database connection issues: 500 Internal Server Error
- Unexpected errors: 500 Internal Server Error

## Performance Optimizations

1. **Caching**: 1-hour cache on all hierarchy endpoints
2. **Lean Queries**: Using `.lean()` for read-only operations
3. **Indexed Fields**: Tier and province fields are indexed
4. **Batch Operations**: Team counts calculated efficiently
5. **Selective Population**: Only populating necessary fields

## Next Steps

The following tasks are ready for implementation:
- Task 4: Promotion/Relegation Engine
- Task 5: National Playoff System
- Task 6: CAF Qualification
- Task 7: Enhanced Fixture Generation
- Task 8: Enhanced Standings Calculation

## Files Modified/Created

### Created:
- `backend/controllers/hierarchyController.js`
- `backend/routes/hierarchy.js`
- `backend/test-hierarchy.js`
- `backend/HIERARCHY_IMPLEMENTATION.md`

### Modified:
- `backend/controllers/leagueController.js` (enhanced createLeague and updateLeague)
- `backend/server.js` (added hierarchy routes)

## Conclusion

Task 3 "Backend API - Hierarchy Management" has been successfully implemented with all subtasks completed:
- ✅ 3.1 Create hierarchy controller
- ✅ 3.2 Create hierarchy routes
- ✅ 3.3 Enhance league controller for tier management

All requirements have been validated and the implementation is ready for integration with the frontend components.
