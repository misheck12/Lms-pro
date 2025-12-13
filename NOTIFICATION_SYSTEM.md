# Role-Specific Notification System

## Overview
Comprehensive notification system with role-specific notification types, categories, priorities, and delivery mechanisms. Each role receives notifications relevant to their responsibilities and permissions.

## Notification Categories

### 1. System (SUPERADMIN)
- System alerts
- Security events
- Database alerts
- Backup status
- User activity alerts
- System errors

### 2. Security (SUPERADMIN)
- Login attempts
- Permission changes
- Data breaches
- Suspicious activity
- Access violations

### 3. Financial (LEAGUE_ADMIN)
- Financial alerts
- Budget warnings
- Payment due
- Contract expiring
- Revenue reports
- Expense alerts

### 4. Schedule (LEAGUE_MANAGER, TEAM_MANAGER)
- Schedule changes
- Match reminders
- Venue conflicts
- Match postponed
- Fixture updates

### 5. Team (LEAGUE_MANAGER, TEAM_MANAGER)
- Team issues
- Roster changes
- Team announcements
- Training scheduled

### 6. Player (TEAM_MANAGER)
- Player updates
- Player injuries
- Player added/removed
- Performance alerts

### 7. Referee (LEAGUE_MANAGER, REFEREE)
- New assignments
- Assignment changes
- Match cancelled
- Payment processed
- Certification expiring
- Performance reviews

### 8. Data (DATA_CLERK)
- Data validation errors
- Import status
- Data conflicts
- Entry required
- Quality alerts

### 9. General (ALL ROLES)
- League news
- Match results
- Standings updates
- Announcements
- Favorite team updates

## Role-Specific Notifications

### SUPERADMIN (Role: 100)
**Notification Types:**
- `system_alert` - Critical system issues
- `security_event` - Security breaches or attempts
- `database_alert` - Database performance or errors
- `backup_status` - Backup success/failure
- `user_activity_alert` - Suspicious user activity
- `system_error` - Application errors

**Priority:** Mostly HIGH and URGENT
**Use Cases:**
- Server downtime
- Failed backups
- Security breaches
- Database issues
- Critical errors

### LEAGUE_ADMIN (Role: 60)
**Notification Types:**
- `league_issue` - Problems requiring admin attention
- `financial_alert` - Financial discrepancies
- `budget_warning` - Budget threshold exceeded
- `payment_due` - Upcoming payments
- `contract_expiring` - Contracts nearing expiration
- `compliance_issue` - Regulatory compliance problems

**Priority:** HIGH to MEDIUM
**Use Cases:**
- Budget overruns
- Payment deadlines
- Contract renewals
- Compliance violations
- Financial reports

### LEAGUE_MANAGER (Role: 40)
**Notification Types:**
- `schedule_change` - Match rescheduling
- `team_issue` - Team-related problems
- `referee_unavailable` - Referee cancellations
- `venue_conflict` - Venue booking conflicts
- `match_postponed` - Match postponements
- `dispute_filed` - Match disputes

**Priority:** HIGH to MEDIUM
**Use Cases:**
- Match rescheduling
- Referee assignments
- Venue management
- Team conflicts
- Dispute resolution

### TEAM_MANAGER (Role: 20)
**Notification Types:**
- `player_update` - Player status changes
- `match_reminder` - Upcoming match reminders
- `lineup_due` - Lineup submission deadlines
- `player_injury` - Injury reports
- `team_announcement` - Team communications
- `training_scheduled` - Training sessions

**Priority:** MEDIUM to LOW
**Use Cases:**
- Match preparation
- Lineup submissions
- Player management
- Training coordination
- Team communications

### REFEREE (Role: 30)
**Notification Types:**
- `new_assignment` - New match assignments
- `assignment_change` - Assignment modifications
- `match_cancelled` - Match cancellations
- `payment_processed` - Payment confirmations
- `certification_expiring` - Certification renewals
- `performance_review` - Performance feedback

**Priority:** HIGH to MEDIUM
**Use Cases:**
- Match assignments
- Schedule changes
- Payment tracking
- Certification management
- Performance feedback

### DATA_CLERK (Role: 20)
**Notification Types:**
- `data_validation_error` - Data entry errors
- `import_status` - Import success/failure
- `data_conflict` - Conflicting data
- `entry_required` - Missing data entry
- `quality_alert` - Data quality issues

**Priority:** HIGH to MEDIUM
**Use Cases:**
- Data validation
- Import monitoring
- Conflict resolution
- Entry reminders
- Quality control

### VIEWER (Role: 0)
**Notification Types:**
- `favorite_team_update` - Favorite team news
- `league_news` - League announcements
- `match_result` - Match results
- `standings_update` - Standings changes
- `highlight_available` - Video highlights

**Priority:** LOW
**Use Cases:**
- Team following
- Match updates
- League news
- Highlights
- Standings

## Notification Priority Levels

### Urgent (Red)
- Requires immediate action
- Critical system issues
- Security breaches
- Match cancellations (< 24h)
- Payment failures

### High (Orange)
- Requires action soon
- Schedule changes
- Financial alerts
- Data validation errors
- Assignment changes

### Medium (Blue)
- Informational with action needed
- Match reminders
- Player updates
- Team announcements
- General updates

### Low (Gray)
- Informational only
- League news
- Match results
- Standings updates
- Highlights

## Notification Service API

### NotificationService Methods

#### SUPERADMIN Methods
```javascript
NotificationService.sendSystemAlert(message, priority, details)
NotificationService.sendSecurityEvent(message, severity, details)
NotificationService.sendDatabaseAlert(message, details)
```

#### LEAGUE_ADMIN Methods
```javascript
NotificationService.sendLeagueIssue(leagueId, message, priority, details)
NotificationService.sendFinancialAlert(leagueId, message, amount, details)
NotificationService.sendBudgetWarning(leagueId, message, details)
NotificationService.sendPaymentDue(userId, message, amount, dueDate, details)
```

#### LEAGUE_MANAGER Methods
```javascript
NotificationService.sendScheduleChange(fixtureId, message, affectedUsers, details)
NotificationService.sendTeamIssue(teamId, message, priority, details)
NotificationService.sendRefereeUnavailable(fixtureId, refereeName, details)
NotificationService.sendVenueConflict(fixtureId, venueName, details)
```

#### TEAM_MANAGER Methods
```javascript
NotificationService.sendPlayerUpdate(teamId, message, playerId, details)
NotificationService.sendMatchReminder(teamId, fixtureId, matchDate, details)
NotificationService.sendLineupDue(teamId, fixtureId, deadline, details)
NotificationService.sendPlayerInjury(teamId, playerName, severity, details)
```

#### REFEREE Methods
```javascript
NotificationService.sendNewAssignment(refereeId, fixtureId, matchDetails, details)
NotificationService.sendAssignmentChange(refereeId, fixtureId, changeDetails, details)
NotificationService.sendPaymentProcessed(refereeId, amount, matchCount, details)
NotificationService.sendCertificationExpiring(refereeId, certName, expiryDate, details)
```

#### DATA_CLERK Methods
```javascript
NotificationService.sendDataValidationError(userId, fixtureId, errorDetails, details)
NotificationService.sendImportStatus(userId, status, recordCount, details)
NotificationService.sendDataConflict(userId, fixtureId, conflictDetails, details)
NotificationService.sendEntryRequired(userId, fixtureId, matchDetails, details)
```

#### VIEWER Methods
```javascript
NotificationService.sendFavoriteTeamUpdate(userId, teamId, message, details)
NotificationService.sendLeagueNews(leagueId, title, message, details)
NotificationService.sendMatchResult(fixtureId, result, details)
```

#### Common Methods
```javascript
NotificationService.sendFixtureScheduled(fixtureId, matchDetails, affectedUsers, details)
NotificationService.sendFixtureCancelled(fixtureId, reason, affectedUsers, details)
NotificationService.sendRoleAssigned(userId, roleName, assignedBy, details)
```

## Backend API Endpoints

### Get Notifications
```
GET /api/notifications?page=1&limit=20&category=&isRead=&priority=
Auth: Required
Returns: Paginated notifications
```

### Get Unread Count
```
GET /api/notifications/unread-count
Auth: Required
Returns: { total, byCategory }
```

### Mark as Read
```
PUT /api/notifications/:id/read
Auth: Required
```

### Mark All as Read
```
PUT /api/notifications/read-all
Body: { category? }
Auth: Required
```

### Delete Notification
```
DELETE /api/notifications/:id
Auth: Required
```

### Clear Read Notifications
```
DELETE /api/notifications/clear-read
Auth: Required
```

### Get Preferences
```
GET /api/notifications/preferences
Auth: Required
Returns: User notification preferences
```

### Update Preferences
```
PUT /api/notifications/preferences
Body: { email, push, categories, priorities }
Auth: Required
```

### Test Notification (SUPERADMIN)
```
POST /api/notifications/test
Body: { type, message, priority }
Auth: SUPERADMIN
```

## Frontend Components

### NotificationCenter
**File**: `frontend/src/pages/notifications/NotificationCenter.js`

**Features:**
- Category tabs with unread badges
- Priority filtering
- Mark as read/unread
- Delete notifications
- Clear read notifications
- Auto-refresh (30 seconds)
- Action buttons for notifications
- Responsive design

**Tabs:**
- All
- System
- Security
- Financial
- Schedule
- Team
- Player
- Referee
- Data
- General

### DashboardHeader Notification Dropdown
**Features:**
- Unread count badge
- Recent notifications preview
- Quick mark as read
- Link to notification center
- Real-time updates

## Notification Model Schema

```javascript
{
  recipient: ObjectId (User),
  sender: ObjectId (User),
  type: String (enum - 50+ types),
  category: String (enum - 9 categories),
  targetRoles: [Number],
  title: String,
  message: String,
  relatedEntity: {
    entityType: String,
    entityId: ObjectId
  },
  priority: String (urgent/high/medium/low),
  isRead: Boolean,
  readAt: Date,
  action: {
    label: String,
    url: String
  },
  expiresAt: Date,
  createdAt: Date
}
```

## Usage Examples

### Example 1: Send System Alert
```javascript
await NotificationService.sendSystemAlert(
  'Database backup failed',
  'urgent',
  {
    action: {
      label: 'View Logs',
      url: '/admin/logs'
    }
  }
);
```

### Example 2: Send Match Reminder
```javascript
await NotificationService.sendMatchReminder(
  teamId,
  fixtureId,
  '2025-12-10 15:00',
  {
    priority: 'high',
    action: {
      label: 'Submit Lineup',
      url: `/fixtures/${fixtureId}/lineup`
    }
  }
);
```

### Example 3: Send Financial Alert
```javascript
await NotificationService.sendFinancialAlert(
  leagueId,
  'Budget threshold exceeded',
  5000,
  {
    priority: 'high',
    relatedEntity: {
      entityType: 'league',
      entityId: leagueId
    }
  }
);
```

## Integration Points

### With Fixture System
- Match scheduling notifications
- Result notifications
- Cancellation notifications

### With Team System
- Player update notifications
- Roster change notifications
- Team issue notifications

### With User System
- Role assignment notifications
- Permission change notifications
- Account notifications

### With Audit System
- Security event notifications
- Activity alert notifications

## Best Practices

### For Developers
1. Always specify priority appropriately
2. Include action buttons when applicable
3. Set expiration dates for time-sensitive notifications
4. Use appropriate categories
5. Include related entity references
6. Log notification sending in audit trail

### For Users
1. Check notifications regularly
2. Mark as read after viewing
3. Clear old notifications
4. Set notification preferences
5. Enable important categories
6. Disable low-priority categories if needed

## Future Enhancements

### Planned Features
1. Email notifications
2. Push notifications (web/mobile)
3. SMS notifications for urgent items
4. Notification scheduling
5. Digest emails (daily/weekly)
6. Custom notification rules
7. Notification templates
8. Multi-language support
9. Rich media notifications
10. Notification analytics

### Advanced Features
1. AI-powered notification prioritization
2. Smart notification grouping
3. Predictive notifications
4. Notification snoozing
5. Notification forwarding
6. Team notification channels
7. Notification webhooks
8. Third-party integrations

## Testing

### Unit Tests
- Notification creation
- Role-based filtering
- Priority handling
- Category grouping

### Integration Tests
- Service method calls
- Database operations
- User targeting
- Bulk notifications

### E2E Tests
- Notification display
- Mark as read flow
- Delete flow
- Filter functionality

## Performance Considerations

### Optimization
- Index on recipient + isRead + createdAt
- Pagination for large lists
- Caching unread counts
- Batch notification creation
- Automatic expiration

### Scalability
- Queue system for bulk notifications
- Background job processing
- Database sharding by user
- CDN for notification assets
- WebSocket for real-time updates

## Security

### Access Control
- Users can only view their own notifications
- Role-based notification targeting
- Audit logging for sensitive notifications

### Data Privacy
- No sensitive data in notification messages
- Secure action URLs
- Encrypted notification content (future)

## Monitoring

### Metrics to Track
- Notification delivery rate
- Read rate by category
- Average time to read
- Notification volume by role
- Error rates
- User engagement

### Alerts
- High unread counts
- Delivery failures
- System notification spikes
- Security event notifications
