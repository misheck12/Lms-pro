# Design Document - Zambian Football League Hierarchy System

## Overview

This document provides the technical design for implementing a comprehensive 5-tier hierarchical league management system that accurately models the Zambian Football Association (FAZ) league structure. The system supports provincial divisions, geographic zones, automatic promotion/relegation, national playoffs, and CAF qualification tracking.

---

## Architecture

### High-Level Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                     Frontend (React)                         │
├─────────────────────────────────────────────────────────────┤
│  - League Hierarchy Tree View                               │
│  - Zone Management Interface                                │
│  - Promotion/Relegation Dashboard                           │
│  - National Playoff Manager                                 │
│  - Provincial League Manager                                │
└─────────────────────────────────────────────────────────────┘
                            ↓ REST API
┌─────────────────────────────────────────────────────────────┐
│                   Backend (Node.js/Express)                  │
├─────────────────────────────────────────────────────────────┤
│  - Hierarchy Management Service                             │
│  - Zone Management Service                                  │
│  - Promotion/Relegation Engine                              │
│  - National Playoff Service                                 │
│  - Fixture Generation Service (Enhanced)                    │
│  - Standings Calculation Service (Enhanced)                 │
└─────────────────────────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────────┐
│                    Database (MongoDB)                        │
├─────────────────────────────────────────────────────────────┤
│  - League (Enhanced with tier/province)                     │
│  - Season (Existing)                                        │
│  - Division (Enhanced with zones)                           │
│  - Zone (NEW)                                               │
│  - Team (Enhanced with tier tracking)                       │
│  - PromotionRelegation (NEW)                                │
│  - NationalPlayoff (NEW)                                    │
└─────────────────────────────────────────────────────────────┘
```

---

## Components and Interfaces

### 1. Enhanced League Model

```javascript
const LeagueSchema = new mongoose.Schema({
  // Existing fields
  name: String,
  description: String,
  sport: String,
  logo: String,
  country: String,
  region: String,
  settings: Object,
  contactEmail: String,
  contactPhone: String,
  website: String,
  isActive: Boolean,
  createdBy: ObjectId,
  
  // NEW FIELDS for Hierarchy
  tier: {
    type: Number,
    required: true,
    enum: [1, 2, 3, 4, 5], // 1=Super League, 2=National Div 1, 3=Provincial Div 1, 4=Provincial Div 2, 5=District
    index: true
  },
  tierName: {
    type: String,
    enum: ['Super League', 'National Division One', 'Provincial Division One', 'Provincial Division Two', 'District League'],
    required: true
  },
  province: {
    type: String,
    enum: ['Lusaka', 'Copperbelt', 'Southern', 'Central', 'Eastern', 'Western', 'Northern', 'Luapula', 'Muchinga', 'North-Western', null],
    required: function() { return this.tier >= 3; }, // Required for Tier 3+
    index: true
  },
  district: {
    type: String,
    required: function() { return this.tier === 5; } // Required for District Leagues
  },
  maxTeams: {
    type: Number,
    default: function() {
      if (this.tier === 1 || this.tier === 2) return 18;
      if (this.tier === 3) return 16;
      if (this.tier === 4) return 12;
      return 10;
    }
  },
  hasZones: {
    type: Boolean,
    default: function() { return this.tier === 4; } // Provincial Div 2 typically has zones
  },
  promotionSlots: {
    type: Number,
    default: function() {
      if (this.tier === 1) return 0; // No promotion from Super League
      if (this.tier === 2) return 4; // Top 4 to Super League
      if (this.tier === 3) return 1; // Champion to National Playoff
      return 2; // Zone winners
    }
  },
  relegationSlots: {
    type: Number,
    default: function() {
      if (this.tier === 1) return 4; // Bottom 4 relegated
      if (this.tier === 2) return 4; // Bottom 4 relegated
      if (this.tier === 3) return 3; // Bottom 3 relegated
      return 0;
    }
  },
  managedBy: {
    type: String,
    enum: ['FAZ', 'ZPL', 'Provincial FA', 'District FA'],
    default: function() {
      if (this.tier <= 2) return 'ZPL';
      if (this.tier === 3 || this.tier === 4) return 'Provincial FA';
      return 'District FA';
    }
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes
LeagueSchema.index({ tier: 1, province: 1, isActive: 1 });
LeagueSchema.index({ tier: 1, isActive: 1 });

// Validation
LeagueSchema.pre('save', function(next) {
  // Ensure only one Super League per season
  if (this.tier === 1) {
    League.countDocuments({ tier: 1, isActive: true, _id: { $ne: this._id } })
      .then(count => {
        if (count > 0) {
          next(new Error('Only one Super League can be active at a time'));
        } else {
          next();
        }
      });
  } else {
    next();
  }
});
```

### 2. NEW Zone Model

```javascript
const ZoneSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true // e.g., "Zone A", "Zone B", "Northern Zone"
  },
  code: {
    type: String,
    required: true,
    uppercase: true // e.g., "ZA", "ZB", "NORTH"
  },
  division: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Division',
    required: true,
    index: true
  },
  season: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Season',
    required: true,
    index: true
  },
  league: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'League',
    required: true,
    index: true
  },
  province: {
    type: String,
    required: true,
    index: true
  },
  region: {
    type: String, // Geographic description
    trim: true
  },
  teams: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Team'
  }],
  maxTeams: {
    type: Number,
    default: 12
  },
  isActive: {
    type: Boolean,
    default: true
  },
  zoneWinner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Team',
    default: null
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Compound indexes
ZoneSchema.index({ division: 1, season: 1, name: 1 }, { unique: true });
ZoneSchema.index({ league: 1, season: 1, isActive: 1 });

// Validation
ZoneSchema.pre('save', function(next) {
  if (this.teams.length > this.maxTeams) {
    next(new Error(`Zone cannot have more than ${this.maxTeams} teams`));
  } else {
    next();
  }
});

// Virtual for standings
ZoneSchema.virtual('standings', {
  ref: 'Standing',
  localField: '_id',
  foreignField: 'zone',
  justOne: false
});
```

### 3. NEW PromotionRelegation Model

```javascript
const PromotionRelegationSchema = new mongoose.Schema({
  season: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Season',
    required: true,
    index: true
  },
  team: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Team',
    required: true,
    index: true
  },
  movementType: {
    type: String,
    enum: ['promotion', 'relegation', 'playoff_promotion', 'playoff_relegation'],
    required: true
  },
  fromLeague: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'League',
    required: true
  },
  toLeague: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'League',
    required: true
  },
  fromTier: {
    type: Number,
    required: true
  },
  toTier: {
    type: Number,
    required: true
  },
  finalPosition: {
    type: Number, // Final standing position that triggered the movement
    required: true
  },
  isAutomatic: {
    type: Boolean,
    default: true // false if manual override
  },
  playoffResult: {
    type: String, // Details if movement was via playoff
    default: null
  },
  confirmedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  confirmedAt: {
    type: Date,
    default: Date.now
  },
  notes: {
    type: String,
    maxlength: 500
  }
}, {
  timestamps: true
});

// Indexes
PromotionRelegationSchema.index({ season: 1, team: 1 });
PromotionRelegationSchema.index({ season: 1, movementType: 1 });
PromotionRelegationSchema.index({ fromTier: 1, toTier: 1 });
```

### 4. NEW NationalPlayoff Model

```javascript
const NationalPlayoffSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true // e.g., "2024/2025 National League Qualifiers"
  },
  season: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Season',
    required: true,
    index: true
  },
  year: {
    type: Number,
    required: true,
    index: true
  },
  status: {
    type: String,
    enum: ['pending', 'in_progress', 'completed', 'cancelled'],
    default: 'pending'
  },
  format: {
    type: String,
    enum: ['knockout', 'group_stage', 'league', 'hybrid'],
    default: 'group_stage' // 10 teams typically do groups then knockout
  },
  participants: [{
    team: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Team',
      required: true
    },
    province: {
      type: String,
      required: true
    },
    provincialPosition: {
      type: Number,
      default: 1 // Typically champions
    },
    playoffPosition: {
      type: Number, // Final position in playoff
      default: null
    },
    qualified: {
      type: Boolean,
      default: false // Top 4 get true
    }
  }],
  promotedTeams: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Team'
  }],
  startDate: {
    type: Date,
    required: true
  },
  endDate: {
    type: Date,
    required: true
  },
  venue: {
    type: String // Central venue or multiple
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  }
}, {
  timestamps: true
});

// Indexes
NationalPlayoffSchema.index({ season: 1, year: 1 }, { unique: true });
NationalPlayoffSchema.index({ status: 1 });

// Validation
NationalPlayoffSchema.pre('save', function(next) {
  if (this.participants.length !== 10) {
    next(new Error('National Playoff must have exactly 10 participants (one from each province)'));
  } else {
    next();
  }
});
```

### 5. Enhanced Team Model

```javascript
// Add to existing Team model
{
  // NEW FIELDS
  currentTier: {
    type: Number,
    required: true,
    default: 5,
    index: true
  },
  homeProvince: {
    type: String,
    required: true,
    enum: ['Lusaka', 'Copperbelt', 'Southern', 'Central', 'Eastern', 'Western', 'Northern', 'Luapula', 'Muchinga', 'North-Western'],
    index: true
  },
  homeDistrict: {
    type: String,
    required: function() { return this.currentTier >= 4; }
  },
  tierHistory: [{
    season: { type: ObjectId, ref: 'Season' },
    tier: Number,
    league: { type: ObjectId, ref: 'League' },
    finalPosition: Number,
    movement: String // 'promoted', 'relegated', 'stayed'
  }],
  highestTierReached: {
    type: Number,
    default: 5
  },
  cafQualifications: [{
    season: { type: ObjectId, ref: 'Season' },
    competition: String, // 'Champions League', 'Confederation Cup'
    position: Number
  }]
}
```

### 6. Enhanced Division Model

```javascript
// Add to existing Division model
{
  // NEW FIELDS
  hasZones: {
    type: Boolean,
    default: false
  },
  zoneCount: {
    type: Number,
    default: 0
  },
  province: {
    type: String,
    index: true
  },
  tier: {
    type: Number,
    required: true,
    index: true
  }
}
```

---

## Data Models

### Entity Relationship Diagram

```
League (Enhanced)
├── tier: 1-5
├── province: String (for tier 3+)
├── hasZones: Boolean
└── seasons: [Season]

Season
├── league: League
└── divisions: [Division]

Division (Enhanced)
├── season: Season
├── league: League
├── hasZones: Boolean
├── tier: Number
└── zones: [Zone] (if hasZones)

Zone (NEW)
├── division: Division
├── season: Season
├── league: League
├── province: String
├── teams: [Team]
└── zoneWinner: Team

Team (Enhanced)
├── currentTier: 1-5
├── homeProvince: String
├── homeDistrict: String
├── tierHistory: [Object]
└── cafQualifications: [Object]

PromotionRelegation (NEW)
├── season: Season
├── team: Team
├── movementType: String
├── fromLeague: League
├── toLeague: League
├── fromTier: Number
└── toTier: Number

NationalPlayoff (NEW)
├── season: Season
├── participants: [{ team, province, qualified }]
├── promotedTeams: [Team]
└── status: String
```

---

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system-essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: Tier Uniqueness for National Leagues
*For any* active season, there should be exactly one Super League (tier 1) and exactly one National Division One (tier 2) league.

**Validates: Requirements 1.5**

### Property 2: Provincial League Independence
*For any* province and tier combination, there should be at most one active league per season.

**Validates: Requirements 2.2**

### Property 3: Zone Team Assignment Exclusivity
*For any* team in a zoned division, that team should belong to exactly one zone within that division for a given season.

**Validates: Requirements 3.2**

### Property 4: Team Capacity Enforcement
*For any* league or zone, the number of assigned teams should never exceed the configured maxTeams value.

**Validates: Requirements 4.1, 4.2, 4.3, 4.4, 4.5**

### Property 5: Promotion Count Consistency
*For any* completed season at tier N, the number of teams promoted to tier N-1 should equal the number of teams relegated from tier N-1 (maintaining league size).

**Validates: Requirements 5.4, 6.2**

### Property 6: National Playoff Participant Count
*For any* National Playoff, there should be exactly 10 participants, one champion from each of Zambia's 10 provinces.

**Validates: Requirements 5.1, 5.2**

### Property 7: National Playoff Promotion Limit
*For any* completed National Playoff, exactly 4 teams should be marked as promoted to National Division One.

**Validates: Requirements 5.3**

### Property 8: Automatic Promotion from National Division One
*For any* completed National Division One season, the top 4 teams should be automatically promoted to Super League.

**Validates: Requirements 6.1**

### Property 9: CAF Qualification Assignment
*For any* completed Super League season, exactly 2 teams should qualify for CAF Champions League and exactly 2 teams should qualify for CAF Confederation Cup.

**Validates: Requirements 8.1, 8.2, 8.3**

### Property 10: Team Tier Consistency
*For any* team, the currentTier value should match the tier of the league they are currently assigned to.

**Validates: Requirements 11.3**

### Property 11: Provincial Assignment Validation
*For any* team assigned to a provincial league (tier 3+), the team's homeProvince should match the league's province.

**Validates: Requirements 11.2**

### Property 12: Zone Fixture Isolation
*For any* fixture generated in a zoned division during regular season, both teams should belong to the same zone.

**Validates: Requirements 9.3**

### Property 13: Promotion/Relegation Audit Trail
*For any* team movement between tiers, there should exist a corresponding PromotionRelegation record with complete movement details.

**Validates: Requirements 5.5, 7.5**

### Property 14: Season Transition Completeness
*For any* season transition, all promoted teams should be assigned to their new league and all relegated teams should be assigned to their destination league before the new season starts.

**Validates: Requirements 14.2**

---

## Error Handling

### Validation Errors
- **Invalid Tier Assignment**: Throw error if tier is not 1-5
- **Province Mismatch**: Throw error if team province doesn't match league province
- **Capacity Exceeded**: Throw error if adding team exceeds maxTeams
- **Duplicate Super League**: Throw error if creating second active Super League
- **Invalid Playoff Size**: Throw error if National Playoff doesn't have exactly 10 teams

### Business Logic Errors
- **Promotion Without Relegation**: Warn if promoting teams without corresponding relegations
- **Missing Zone Winner**: Throw error if attempting promotion from zoned division without zone winner
- **Incomplete Season**: Throw error if attempting promotion/relegation before season completion
- **Invalid Movement**: Throw error if team movement violates tier adjacency (can't skip tiers)

### Data Integrity Errors
- **Orphaned Team**: Throw error if team is not assigned to any active league
- **Duplicate Team Assignment**: Throw error if team is in multiple leagues at same tier
- **Missing Province**: Throw error if tier 3+ league doesn't have province
- **Invalid Zone Reference**: Throw error if zone references non-existent division

---

## Testing Strategy

### Unit Tests
- League tier validation
- Zone capacity enforcement
- Promotion/relegation calculation
- CAF qualification determination
- Provincial assignment validation

### Property-Based Tests
- **Property 1 Test**: Generate random seasons, verify only one Super League exists
- **Property 5 Test**: Generate random promotion/relegation scenarios, verify counts match
- **Property 6 Test**: Generate random National Playoffs, verify exactly 10 participants
- **Property 10 Test**: Generate random team assignments, verify tier consistency
- **Property 12 Test**: Generate random zoned fixtures, verify teams in same zone

### Integration Tests
- Complete season cycle with promotion/relegation
- National Playoff creation and completion
- Multi-tier fixture generation
- Provincial league independence
- Zone-based standings calculation

### End-to-End Tests
- Create complete 5-tier hierarchy
- Simulate full season with results
- Execute promotion/relegation
- Conduct National Playoff
- Verify CAF qualifications

---

## Performance Considerations

### Database Optimization
- Index on `tier`, `province`, `isActive` for fast league queries
- Index on `division`, `season` for zone lookups
- Index on `season`, `team` for promotion/relegation history
- Compound index on `tier`, `province`, `season` for hierarchy queries

### Caching Strategy
- Cache hierarchy tree structure (TTL: 1 hour)
- Cache provincial league lists (TTL: 30 minutes)
- Cache promotion/relegation calculations (TTL: until season end)
- Invalidate cache on league/zone/team updates

### Query Optimization
- Use aggregation pipeline for standings across zones
- Batch fetch teams when loading hierarchy tree
- Lazy load zone details until expanded in UI
- Paginate team lists in large leagues

---

## Security Considerations

### Access Control
- Super Admin: Full access to all tiers
- League Admin: Access to specific tier(s)
- Provincial Admin: Access only to their province
- District Admin: Access only to their district
- Team Manager: Read-only access to their team's tier

### Data Validation
- Validate tier transitions (no tier skipping)
- Validate province assignments
- Validate promotion/relegation counts
- Validate National Playoff participants

### Audit Logging
- Log all promotion/relegation movements
- Log all league/zone creations
- Log all tier changes
- Log all National Playoff operations

---

## API Endpoints

### League Hierarchy
```
GET    /api/hierarchy                    - Get complete hierarchy tree
GET    /api/hierarchy/tier/:tier         - Get all leagues at specific tier
GET    /api/hierarchy/province/:province - Get all leagues in province
POST   /api/leagues                      - Create league (with tier/province)
PUT    /api/leagues/:id                  - Update league
DELETE /api/leagues/:id                  - Delete league
```

### Zone Management
```
GET    /api/zones                        - Get all zones
GET    /api/zones/division/:divisionId   - Get zones for division
POST   /api/zones                        - Create zone
PUT    /api/zones/:id                    - Update zone
DELETE /api/zones/:id                    - Delete zone
POST   /api/zones/:id/teams              - Assign team to zone
DELETE /api/zones/:id/teams/:teamId     - Remove team from zone
```

### Promotion/Relegation
```
GET    /api/promotion-relegation/season/:seasonId  - Get all movements for season
POST   /api/promotion-relegation/calculate         - Calculate movements for season
POST   /api/promotion-relegation/confirm           - Confirm and execute movements
GET    /api/promotion-relegation/team/:teamId      - Get team's movement history
```

### National Playoff
```
GET    /api/national-playoff/season/:seasonId      - Get playoff for season
POST   /api/national-playoff                       - Create National Playoff
PUT    /api/national-playoff/:id                   - Update playoff
POST   /api/national-playoff/:id/complete          - Complete playoff and promote teams
GET    /api/national-playoff/:id/participants      - Get playoff participants
```

### CAF Qualification
```
GET    /api/caf-qualification/season/:seasonId     - Get CAF qualifiers for season
POST   /api/caf-qualification/calculate            - Calculate CAF qualifiers
```

---

## UI Components

### 1. Hierarchy Tree View
- Collapsible tree showing all 5 tiers
- Province grouping for tier 3+
- Zone expansion for tier 4
- Team count badges
- Color coding by tier

### 2. League Creation Wizard
- Step 1: Select tier
- Step 2: Select province (if tier 3+)
- Step 3: Configure zones (if tier 4)
- Step 4: Set capacity and rules
- Step 5: Review and create

### 3. Zone Management Panel
- Zone list for division
- Drag-and-drop team assignment
- Zone capacity indicators
- Zone winner selection

### 4. Promotion/Relegation Dashboard
- Visual representation of movements
- Automatic calculation display
- Manual override capability
- Confirmation workflow

### 5. National Playoff Manager
- Participant selection (10 provinces)
- Fixture generation
- Results entry
- Top 4 promotion confirmation

---

**Version**: 1.0  
**Date**: December 9, 2025  
**Status**: Ready for Implementation
