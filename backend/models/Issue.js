const mongoose = require('mongoose');

const issueSchema = new mongoose.Schema({
  // Issue identification
  issueNumber: {
    type: String,
    unique: true
  },
  
  title: {
    type: String,
    required: true,
    trim: true,
    maxlength: 200
  },
  
  description: {
    type: String,
    required: true,
    maxlength: 5000
  },
  
  // Reporter
  reporter: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  
  // Assignment
  assignedTo: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  
  // Context
  league: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'League'
  },
  
  team: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Team'
  },
  
  match: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Match'
  },
  
  // Classification
  category: {
    type: String,
    enum: [
      'technical',
      'scheduling',
      'referee',
      'player',
      'venue',
      'equipment',
      'rules',
      'conduct',
      'other'
    ],
    required: true
  },
  
  priority: {
    type: String,
    enum: ['low', 'medium', 'high', 'critical'],
    default: 'medium'
  },
  
  severity: {
    type: String,
    enum: ['minor', 'moderate', 'major', 'blocker'],
    default: 'moderate'
  },
  
  // Status tracking
  status: {
    type: String,
    enum: ['open', 'in_progress', 'pending', 'resolved', 'closed', 'rejected'],
    default: 'open'
  },
  
  resolution: {
    type: String,
    maxlength: 2000
  },
  
  resolvedAt: Date,
  resolvedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  
  // Timeline
  dueDate: Date,
  
  // Attachments
  attachments: [{
    filename: String,
    url: String,
    mimeType: String,
    size: Number,
    uploadedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    uploadedAt: {
      type: Date,
      default: Date.now
    }
  }],
  
  // Comments/Updates
  comments: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    text: {
      type: String,
      required: true,
      maxlength: 2000
    },
    isInternal: {
      type: Boolean,
      default: false
    },
    createdAt: {
      type: Date,
      default: Date.now
    }
  }],
  
  // Activity log
  activities: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    action: String,
    details: String,
    timestamp: {
      type: Date,
      default: Date.now
    }
  }],
  
  // Watchers
  watchers: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  
  // Tags
  tags: [String],
  
  // Metadata
  metadata: {
    type: Map,
    of: mongoose.Schema.Types.Mixed
  }
}, {
  timestamps: true
});

// Auto-generate issue number
issueSchema.pre('save', async function(next) {
  if (!this.issueNumber) {
    const count = await this.constructor.countDocuments();
    this.issueNumber = `ISS-${String(count + 1).padStart(6, '0')}`;
  }
  next();
});

// Indexes
issueSchema.index({ issueNumber: 1 });
issueSchema.index({ reporter: 1, createdAt: -1 });
issueSchema.index({ assignedTo: 1, status: 1 });
issueSchema.index({ league: 1, status: 1 });
issueSchema.index({ team: 1, status: 1 });
issueSchema.index({ match: 1 });
issueSchema.index({ status: 1, priority: 1 });
issueSchema.index({ category: 1, status: 1 });

// Add comment
issueSchema.methods.addComment = function(userId, text, isInternal = false) {
  this.comments.push({ user: userId, text, isInternal });
  this.activities.push({
    user: userId,
    action: 'comment_added',
    details: 'Added a comment'
  });
  return this.save();
};

// Update status
issueSchema.methods.updateStatus = function(userId, newStatus, resolution = null) {
  const oldStatus = this.status;
  this.status = newStatus;
  
  if (newStatus === 'resolved' || newStatus === 'closed') {
    this.resolvedAt = new Date();
    this.resolvedBy = userId;
    if (resolution) this.resolution = resolution;
  }
  
  this.activities.push({
    user: userId,
    action: 'status_changed',
    details: `Status changed from ${oldStatus} to ${newStatus}`
  });
  
  return this.save();
};

// Assign issue
issueSchema.methods.assignTo = function(userId, assigneeId) {
  const oldAssignee = this.assignedTo;
  this.assignedTo = assigneeId;
  
  this.activities.push({
    user: userId,
    action: 'assigned',
    details: `Issue assigned to ${assigneeId}`
  });
  
  // Add assignee as watcher
  if (!this.watchers.includes(assigneeId)) {
    this.watchers.push(assigneeId);
  }
  
  return this.save();
};

// Check if user can access
issueSchema.methods.canAccess = function(user) {
  // Reporter can access
  if (this.reporter.toString() === user._id.toString()) return true;
  
  // Assignee can access
  if (this.assignedTo && this.assignedTo.toString() === user._id.toString()) return true;
  
  // Watchers can access
  if (this.watchers.some(w => w.toString() === user._id.toString())) return true;
  
  // League/Team context access
  if (this.league) {
    const hasLeagueAccess = user.leagues?.some(l => l.league.toString() === this.league.toString());
    if (hasLeagueAccess && user.role >= 60) return true;
  }
  
  if (this.team) {
    const hasTeamAccess = user.teams?.some(t => t.toString() === this.team.toString());
    if (hasTeamAccess) return true;
  }
  
  // Superadmin and league admins can access all
  return user.role >= 80;
};

module.exports = mongoose.model('Issue', issueSchema);
