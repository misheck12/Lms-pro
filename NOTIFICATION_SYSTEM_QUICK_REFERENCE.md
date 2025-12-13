# Notification System - Quick Reference

## Notification Types by Role

### SUPERADMIN
- `system_alert` - System issues
- `security_event` - Security breaches
- `database_alert` - Database problems
- `backup_status` - Backup results
- `user_activity_alert` - Suspicious activity

### LEAGUE_ADMIN
- `league_issue` - League problems
- `financial_alert` - Financial issues
- `budget_warning` - Budget exceeded
- `payment_due` - Payment deadlines
- `contract_expiring` - Contract renewals
- `compliance_issue` - Compliance violations

### LEAGUE_MANAGER
- `schedule_change` - Match rescheduling
- `team_issue` - Team problems
- `referee_unavailable` - Referee cancellations
- `venue_conflict` - Venue conflicts
- `match_postponed` - Postponements
- `dispute_filed` - Disputes

### TEAM_MANAGER
- `player_update` - Player changes
- `match_reminder` - Match reminders
- `lineup_due` - Lineup deadlines
- `player_injury` - Injuries
- `team_announcement` - Announcements
- `training_scheduled` - Training

### REFEREE
- `new_assignment` - New matches
- `assignment_change` - Changes
- `match_cancelled` - Cancellations
- `payment_processed` - Payments
- `certification_expiring` - Renewals
- `performance_review` - Feedback

### DATA_CLERK
- `data_validation_error` - Errors
- `import_status` - Import results
- `data_conflict` - Conflicts
- `entry_required` - Missing data
- `quality_alert` - Quality issues

### VIEWER
- `favorite_team_update` - Team news
- `league_news` - League news
- `match_result` - Results
- `standings_update` - Standings
- `highlight_available` - Highlights

## Quick Service Calls

### System Alert
```javascript
await NotificationService.sendSystemAlert(
  'Server maintenance scheduled',
  'high'
);
```

### Financial Alert
```javascript
await NotificationService.sendFinancialAlert(
  leagueId,
  'Budget exceeded',
  5000
);
```

### Match Reminder
```javascript
await NotificationService.sendMatchReminder(
  teamId,
  fixtureId,
  '2025-12-10 15:00'
);
```

### New Assignment
```javascript
await NotificationService.sendNewAssignment(
  refereeId,
  fixtureId,
  'Team A vs Team B'
);
```

### Data Error
```javascript
await NotificationService.sendDataValidationError(
  userId,
  fixtureId,
  'Invalid score format'
);
```

## API Endpoints

```
GET    /api/notifications                 - Get notifications
GET    /api/notifications/unread-count    - Unread count
PUT    /api/notifications/:id/read        - Mark as read
PUT    /api/notifications/read-all        - Mark all read
DELETE /api/notifications/:id             - Delete one
DELETE /api/notifications/clear-read      - Clear read
GET    /api/notifications/preferences     - Get preferences
PUT    /api/notifications/preferences     - Update preferences
POST   /api/notifications/test            - Test (SUPERADMIN)
```

## Priority Levels

- **urgent** - Immediate action required
- **high** - Action needed soon
- **medium** - Informational with action
- **low** - Informational only

## Categories

- **system** - System notifications
- **security** - Security events
- **financial** - Financial matters
- **schedule** - Scheduling
- **team** - Team management
- **player** - Player management
- **referee** - Referee operations
- **data** - Data management
- **general** - General notifications

## Frontend Route

```
/notifications - Notification Center
```

## Common Tasks

### Send to All Superadmins
```javascript
await NotificationService.sendSystemAlert(message, priority);
```

### Send to League Admins
```javascript
await NotificationService.sendLeagueIssue(leagueId, message, priority);
```

### Send to Specific User
```javascript
await Notification.createNotification({
  recipient: userId,
  type: 'player_update',
  category: 'player',
  title: 'Title',
  message: 'Message',
  priority: 'medium'
});
```

### Send to Multiple Users
```javascript
await Notification.sendBulkNotifications(
  [userId1, userId2],
  notificationData
);
```

## File Locations

### Backend
- Model: `backend/models/Notification.js`
- Service: `backend/services/notificationService.js`
- Controller: `backend/controllers/notificationController.js`
- Routes: `backend/routes/notifications.js`

### Frontend
- Center: `frontend/src/pages/notifications/NotificationCenter.js`

### Documentation
- Full: `NOTIFICATION_SYSTEM.md`
- Quick: `NOTIFICATION_SYSTEM_QUICK_REFERENCE.md`
- Summary: `NOTIFICATION_SYSTEM_IMPLEMENTATION_SUMMARY.md`
