const mongoose = require('mongoose');

const auditLogSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  action: {
    type: String,
    required: true,
    enum: [
      // User actions
      'user_login',
      'user_logout',
      'user_created',
      'user_updated',
      'user_deleted',
      'role_changed',
      'role_updated',
      'user_status_changed',
      'user_activated',
      'user_deactivated',
      // League actions
      'league_created',
      'league_updated',
      'league_deleted',
      // Season actions
      'season_created',
      'season_updated',
      'season_deleted',
      // Team actions
      'team_created',
      'team_updated',
      'team_deleted',
      'player_added',
      'player_removed',
      'player_updated',
      // Fixture actions
      'fixture_created',
      'fixture_updated',
      'fixture_deleted',
      'result_entered',
      'result_verified',
      'fixture_rescheduled',
      // Standing actions
      'standing_updated',
      'standing_recalculated',
      // System actions
      'data_export',
      'settings_changed',
      'settings_updated',
      'backup_created',
      'backup_restored',
      'api_key_created',
      'api_key_revoked',
      'other'
    ]
  },
  entityType: {
    type: String,
    enum: ['user', 'league', 'season', 'division', 'team', 'fixture', 'standing', 'notification', 'system', 'other']
  },
  entityId: {
    type: mongoose.Schema.Types.ObjectId
  },
  description: {
    type: String,
    required: true
  },
  // Store changes for update actions
  changes: {
    before: mongoose.Schema.Types.Mixed,
    after: mongoose.Schema.Types.Mixed
  },
  ipAddress: {
    type: String
  },
  userAgent: {
    type: String
  },
  status: {
    type: String,
    enum: ['success', 'failure', 'pending'],
    default: 'success'
  },
  errorMessage: {
    type: String
  },
  metadata: {
    type: mongoose.Schema.Types.Mixed
  },
  timestamp: {
    type: Date,
    default: Date.now,
    index: true
  },
  createdAt: {
    type: Date,
    default: Date.now,
    expires: 7776000 // Auto-delete after 90 days
  }
}, {
  timestamps: false
});

// Indexes for efficient querying
auditLogSchema.index({ user: 1, createdAt: -1 });
auditLogSchema.index({ action: 1, createdAt: -1 });
auditLogSchema.index({ entityType: 1, entityId: 1, createdAt: -1 });
auditLogSchema.index({ createdAt: -1 });

// Static method to log action
auditLogSchema.statics.logAction = async function(logData) {
  try {
    return await this.create(logData);
  } catch (error) {
    console.error('Failed to create audit log:', error);
  }
};

// Static method to get user activity
auditLogSchema.statics.getUserActivity = async function(userId, limit = 50) {
  return await this.find({ user: userId })
    .sort({ createdAt: -1 })
    .limit(limit)
    .populate('user', 'name email');
};

// Static method to get entity history
auditLogSchema.statics.getEntityHistory = async function(entityType, entityId, limit = 50) {
  return await this.find({ entityType, entityId })
    .sort({ createdAt: -1 })
    .limit(limit)
    .populate('user', 'name email');
};

module.exports = mongoose.model('AuditLog', auditLogSchema);
