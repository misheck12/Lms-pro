# Communication System Documentation

## Overview

The Communication System provides comprehensive role-based communication features including internal messaging, announcement boards, and issue tracking. It enables seamless communication between teams, leagues, referees, and administrators.

## Features

### 1. Internal Messaging System
- Direct messaging between users
- Group messaging by role
- Message threading and replies
- Priority levels (low, normal, high, urgent)
- Read/unread tracking
- Attachment support
- League and team context

### 2. Announcement Board
- Role-based announcements
- Category-based organization
- Priority levels
- Pinned announcements
- Public/private visibility
- Scheduled publishing
- Expiration dates
- Comments and reactions
- View tracking

### 3. Issue Tracking System
- Issue reporting and management
- Status tracking (open, in progress, pending, resolved, closed, rejected)
- Priority and severity levels
- Category-based classification
- Assignment workflow
- Comment threads
- Activity timeline
- Watcher system
- Attachment support
- Statistics and analytics

## Database Models

### Message Model
```javascript
{
  type: 'direct' | 'group' | 'announcement' | 'system',
  sender: ObjectId (User),
  recipients: [{
    user: ObjectId (User),
    read: Boolean,
    readAt: Date
  }],
  recipientRoles: [Number], // ROLES enum values
  league: ObjectId (League),
  team: ObjectId (Team),
  match: ObjectId (Match),
  subject: String,
  body: String,
  priority: 'low' | 'normal' | 'high' | 'urgent',
  attachments: [{
    filename: String,
    url: String,
    mimeType: String,
    size: Number
  }],
  parentMessage: ObjectId (Message),
  replies: [ObjectId (Message)],
  status: 'draft' | 'sent' | 'archived' | 'deleted'
}
```

### Announcement Model
```javascript
{
  title: String,
  content: String,
  author: ObjectId (User),
  targetRoles: [Number],
  league: ObjectId (League),
  team: ObjectId (Team),
  isPublic: Boolean,
  priority: 'low' | 'normal' | 'high' | 'urgent',
  category: 'general' | 'schedule' | 'rules' | 'emergency' | 'maintenance' | 'event',
  publishAt: Date,
  expiresAt: Date,
  status: 'draft' | 'published' | 'archived' | 'expired',
  isPinned: Boolean,
  attachments: [...],
  views: [{
    user: ObjectId (User),
    viewedAt: Date
  }],
  comments: [{
    user: ObjectId (User),
    text: String,
    createdAt: Date
  }],
  reactions: [{
    user: ObjectId (User),
    type: 'like' | 'important' | 'acknowledge'
  }]
}
```

### Issue Model
```javascript
{
  issueNumber: String, // Auto-generated (ISS-000001)
  title: String,
  description: String,
  reporter: ObjectId (User),
  assignedTo: ObjectId (User),
  league: ObjectId (League),
  team: ObjectId (Team),
  match: ObjectId (Match),
  category: 'technical' | 'scheduling' | 'referee' | 'player' | 'venue' | 'equipment' | 'rules' | 'conduct' | 'other',
  priority: 'low' | 'medium' | 'high' | 'critical',
  severity: 'minor' | 'moderate' | 'major' | 'blocker',
  status: 'open' | 'in_progress' | 'pending' | 'resolved' | 'closed' | 'rejected',
  resolution: String,
  resolvedAt: Date,
  resolvedBy: ObjectId (User),
  dueDate: Date,
  attachments: [...],
  comments: [{
    user: ObjectId (User),
    text: String,
    isInternal: Boolean,
    createdAt: Date
  }],
  activities: [{
    user: ObjectId (User),
    action: String,
    details: String,
    timestamp: Date
  }],
  watchers: [ObjectId (User)],
  tags: [String]
}
```

## API Endpoints

### Messages

#### Send Message
```
POST /api/communication/messages
Body: {
  type: 'direct',
  recipients: [userId1, userId2],
  subject: 'Message subject',
  body: 'Message content',
  priority: 'normal',
  league: leagueId (optional),
  team: teamId (optional)
}
```

#### Get Inbox
```
GET /api/communication/messages/inbox?page=1&limit=20&unreadOnly=false
```

#### Get Sent Messages
```
GET /api/communication/messages/sent?page=1&limit=20
```

#### Get Single Message
```
GET /api/communication/messages/:id
```

#### Reply to Message
```
POST /api/communication/messages/:id/reply
Body: {
  body: 'Reply content'
}
```

#### Mark as Read
```
PUT /api/communication/messages/:id/read
```

#### Delete Message
```
DELETE /api/communication/messages/:id
```

#### Get Unread Count
```
GET /api/communication/messages/unread-count
```

### Announcements

#### Create Announcement
```
POST /api/communication/announcements
Body: {
  title: 'Announcement title',
  content: 'Announcement content',
  category: 'general',
  priority: 'normal',
  isPinned: false,
  isPublic: false,
  expiresAt: '2024-12-31T23:59:59Z' (optional)
}
Access: League Manager+
```

#### Get Announcements
```
GET /api/communication/announcements?page=1&limit=20&category=general&league=leagueId
```

#### Get Single Announcement
```
GET /api/communication/announcements/:id
```

#### Update Announcement
```
PUT /api/communication/announcements/:id
Body: {
  title: 'Updated title',
  content: 'Updated content',
  isPinned: true
}
Access: Author or Admin
```

#### Delete Announcement
```
DELETE /api/communication/announcements/:id
Access: Author or Admin
```

#### Add Comment
```
POST /api/communication/announcements/:id/comments
Body: {
  text: 'Comment text'
}
```

#### Add Reaction
```
POST /api/communication/announcements/:id/reactions
Body: {
  type: 'like' | 'important' | 'acknowledge'
}
```

### Issues

#### Create Issue
```
POST /api/issues
Body: {
  title: 'Issue title',
  description: 'Issue description',
  category: 'technical',
  priority: 'medium',
  severity: 'moderate',
  league: leagueId (optional),
  team: teamId (optional),
  tags: ['urgent', 'needs-review']
}
```

#### Get Issues
```
GET /api/issues?page=1&limit=20&status=open&priority=high&category=technical
```

#### Get Single Issue
```
GET /api/issues/:id
```

#### Update Issue
```
PUT /api/issues/:id
Body: {
  title: 'Updated title',
  priority: 'high'
}
```

#### Assign Issue
```
PUT /api/issues/:id/assign
Body: {
  assignedTo: userId
}
Access: League Manager+
```

#### Update Status
```
PUT /api/issues/:id/status
Body: {
  status: 'resolved',
  resolution: 'Fixed by updating configuration'
}
```

#### Add Comment
```
POST /api/issues/:id/comments
Body: {
  text: 'Comment text',
  isInternal: false
}
```

#### Add Attachment
```
POST /api/issues/:id/attachments
Body: {
  filename: 'screenshot.png',
  url: 'https://...',
  mimeType: 'image/png',
  size: 12345
}
```

#### Toggle Watcher
```
PUT /api/issues/:id/watchers
Body: {
  userId: userId (optional, defaults to current user)
}
```

#### Get Statistics
```
GET /api/issues/stats?league=leagueId&team=teamId
```

#### Delete Issue
```
DELETE /api/issues/:id
Access: Reporter or Admin
```

## Frontend Components

### MessageCenter
Location: `frontend/src/pages/communication/MessageCenter.js`

Features:
- Inbox and sent message tabs
- Unread count badge
- Message composition
- Reply functionality
- Priority indicators
- Attachment display

### AnnouncementBoard
Location: `frontend/src/pages/communication/AnnouncementBoard.js`

Features:
- Category filtering
- Pinned announcements
- Priority indicators
- View tracking
- Comments and reactions
- Create/edit announcements (League Manager+)

### IssueTracker
Location: `frontend/src/pages/communication/IssueTracker.js`

Features:
- Issue list with filters
- Status, priority, category filters
- Issue detail view
- Comment threads
- Activity timeline
- Status updates
- Watcher system
- Statistics dashboard

## Role-Based Access

### Messages
- All authenticated users can send and receive messages
- Users can only access messages they sent or received
- Superadmins can access all messages

### Announcements
- League Managers+ can create announcements
- Users see announcements based on:
  - Target roles
  - League membership
  - Team membership
  - Public visibility
- Authors and admins can edit/delete

### Issues
- All users can create issues
- Users can access issues they:
  - Reported
  - Are assigned to
  - Are watching
  - Have league/team context access
- League Managers+ can assign issues
- Reporters and admins can delete issues

## Communication Workflows

### Team ↔ League Communication
1. Team managers send messages to league managers
2. League managers broadcast announcements to teams
3. Teams report issues related to league operations

### Team ↔ Referee Communication
1. Teams message referees about match details
2. Referees report issues to teams
3. League managers coordinate referee assignments

### League ↔ Referee Communication
1. League managers assign referees to matches
2. Referees report match issues
3. League broadcasts referee-specific announcements

## Best Practices

### Messaging
- Use appropriate priority levels
- Include context (league, team, match) when relevant
- Keep messages concise and clear
- Use replies to maintain conversation threads

### Announcements
- Use clear, descriptive titles
- Set appropriate priority levels
- Pin important announcements
- Set expiration dates for time-sensitive content
- Target specific roles when appropriate

### Issue Tracking
- Provide detailed descriptions
- Set accurate priority and severity
- Add relevant tags
- Update status regularly
- Add comments for progress updates
- Watch issues you're interested in

## Integration Points

### Notification System
- New messages trigger notifications
- Announcement publications send notifications
- Issue assignments notify assignees
- Status changes notify watchers

### Dashboard Integration
- Unread message counts in header
- Recent announcements widget
- Open issues widget
- Quick access links

### Audit Logging
- All communication actions are logged
- Issue activity timeline
- Message read tracking
- Announcement view tracking

## Future Enhancements

1. Real-time messaging with WebSockets
2. File upload for attachments
3. Email notifications
4. SMS notifications for urgent items
5. Advanced search and filtering
6. Message templates
7. Bulk operations
8. Export functionality
9. Mobile app integration
10. Rich text editor for content

## Testing

### Message Testing
```javascript
// Send a message
POST /api/communication/messages
{
  "type": "direct",
  "recipients": ["userId"],
  "subject": "Test Message",
  "body": "This is a test",
  "priority": "normal"
}

// Check inbox
GET /api/communication/messages/inbox
```

### Announcement Testing
```javascript
// Create announcement
POST /api/communication/announcements
{
  "title": "Test Announcement",
  "content": "This is a test announcement",
  "category": "general",
  "priority": "normal"
}

// View announcements
GET /api/communication/announcements
```

### Issue Testing
```javascript
// Create issue
POST /api/issues
{
  "title": "Test Issue",
  "description": "This is a test issue",
  "category": "technical",
  "priority": "medium"
}

// Update status
PUT /api/issues/:id/status
{
  "status": "resolved",
  "resolution": "Test resolution"
}
```

## Troubleshooting

### Messages not appearing
- Check user authentication
- Verify recipient IDs
- Check role-based filtering
- Verify league/team context

### Announcements not visible
- Check target roles
- Verify league membership
- Check publish date
- Verify expiration date

### Issues not accessible
- Check user permissions
- Verify league/team context
- Check watcher status
- Verify issue ownership

## Support

For issues or questions about the communication system:
1. Check this documentation
2. Review API endpoint responses
3. Check browser console for errors
4. Contact system administrator
