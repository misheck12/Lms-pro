const mongoose = require('mongoose');

const announcementSchema = new mongoose.Schema({
  // Announcement details
  title: {
    type: String,
    required: true,
    trim: true,
    maxlength: 200
  },
  
  content: {
    type: String,
    required: true,
    maxlength: 10000
  },
  
  // Author
  author: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  
  // Target audience
  targetRoles: [{
    type: Number // ROLES enum values
  }],
  
  // Context
  league: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'League'
  },
  
  team: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Team'
  },
  
  // Visibility
  isPublic: {
    type: Boolean,
    default: false
  },
  
  // Priority and category
  priority: {
    type: String,
    enum: ['low', 'normal', 'high', 'urgent'],
    default: 'normal'
  },
  
  category: {
    type: String,
    enum: ['general', 'schedule', 'rules', 'emergency', 'maintenance', 'event'],
    default: 'general'
  },
  
  // Scheduling
  publishAt: {
    type: Date,
    default: Date.now
  },
  
  expiresAt: {
    type: Date
  },
  
  // Status
  status: {
    type: String,
    enum: ['draft', 'published', 'archived', 'expired'],
    default: 'published'
  },
  
  // Pinned to top
  isPinned: {
    type: Boolean,
    default: false
  },
  
  // Attachments
  attachments: [{
    filename: String,
    url: String,
    mimeType: String,
    size: Number
  }],
  
  // Read tracking
  views: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    viewedAt: {
      type: Date,
      default: Date.now
    }
  }],
  
  // Comments/Reactions
  comments: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    text: String,
    createdAt: {
      type: Date,
      default: Date.now
    }
  }],
  
  reactions: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    type: {
      type: String,
      enum: ['like', 'important', 'acknowledge']
    }
  }]
}, {
  timestamps: true
});

// Indexes
announcementSchema.index({ league: 1, status: 1, publishAt: -1 });
announcementSchema.index({ team: 1, status: 1, publishAt: -1 });
announcementSchema.index({ targetRoles: 1, status: 1 });
announcementSchema.index({ isPinned: -1, publishAt: -1 });
announcementSchema.index({ expiresAt: 1 });

// Check if announcement is active
announcementSchema.methods.isActive = function() {
  const now = new Date();
  return this.status === 'published' &&
         this.publishAt <= now &&
         (!this.expiresAt || this.expiresAt > now);
};

// Track view
announcementSchema.methods.trackView = function(userId) {
  const alreadyViewed = this.views.some(v => v.user.toString() === userId.toString());
  if (!alreadyViewed) {
    this.views.push({ user: userId });
    return this.save();
  }
  return Promise.resolve(this);
};

// Check if user can access
announcementSchema.methods.canAccess = function(user) {
  // Public announcements
  if (this.isPublic) return true;
  
  // Author can access
  if (this.author.toString() === user._id.toString()) return true;
  
  // Check role-based access
  if (this.targetRoles.length === 0 || this.targetRoles.includes(user.role)) {
    // Check league context
    if (this.league) {
      const hasLeagueAccess = user.leagues?.some(l => l.league.toString() === this.league.toString());
      return hasLeagueAccess || user.role === 100;
    }
    
    // Check team context
    if (this.team) {
      const hasTeamAccess = user.teams?.some(t => t.toString() === this.team.toString());
      return hasTeamAccess || user.role >= 60;
    }
    
    return true;
  }
  
  // Superadmin can access all
  return user.role === 100;
};

module.exports = mongoose.model('Announcement', announcementSchema);
