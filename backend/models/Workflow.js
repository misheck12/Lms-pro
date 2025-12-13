const mongoose = require('mongoose');

const workflowSchema = new mongoose.Schema({
  type: {
    type: String,
    enum: ['referee_assignment', 'match_result_approval', 'player_transfer'],
    required: true
  },
  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected', 'cancelled', 'completed'],
    default: 'pending'
  },
  initiator: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  currentApprover: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  // Referee Assignment specific
  refereeAssignment: {
    fixture: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Fixture'
    },
    referee: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    assignedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    acceptedAt: Date,
    rejectedReason: String
  },
  // Match Result Approval specific
  matchResultApproval: {
    fixture: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Fixture'
    },
    submittedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    result: {
      homeScore: Number,
      awayScore: Number,
      halfTimeHomeScore: Number,
      halfTimeAwayScore: Number
    },
    approvedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    approvedAt: Date,
    rejectionReason: String
  },
  // Player Transfer specific
  playerTransfer: {
    player: {
      type: mongoose.Schema.Types.ObjectId,
      required: true
    },
    playerName: String,
    fromTeam: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Team'
    },
    toTeam: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Team',
      required: true
    },
    transferFee: Number,
    requestedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    approvedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    approvedAt: Date,
    rejectionReason: String,
    effectiveDate: Date
  },
  // Workflow history
  history: [{
    action: {
      type: String,
      enum: ['created', 'approved', 'rejected', 'cancelled', 'completed', 'updated']
    },
    performedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    comment: String,
    timestamp: {
      type: Date,
      default: Date.now
    }
  }],
  notes: String,
  priority: {
    type: String,
    enum: ['low', 'medium', 'high', 'urgent'],
    default: 'medium'
  },
  dueDate: Date,
  completedAt: Date,
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Indexes
workflowSchema.index({ type: 1, status: 1 });
workflowSchema.index({ initiator: 1, status: 1 });
workflowSchema.index({ currentApprover: 1, status: 1 });
workflowSchema.index({ 'refereeAssignment.referee': 1 });
workflowSchema.index({ 'matchResultApproval.fixture': 1 });
workflowSchema.index({ 'playerTransfer.toTeam': 1 });

// Add history entry
workflowSchema.methods.addHistory = function(action, performedBy, comment = '') {
  this.history.push({
    action,
    performedBy,
    comment,
    timestamp: new Date()
  });
};

// Approve workflow
workflowSchema.methods.approve = function(approver, comment = '') {
  this.status = 'approved';
  this.addHistory('approved', approver, comment);
  this.updatedAt = new Date();
};

// Reject workflow
workflowSchema.methods.reject = function(rejector, reason) {
  this.status = 'rejected';
  this.addHistory('rejected', rejector, reason);
  this.updatedAt = new Date();
};

// Complete workflow
workflowSchema.methods.complete = function(completer, comment = '') {
  this.status = 'completed';
  this.completedAt = new Date();
  this.addHistory('completed', completer, comment);
  this.updatedAt = new Date();
};

module.exports = mongoose.model('Workflow', workflowSchema);
