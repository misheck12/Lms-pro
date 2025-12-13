# Communication System - Quick Reference

## Quick Start

### Send a Message
```javascript
POST /api/communication/messages
{
  "recipients": ["userId1", "userId2"],
  "subject": "Subject",
  "body": "Message content",
  "priority": "normal"
}
```

### Create Announcement (League Manager+)
```javascript
POST /api/communication/announcements
{
  "title": "Title",
  "content": "Content",
  "category": "general",
  "priority": "normal"
}
```

### Report Issue
```javascript
POST /api/issues
{
  "title": "Issue title",
  "description": "Description",
  "category": "technical",
  "priority": "medium"
}
```

## Common Operations

### Messages
- **Inbox**: `GET /api/communication/messages/inbox`
- **Sent**: `GET /api/communication/messages/sent`
- **Unread Count**: `GET /api/communication/messages/unread-count`
- **Mark Read**: `PUT /api/communication/messages/:id/read`
- **Reply**: `POST /api/communication/messages/:id/reply`

### Announcements
- **List**: `GET /api/communication/announcements`
- **View**: `GET /api/communication/announcements/:id`
- **Comment**: `POST /api/communication/announcements/:id/comments`
- **React**: `POST /api/communication/announcements/:id/reactions`

### Issues
- **List**: `GET /api/issues?status=open&priority=high`
- **View**: `GET /api/issues/:id`
- **Update Status**: `PUT /api/issues/:id/status`
- **Add Comment**: `POST /api/issues/:id/comments`
- **Watch**: `PUT /api/issues/:id/watchers`
- **Stats**: `GET /api/issues/stats`

## Priority Levels

### Messages & Announcements
- **low**: General information
- **normal**: Standard communication
- **high**: Important updates
- **urgent**: Critical, immediate attention

### Issues
- **low**: Minor inconvenience
- **medium**: Standard issue
- **high**: Significant impact
- **critical**: System-breaking

## Status Values

### Messages
- draft, sent, archived, deleted

### Announcements
- draft, published, archived, expired

### Issues
- open, in_progress, pending, resolved, closed, rejected

## Categories

### Announcements
- general, schedule, rules, emergency, maintenance, event

### Issues
- technical, scheduling, referee, player, venue, equipment, rules, conduct, other

## Access Control

### Messages
- All users: Send/receive
- Superadmin: Access all

### Announcements
- League Manager+: Create/edit
- All users: View (based on role/context)

### Issues
- All users: Create, comment
- League Manager+: Assign
- Reporter/Admin: Delete

## Frontend Routes

```javascript
// Message Center
/communication/messages

// Announcement Board
/communication/announcements

// Issue Tracker
/communication/issues
```

## Component Usage

### MessageCenter
```jsx
import MessageCenter from './pages/communication/MessageCenter';
<MessageCenter />
```

### AnnouncementBoard
```jsx
import AnnouncementBoard from './pages/communication/AnnouncementBoard';
<AnnouncementBoard />
```

### IssueTracker
```jsx
import IssueTracker from './pages/communication/IssueTracker';
<IssueTracker />
```

## Filters

### Messages
- `unreadOnly=true`
- `type=direct|group`

### Announcements
- `category=general`
- `league=leagueId`

### Issues
- `status=open`
- `priority=high`
- `category=technical`
- `assignedTo=userId`
- `reporter=userId`
- `search=keyword`

## Common Patterns

### Send Message to Team
```javascript
POST /api/communication/messages
{
  "recipients": [teamManagerId],
  "subject": "Match Update",
  "body": "...",
  "team": teamId
}
```

### Broadcast Announcement
```javascript
POST /api/communication/announcements
{
  "title": "League Update",
  "content": "...",
  "targetRoles": [40, 60], // Team Managers, League Managers
  "league": leagueId,
  "isPinned": true
}
```

### Report Match Issue
```javascript
POST /api/issues
{
  "title": "Referee No-Show",
  "description": "...",
  "category": "referee",
  "priority": "high",
  "match": matchId,
  "league": leagueId
}
```

### Resolve Issue
```javascript
PUT /api/issues/:id/status
{
  "status": "resolved",
  "resolution": "Assigned backup referee"
}
```

## Role Values
- SUPERADMIN: 100
- LEAGUE_ADMIN: 80
- LEAGUE_MANAGER: 60
- TEAM_MANAGER: 40
- REFEREE: 30
- DATA_CLERK: 20
- VIEWER: 0

## Tips

1. **Messages**: Use context (league/team/match) for better organization
2. **Announcements**: Set expiration dates for time-sensitive content
3. **Issues**: Add watchers to keep stakeholders informed
4. **Priority**: Use appropriately to avoid alert fatigue
5. **Comments**: Keep communication threads in one place
6. **Tags**: Use consistent tags for better filtering
7. **Attachments**: Include evidence for issues
8. **Status**: Update regularly to keep everyone informed
