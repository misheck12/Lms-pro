const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema({
  recipient: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  sender: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  type: {
    type: String,
    enum: [
      // SUPERADMIN notifications
      'system_alert',
      'security_event',
      'system_error',
      'backup_status',
      'user_activity_alert',
      'database_alert',
      
      // LEAGUE_ADMIN notifications
      'league_issue',
      'financial_alert',
      'budget_warning',
      'payment_due',
      'contract_expiring',
      'compliance_issue',
      
      // LEAGUE_MANAGER notifications
      'schedule_change',
      'team_issue',
      'referee_unavailable',
      'venue_conflict',
      'match_postponed',
      'dispute_filed',
      
      // TEAM_MANAGER notifications
      'player_update',
      'match_reminder',
      'lineup_due',
      'player_injury',
      'team_announcement',
      'training_scheduled',
      
      // REFEREE notifications
      'new_assignment',
      'assignment_change',
      'match_cancelled',
      'payment_processed',
      'certification_expiring',
      'performance_review',
      
      // DATA_CLERK notifications
      'data_validation_error',
      'import_status',
      'data_conflict',
      'entry_required',
      'quality_alert',
      
      // VIEWER notifications
      'favorite_team_update',
      'league_news',
      'match_result',
      'standings_update',
      'highlight_available',
      
      // Common notifications
      'fixture_scheduled',
      'fixture_updated',
      'fixture_cancelled',
      'result_posted',
      'team_invitation',
      'player_added',
      'player_removed',
      'role_assigned',
      'league_announcement',
      'standing_updated',
      'other'
    ],
    required: true
  },
  // Role-specific category
  category: {
    type: String,
    enum: [
      'system',
      'security',
      'financial',
      'schedule',
      'team',
      'player',
      'referee',
      'data',
      'general'
    ],
    default: 'general'
  },
  // Target roles (for filtering)
  targetRoles: [{
    type: Number
  }],
  title: {
    type: String,
    required: true,
    trim: true
  },
  message: {
    type: String,
    required: true
  },
  // Related entities
  relatedEntity: {
    entityType: {
      type: String,
      enum: ['fixture', 'team', 'league', 'season', 'user', 'standing', 'other']
    },
    entityId: {
      type: mongoose.Schema.Types.ObjectId
    }
  },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high', 'urgent'],
    default: 'medium'
  },
  isRead: {
    type: Boolean,
    default: false
  },
  readAt: {
    type: Date
  },
  // Action button (optional)
  action: {
    label: String,
    url: String
  },
  expiresAt: {
    type: Date
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Indexes
notificationSchema.index({ recipient: 1, isRead: 1, createdAt: -1 });
notificationSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

// Mark as read
notificationSchema.methods.markAsRead = function() {
  this.isRead = true;
  this.readAt = new Date();
  return this.save();
};

// Static method to create notification
notificationSchema.statics.createNotification = async function(data) {
  return await this.create(data);
};

// Static method to send bulk notifications
notificationSchema.statics.sendBulkNotifications = async function(recipients, notificationData) {
  const notifications = recipients.map(recipientId => ({
    ...notificationData,
    recipient: recipientId
  }));
  return await this.insertMany(notifications);
};

// Static method to send role-based notifications
notificationSchema.statics.sendRoleBasedNotification = async function(role, notificationData) {
  const User = mongoose.model('User');
  const users = await User.find({ role: { $gte: role } }).select('_id');
  const recipients = users.map(u => u._id);
  return await this.sendBulkNotifications(recipients, {
    ...notificationData,
    targetRoles: [role]
  });
};

// Static method to get unread count by category
notificationSchema.statics.getUnreadCountByCategory = async function(userId) {
  return await this.aggregate([
    { $match: { recipient: userId, isRead: false } },
    { $group: { _id: '$category', count: { $sum: 1 } } }
  ]);
};

module.exports = mongoose.model('Notification', notificationSchema);
