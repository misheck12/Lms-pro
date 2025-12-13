const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema({
  // Message type
  type: {
    type: String,
    enum: ['direct', 'group', 'announcement', 'system'],
    default: 'direct'
  },
  
  // Sender information
  sender: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  
  // Recipients
  recipients: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    read: {
      type: Boolean,
      default: false
    },
    readAt: Date
  }],
  
  // Group/Role-based recipients
  recipientRoles: [{
    type: Number // ROLES enum values
  }],
  
  // League context (for league-specific messages)
  league: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'League'
  },
  
  // Team context (for team-specific messages)
  team: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Team'
  },
  
  // Match context (for match-related communication)
  match: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Match'
  },
  
  // Message content
  subject: {
    type: String,
    required: true,
    trim: true,
    maxlength: 200
  },
  
  body: {
    type: String,
    required: true,
    maxlength: 5000
  },
  
  // Priority level
  priority: {
    type: String,
    enum: ['low', 'normal', 'high', 'urgent'],
    default: 'normal'
  },
  
  // Attachments
  attachments: [{
    filename: String,
    url: String,
    mimeType: String,
    size: Number
  }],
  
  // Thread/Reply support
  parentMessage: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Message'
  },
  
  replies: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Message'
  }],
  
  // Status
  status: {
    type: String,
    enum: ['draft', 'sent', 'archived', 'deleted'],
    default: 'sent'
  },
  
  // Metadata
  metadata: {
    type: Map,
    of: mongoose.Schema.Types.Mixed
  }
}, {
  timestamps: true
});

// Indexes for performance
messageSchema.index({ sender: 1, createdAt: -1 });
messageSchema.index({ 'recipients.user': 1, createdAt: -1 });
messageSchema.index({ league: 1, createdAt: -1 });
messageSchema.index({ team: 1, createdAt: -1 });
messageSchema.index({ type: 1, status: 1 });
messageSchema.index({ parentMessage: 1 });

// Mark message as read
messageSchema.methods.markAsRead = function(userId) {
  const recipient = this.recipients.find(r => r.user.toString() === userId.toString());
  if (recipient && !recipient.read) {
    recipient.read = true;
    recipient.readAt = new Date();
    return this.save();
  }
  return Promise.resolve(this);
};

// Check if user can access this message
messageSchema.methods.canAccess = function(user) {
  // Sender can always access
  if (this.sender.toString() === user._id.toString()) return true;
  
  // Check if user is a recipient
  const isRecipient = this.recipients.some(r => r.user.toString() === user._id.toString());
  if (isRecipient) return true;
  
  // Check role-based access
  if (this.recipientRoles.includes(user.role)) return true;
  
  // Superadmin can access all
  if (user.role === 100) return true;
  
  return false;
};

module.exports = mongoose.model('Message', messageSchema);
