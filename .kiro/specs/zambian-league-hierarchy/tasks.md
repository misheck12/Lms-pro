# Implementation Plan - Zambian Football League Hierarchy System

## Task List

- [ ] 1. Database Models and Schema Setup





  - Create new models and enhance existing ones for the hierarchical league structure
  - _Requirements: 1.1, 1.2, 1.3, 2.1, 3.1, 11.1_

- [x] 1.1 Create Zone model


  - Create `backend/models/Zone.js` with schema for geographic zones
  - Include fields: name, code, division, season, league, province, region, teams, maxTeams, zoneWinner
  - Add validation for team capacity
  - Add compound indexes for performance
  - _Requirements: 3.1, 3.2_

- [ ]* 1.2 Write property test for Zone model
  - **Property 3: Zone Team Assignment Exclusivity**
  - **Validates: Requirements 3.2**

- [x] 1.3 Create PromotionRelegation model


  - Create `backend/models/PromotionRelegation.js` for audit trail
  - Include fields: season, team, movementType, fromLeague, toLeague, fromTier, toTier, finalPosition
  - Add indexes for querying by season and team
  - _Requirements: 5.5, 7.5, 13.5_

- [ ]* 1.4 Write property test for PromotionRelegation audit trail
  - **Property 13: Promotion/Relegation Audit Trail**
  - **Validates: Requirements 5.5, 7.5**

- [x] 1.5 Create NationalPlayoff model


  - Create `backend/models/NationalPlayoff.js` for playoff management
  - Include fields: name, season, status, format, participants (10), promotedTeams (4)
  - Add validation for exactly 10 participants
  - _Requirements: 5.1, 5.2, 5.3_

- [ ]* 1.6 Write property test for NationalPlayoff participants
  - **Property 6: National Playoff Participant Count**
  - **Validates: Requirements 5.1, 5.2**

- [x] 1.7 Enhance League model with hierarchy fields


  - Add tier (1-5), tierName, province, district, hasZones fields
  - Add maxTeams, promotionSlots, relegationSlots, managedBy fields
  - Add validation for tier uniqueness (only one Super League)
  - Add indexes for tier, province, isActive
  - _Requirements: 1.1, 1.2, 1.5, 2.1_

- [ ]* 1.8 Write property test for tier uniqueness
  - **Property 1: Tier Uniqueness for National Leagues**
  - **Validates: Requirements 1.5**

- [x] 1.9 Enhance Team model with tier tracking


  - Add currentTier, homeProvince, homeDistrict fields
  - Add tierHistory array for historical tracking
  - Add highestTierReached and cafQualifications fields
  - _Requirements: 11.1, 11.3_

- [ ]* 1.10 Write property test for team tier consistency
  - **Property 10: Team Tier Consistency**
  - **Validates: Requirements 11.3**

- [x] 1.11 Enhance Division model with zone support


  - Add hasZones, zoneCount, province, tier fields
  - Update validation logic
  - _Requirements: 3.1, 3.3_


- [x] 2. Backend API - Zone Management



  - Implement CRUD operations for zones and team assignments
  - _Requirements: 3.1, 3.2, 3.3, 3.4, 3.5_

- [x] 2.1 Create zone controller




  - Create `backend/controllers/zoneController.js`
  - Implement getZones, getZone, createZone, updateZone, deleteZone
  - Implement assignTeamToZone, removeTeamFromZone
  - Add validation for team capacity and zone assignment
  - _Requirements: 3.1, 3.2_

- [x] 2.2 Create zone routes




  - Create `backend/routes/zones.js`
  - Define routes: GET /zones, POST /zones, PUT /zones/:id, DELETE /zones/:id
  - Define routes: POST /zones/:id/teams, DELETE /zones/:id/teams/:teamId
  - Add authentication and authorization middleware
  - _Requirements: 3.1, 3.2_

- [ ] 2.3 Implement zone standings calculation




  - Add method to calculate standings per zone
  - Identify zone winners
  - _Requirements: 3.4, 3.5_

- [ ]* 2.4 Write property test for zone fixture isolation
  - **Property 12: Zone Fixture Isolation**
  - **Validates: Requirements 9.3**

- [x] 3. Backend API - Hierarchy Management




  - Implement endpoints for managing the league hierarchy
  - _Requirements: 1.1, 1.2, 1.3, 1.4, 2.1, 2.2_

- [x] 3.1 Create hierarchy controller


  - Create `backend/controllers/hierarchyController.js`
  - Implement getCompleteHierarchy (tree structure)
  - Implement getLeaguesByTier, getLeaguesByProvince
  - Implement getProvincialStructure
  - _Requirements: 1.4, 2.5_

- [x] 3.2 Create hierarchy routes


  - Create `backend/routes/hierarchy.js`
  - Define routes: GET /hierarchy, GET /hierarchy/tier/:tier, GET /hierarchy/province/:province
  - Add caching for hierarchy tree (1 hour TTL)
  - _Requirements: 1.4, 2.5_

- [x] 3.3 Enhance league controller for tier management


  - Update createLeague to handle tier, province, zones
  - Add validation for tier uniqueness
  - Add validation for provincial assignment
  - _Requirements: 1.1, 1.2, 1.5, 2.1_

- [ ]* 3.4 Write property test for provincial league independence
  - **Property 2: Provincial League Independence**
  - **Validates: Requirements 2.2**

- [x] 4. Backend API - Promotion/Relegation Engine




  - Implement automatic promotion and relegation calculations
  - _Requirements: 5.1, 5.2, 5.3, 5.4, 6.1, 6.2, 7.1, 7.2, 7.3_

- [x] 4.1 Create promotion/relegation controller



  - Create `backend/controllers/promotionRelegationController.js`
  - Implement calculatePromotionRelegation (for all tiers)
  - Implement confirmMovements (execute the movements)
  - Implement getMovementHistory (for team or season)
  - _Requirements: 5.4, 6.1, 6.2, 7.1_

- [x] 4.2 Implement Super League promotion/relegation logic


  - Top 4 from National Division One promoted
  - Bottom 4 from Super League relegated
  - Automatic execution
  - _Requirements: 6.1, 6.2_

- [ ]* 4.3 Write property test for promotion count consistency
  - **Property 5: Promotion Count Consistency**
  - **Validates: Requirements 5.4, 6.2**

- [x] 4.4 Implement National Division One relegation logic


  - Bottom 4 relegated to Provincial Division One
  - Teams return to their home province
  - _Requirements: 5.4_

- [ ] 4.5 Implement Provincial Division One relegation logic









  - Bottom 2-4 teams relegated to Provincial Division Two
  - Zone winners from Division Two promoted
  - Inter-zone playoff if multiple zones
  - _Requirements: 7.1, 7.2, 7.3_

- [x] 4.6 Create promotion/relegation routes


  - Create `backend/routes/promotionRelegation.js`
  - Define routes: GET /promotion-relegation/season/:seasonId
  - Define routes: POST /promotion-relegation/calculate
  - Define routes: POST /promotion-relegation/confirm
  - _Requirements: 5.4, 6.1, 7.1_

- [ ] 5. Backend API - National Playoff System
  - Implement the 10-team playoff for Provincial Division One champions
  - _Requirements: 5.1, 5.2, 5.3, 5.4, 5.5_

- [ ] 5.1 Create national playoff controller
  - Create `backend/controllers/nationalPlayoffController.js`
  - Implement createPlayoff (gather 10 provincial champions)
  - Implement updatePlayoff (results entry)
  - Implement completePlayoff (promote top 4)
  - Implement getPlayoffParticipants
  - _Requirements: 5.1, 5.2, 5.3_

- [ ]* 5.2 Write property test for playoff promotion limit
  - **Property 7: National Playoff Promotion Limit**
  - **Validates: Requirements 5.3**

- [ ] 5.3 Implement playoff fixture generation
  - Support group stage format (10 teams → 2 groups of 5)
  - Support knockout format
  - Generate fixtures for playoff
  - _Requirements: 5.1, 9.4_

- [ ] 5.4 Create national playoff routes
  - Create `backend/routes/nationalPlayoff.js`
  - Define routes: GET /national-playoff/season/:seasonId
  - Define routes: POST /national-playoff, PUT /national-playoff/:id
  - Define routes: POST /national-playoff/:id/complete
  - _Requirements: 5.1, 5.2, 5.3_

- [ ] 6. Backend API - CAF Qualification
  - Implement CAF competition qualification tracking
  - _Requirements: 8.1, 8.2, 8.3, 8.4, 8.5_

- [ ] 6.1 Create CAF qualification controller
  - Create `backend/controllers/cafQualificationController.js`
  - Implement calculateCAFQualifiers (from Super League)
  - Champion → CAF Champions League
  - Runner-up → CAF Champions League (conditional)
  - 3rd & 4th → CAF Confederation Cup
  - _Requirements: 8.1, 8.2, 8.3_

- [ ]* 6.2 Write property test for CAF qualification assignment
  - **Property 9: CAF Qualification Assignment**
  - **Validates: Requirements 8.1, 8.2, 8.3**

- [ ] 6.3 Create CAF qualification routes
  - Create `backend/routes/cafQualification.js`
  - Define routes: GET /caf-qualification/season/:seasonId
  - Define routes: POST /caf-qualification/calculate
  - _Requirements: 8.1, 8.4_

- [ ] 7. Backend API - Enhanced Fixture Generation
  - Update fixture generation to support zones and hierarchical structure
  - _Requirements: 9.1, 9.2, 9.3, 9.4, 9.5_

- [ ] 7.1 Enhance fixture generation for zoned divisions
  - Update `backend/controllers/fixtureController.js`
  - Generate fixtures within zones only (regular season)
  - Support inter-zone playoffs
  - _Requirements: 9.3, 9.4_

- [ ] 7.2 Implement tier-specific fixture formats
  - Super League: 18 teams, double round-robin
  - National Division One: 18 teams, double round-robin
  - Provincial leagues: flexible based on team count
  - _Requirements: 9.1, 9.2_

- [ ] 8. Backend API - Enhanced Standings Calculation
  - Update standings to support zones and tier-specific rules
  - _Requirements: 10.1, 10.2, 10.3, 10.4, 10.5_

- [ ] 8.1 Enhance standings calculation for zones
  - Update `backend/controllers/standingsController.js`
  - Calculate separate standings per zone
  - Identify zone winners
  - _Requirements: 10.4, 10.5_

- [ ] 8.2 Implement tier-specific standings display
  - Super League: highlight CAF qualification positions
  - National Division One: highlight top 4 (promotion) and bottom 4 (relegation)
  - Provincial Division One: highlight champion (playoff eligible)
  - Provincial Division Two: highlight zone winners
  - _Requirements: 10.1, 10.2, 10.3, 10.4_

- [ ] 9. Backend API - Access Control and Permissions
  - Implement role-based access control for hierarchical management
  - _Requirements: 15.1, 15.2, 15.3, 15.4, 15.5_

- [ ] 9.1 Create tier-based permission middleware
  - Create `backend/middleware/tierAccess.js`
  - Implement checkTierAccess (Super Admin, League Admin, Provincial Admin, District Admin)
  - Implement checkProvinceAccess
  - _Requirements: 15.1, 15.2, 15.3, 15.4_

- [ ] 9.2 Apply access control to all hierarchy routes
  - Add middleware to league, zone, promotion, playoff routes
  - Enforce tier and province restrictions
  - _Requirements: 15.5_

- [ ] 10. Frontend - Hierarchy Tree View Component
  - Create visual hierarchical tree view of the league structure
  - _Requirements: 1.4, 2.5_

- [ ] 10.1 Create HierarchyTreeView component
  - Create `frontend/src/components/hierarchy/HierarchyTreeView.js`
  - Display 5-tier collapsible tree
  - Show provinces for tier 3+
  - Show zones for tier 4
  - Display team counts with badges
  - Color code by tier
  - _Requirements: 1.4_

- [ ] 10.2 Create HierarchyNode component
  - Create `frontend/src/components/hierarchy/HierarchyNode.js`
  - Collapsible/expandable node
  - Icon based on tier
  - Click to view details
  - _Requirements: 1.4_

- [ ] 10.3 Implement hierarchy API integration
  - Create `frontend/src/services/hierarchyApi.js`
  - Fetch complete hierarchy tree
  - Fetch by tier or province
  - Cache hierarchy data
  - _Requirements: 1.4, 2.5_

- [ ] 11. Frontend - League Creation Wizard
  - Create multi-step wizard for creating hierarchical leagues
  - _Requirements: 1.1, 1.2, 1.3, 2.1, 3.1_

- [ ] 11.1 Create LeagueCreationWizard component
  - Create `frontend/src/components/league/LeagueCreationWizard.js`
  - Step 1: Select tier (1-5)
  - Step 2: Select province (if tier 3+)
  - Step 3: Configure zones (if tier 4)
  - Step 4: Set capacity and rules
  - Step 5: Review and create
  - _Requirements: 1.1, 1.2, 1.3_

- [ ] 11.2 Create TierSelectionStep component
  - Display tier options with descriptions
  - Show tier requirements
  - Validate tier selection
  - _Requirements: 1.1_

- [ ] 11.3 Create ProvinceSelectionStep component
  - Display 10 provinces
  - Show existing leagues in province
  - Validate province selection
  - _Requirements: 1.2, 2.1_

- [ ] 11.4 Create ZoneConfigurationStep component
  - Add/remove zones
  - Name zones
  - Set zone capacity
  - _Requirements: 3.1_

- [ ] 12. Frontend - Zone Management Interface
  - Create interface for managing zones and team assignments
  - _Requirements: 3.1, 3.2, 3.3, 3.4, 3.5_

- [ ] 12.1 Create ZoneManagementPanel component
  - Create `frontend/src/components/zone/ZoneManagementPanel.js`
  - Display zones for a division
  - Show team assignments per zone
  - Zone capacity indicators
  - Zone winner selection
  - _Requirements: 3.1, 3.4, 3.5_

- [ ] 12.2 Create ZoneTeamAssignment component
  - Drag-and-drop team assignment
  - Move teams between zones
  - Validate capacity limits
  - _Requirements: 3.2_

- [ ] 12.3 Implement zone API integration
  - Create `frontend/src/services/zoneApi.js`
  - CRUD operations for zones
  - Team assignment operations
  - _Requirements: 3.1, 3.2_

- [ ] 13. Frontend - Promotion/Relegation Dashboard
  - Create dashboard for managing promotion and relegation
  - _Requirements: 5.4, 6.1, 6.2, 7.1, 7.2, 7.3_

- [ ] 13.1 Create PromotionRelegationDashboard component
  - Create `frontend/src/components/promotion/PromotionRelegationDashboard.js`
  - Visual representation of movements (arrows, colors)
  - Display automatic calculations
  - Show promoted teams (green)
  - Show relegated teams (red)
  - Confirmation workflow
  - _Requirements: 5.4, 6.1, 7.1_

- [ ] 13.2 Create MovementVisualization component
  - Visual arrows showing team movements
  - Tier-to-tier flow diagram
  - Team cards with movement details
  - _Requirements: 5.4, 6.2_

- [ ] 13.3 Create PromotionConfirmation component
  - Review all movements
  - Manual override capability (Super Admin only)
  - Confirm and execute button
  - _Requirements: 6.5_

- [ ] 13.4 Implement promotion/relegation API integration
  - Create `frontend/src/services/promotionRelegationApi.js`
  - Calculate movements
  - Confirm movements
  - Get movement history
  - _Requirements: 5.4, 6.1_

- [ ] 14. Frontend - National Playoff Manager
  - Create interface for managing the National Playoff
  - _Requirements: 5.1, 5.2, 5.3, 5.4_

- [ ] 14.1 Create NationalPlayoffManager component
  - Create `frontend/src/components/playoff/NationalPlayoffManager.js`
  - Display 10 provincial champions
  - Show playoff format (groups/knockout)
  - Results entry interface
  - Top 4 promotion confirmation
  - _Requirements: 5.1, 5.2, 5.3_

- [ ] 14.2 Create PlayoffParticipantList component
  - List 10 teams with provinces
  - Show provincial positions
  - Display playoff standings
  - Highlight top 4
  - _Requirements: 5.1, 5.2_

- [ ] 14.3 Create PlayoffFixtureManager component
  - Display playoff fixtures
  - Enter results
  - Update standings
  - _Requirements: 5.3, 9.4_

- [ ] 14.4 Implement national playoff API integration
  - Create `frontend/src/services/nationalPlayoffApi.js`
  - Create playoff
  - Update playoff
  - Complete playoff
  - _Requirements: 5.1, 5.3_

- [ ] 15. Frontend - Enhanced League Admin Dashboard
  - Update League Admin dashboard with hierarchy features
  - _Requirements: 1.4, 2.5, 13.1, 13.2_

- [ ] 15.1 Add hierarchy tree view to League Admin dashboard
  - Integrate HierarchyTreeView component
  - Add tier filter
  - Add province filter
  - _Requirements: 1.4, 2.5_

- [ ] 15.2 Add promotion/relegation section
  - Integrate PromotionRelegationDashboard
  - Show pending movements
  - Quick actions for confirmation
  - _Requirements: 13.1, 13.2_

- [ ] 15.3 Add National Playoff section
  - Integrate NationalPlayoffManager
  - Show active playoffs
  - Quick access to playoff management
  - _Requirements: 5.1_

- [ ] 16. Frontend - CAF Qualification Display
  - Create interface for displaying CAF qualifiers
  - _Requirements: 8.1, 8.2, 8.3, 8.4_

- [ ] 16.1 Create CAFQualificationPanel component
  - Create `frontend/src/components/caf/CAFQualificationPanel.js`
  - Display CAF Champions League qualifiers (2 teams)
  - Display CAF Confederation Cup qualifiers (2 teams)
  - Show qualification criteria
  - _Requirements: 8.1, 8.2, 8.3_

- [ ] 16.2 Implement CAF qualification API integration
  - Create `frontend/src/services/cafQualificationApi.js`
  - Fetch CAF qualifiers
  - Calculate qualifiers
  - _Requirements: 8.1, 8.4_

- [ ] 17. Frontend - Team Tier History Display
  - Create interface for displaying team tier history
  - _Requirements: 11.5, 13.1_

- [ ] 17.1 Create TeamTierHistory component
  - Create `frontend/src/components/team/TeamTierHistory.js`
  - Display tier movements over seasons
  - Show promotion/relegation history
  - Highlight highest tier reached
  - Show CAF qualifications
  - _Requirements: 11.5_

- [ ] 17.2 Add tier history to team profile page
  - Integrate TeamTierHistory component
  - Display as timeline or table
  - _Requirements: 11.5_

- [ ] 18. Reporting and Analytics
  - Create reports for hierarchy analysis
  - _Requirements: 13.1, 13.2, 13.3, 13.4, 13.5_

- [ ] 18.1 Create hierarchy report generator
  - Create `backend/controllers/hierarchyReportController.js`
  - Generate complete pyramid report
  - Generate promotion/relegation report
  - Generate provincial report
  - Generate CAF qualification report
  - _Requirements: 13.1, 13.2, 13.3, 13.4_

- [ ] 18.2 Implement report export functionality
  - Export reports as PDF
  - Export reports as CSV
  - _Requirements: 13.5_

- [ ] 18.3 Create report UI components
  - Create `frontend/src/components/reports/HierarchyReports.js`
  - Report selection interface
  - Report preview
  - Export buttons
  - _Requirements: 13.1, 13.5_

- [ ] 19. Season Transition Management
  - Implement season transition workflow
  - _Requirements: 14.1, 14.2, 14.3, 14.4, 14.5_

- [ ] 19.1 Create season transition controller
  - Create `backend/controllers/seasonTransitionController.js`
  - Implement calculateSeasonTransition
  - Implement executeSeasonTransition
  - Implement reviewSeasonTransition
  - _Requirements: 14.1, 14.2, 14.4_

- [ ] 19.2 Create SeasonTransitionWizard component
  - Create `frontend/src/components/season/SeasonTransitionWizard.js`
  - Step 1: Calculate all movements
  - Step 2: Review movements
  - Step 3: Confirm and execute
  - Step 4: Verify new season assignments
  - _Requirements: 14.1, 14.2, 14.4, 14.5_

- [ ]* 19.3 Write property test for season transition completeness
  - **Property 14: Season Transition Completeness**
  - **Validates: Requirements 14.2**

- [ ] 20. Documentation and User Guide
  - Create documentation for the hierarchical league system
  - _Requirements: All_

- [ ] 20.1 Create admin user guide
  - Document league creation process
  - Document zone management
  - Document promotion/relegation workflow
  - Document National Playoff process
  - _Requirements: All_

- [ ] 20.2 Create API documentation
  - Document all new endpoints
  - Provide request/response examples
  - Document authentication requirements
  - _Requirements: All_

- [ ] 21. Final Testing and Validation
  - Ensure all tests pass and system works end-to-end
  - _Requirements: All_

- [ ] 21.1 Run all property-based tests
  - Execute all 13 correctness properties
  - Verify 100+ iterations per property
  - Fix any failing tests
  - _Requirements: All_

- [ ] 21.2 Perform end-to-end testing
  - Create complete 5-tier hierarchy
  - Simulate full season with results
  - Execute promotion/relegation
  - Conduct National Playoff
  - Verify CAF qualifications
  - Test season transition
  - _Requirements: All_

- [ ] 21.3 Performance testing
  - Test hierarchy tree load time (< 2 seconds)
  - Test standings calculation (< 1 second)
  - Test fixture generation (< 5 seconds)
  - Verify caching effectiveness
  - _Requirements: Performance requirements_

- [ ] 22. Checkpoint - Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

---

## Implementation Notes

### Phase 1: Foundation (Tasks 1-3)
- Database models and schema
- Basic hierarchy management
- Zone management

### Phase 2: Core Logic (Tasks 4-9)
- Promotion/relegation engine
- National Playoff system
- CAF qualification
- Enhanced fixtures and standings
- Access control

### Phase 3: Frontend (Tasks 10-17)
- Hierarchy tree view
- League creation wizard
- Zone management interface
- Promotion/relegation dashboard
- National Playoff manager
- CAF qualification display
- Team tier history

### Phase 4: Finalization (Tasks 18-22)
- Reporting and analytics
- Season transition
- Documentation
- Testing and validation

---

**Total Tasks**: 22 main tasks, 80+ sub-tasks  
**Estimated Duration**: 6-8 weeks  
**Complexity**: High  
**Priority**: High

---

**Version**: 1.0  
**Date**: December 9, 2025  
**Status**: Ready for Execution
