const Issue = require('../models/Issue');
const User = require('../models/User');
const { ROLES } = require('../constants/roles');

// Create issue
exports.createIssue = async (req, res) => {
  try {
    const {
      title,
      description,
      category,
      priority,
      severity,
      league,
      team,
      match,
      dueDate,
      tags,
      attachments
    } = req.body;

    const issue = await Issue.create({
      title,
      description,
      reporter: req.user._id,
      category,
      priority: priority || 'medium',
      severity: severity || 'moderate',
      league,
      team,
      match,
      dueDate,
      tags: tags || [],
      attachments: attachments || [],
      watchers: [req.user._id], // Reporter is auto-watcher
      status: 'open'
    });

    await issue.populate('reporter', 'name email avatar');

    res.status(201).json({
      success: true,
      data: issue
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// Get all issues
exports.getIssues = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 20,
      status,
      priority,
      category,
      league,
      team,
      assignedTo,
      reporter,
      search
    } = req.query;

    const query = {};

    // Status filter
    if (status) {
      query.status = status;
    }

    // Priority filter
    if (priority) {
      query.priority = priority;
    }

    // Category filter
    if (category) {
      query.category = category;
    }

    // League filter
    if (league) {
      query.league = league;
    } else if (req.user.role < ROLES.SUPERADMIN) {
      // Non-superadmins see only their league issues
      const userLeagueIds = req.user.leagues?.map(l => l.league) || [];
      query.$or = [
        { league: { $in: userLeagueIds } },
        { reporter: req.user._id },
        { assignedTo: req.user._id },
        { watchers: req.user._id }
      ];
    }

    // Team filter
    if (team) {
      query.team = team;
    }

    // Assigned to filter
    if (assignedTo) {
      query.assignedTo = assignedTo;
    }

    // Reporter filter
    if (reporter) {
      query.reporter = reporter;
    }

    // Search in title and description
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { issueNumber: { $regex: search, $options: 'i' } }
      ];
    }

    const issues = await Issue.find(query)
      .populate('reporter', 'name email avatar')
      .populate('assignedTo', 'name email avatar')
      .populate('resolvedBy', 'name email avatar')
      .sort({ priority: -1, createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const count = await Issue.countDocuments(query);

    res.json({
      success: true,
      data: issues,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: count,
        pages: Math.ceil(count / limit)
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// Get single issue
exports.getIssue = async (req, res) => {
  try {
    const issue = await Issue.findById(req.params.id)
      .populate('reporter', 'name email avatar')
      .populate('assignedTo', 'name email avatar')
      .populate('resolvedBy', 'name email avatar')
      .populate('comments.user', 'name email avatar')
      .populate('activities.user', 'name email avatar')
      .populate('watchers', 'name email avatar');

    if (!issue) {
      return res.status(404).json({
        success: false,
        error: 'Issue not found'
      });
    }

    // Check access
    if (!issue.canAccess(req.user)) {
      return res.status(403).json({
        success: false,
        error: 'Access denied'
      });
    }

    res.json({
      success: true,
      data: issue
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// Update issue
exports.updateIssue = async (req, res) => {
  try {
    const issue = await Issue.findById(req.params.id);

    if (!issue) {
      return res.status(404).json({
        success: false,
        error: 'Issue not found'
      });
    }

    // Check access
    if (!issue.canAccess(req.user)) {
      return res.status(403).json({
        success: false,
        error: 'Access denied'
      });
    }

    const allowedUpdates = ['title', 'description', 'category', 'priority', 'severity', 'dueDate', 'tags'];
    const updates = {};

    allowedUpdates.forEach(field => {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
        
        // Log activity
        issue.activities.push({
          user: req.user._id,
          action: 'updated',
          details: `Updated ${field}`
        });
      }
    });

    Object.assign(issue, updates);
    await issue.save();

    await issue.populate('reporter', 'name email avatar');
    await issue.populate('assignedTo', 'name email avatar');

    res.json({
      success: true,
      data: issue
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// Assign issue
exports.assignIssue = async (req, res) => {
  try {
    const issue = await Issue.findById(req.params.id);

    if (!issue) {
      return res.status(404).json({
        success: false,
        error: 'Issue not found'
      });
    }

    // Only admins and managers can assign
    if (req.user.role < ROLES.LEAGUE_MANAGER) {
      return res.status(403).json({
        success: false,
        error: 'Insufficient permissions to assign issues'
      });
    }

    await issue.assignTo(req.user._id, req.body.assignedTo);
    await issue.populate('assignedTo', 'name email avatar');

    res.json({
      success: true,
      data: issue
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// Update issue status
exports.updateIssueStatus = async (req, res) => {
  try {
    const issue = await Issue.findById(req.params.id);

    if (!issue) {
      return res.status(404).json({
        success: false,
        error: 'Issue not found'
      });
    }

    // Check access
    if (!issue.canAccess(req.user)) {
      return res.status(403).json({
        success: false,
        error: 'Access denied'
      });
    }

    const { status, resolution } = req.body;

    await issue.updateStatus(req.user._id, status, resolution);
    await issue.populate('resolvedBy', 'name email avatar');

    res.json({
      success: true,
      data: issue
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// Add comment to issue
exports.addComment = async (req, res) => {
  try {
    const issue = await Issue.findById(req.params.id);

    if (!issue) {
      return res.status(404).json({
        success: false,
        error: 'Issue not found'
      });
    }

    // Check access
    if (!issue.canAccess(req.user)) {
      return res.status(403).json({
        success: false,
        error: 'Access denied'
      });
    }

    const { text, isInternal } = req.body;

    await issue.addComment(req.user._id, text, isInternal || false);
    await issue.populate('comments.user', 'name email avatar');

    res.json({
      success: true,
      data: issue
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// Add attachment to issue
exports.addAttachment = async (req, res) => {
  try {
    const issue = await Issue.findById(req.params.id);

    if (!issue) {
      return res.status(404).json({
        success: false,
        error: 'Issue not found'
      });
    }

    // Check access
    if (!issue.canAccess(req.user)) {
      return res.status(403).json({
        success: false,
        error: 'Access denied'
      });
    }

    const { filename, url, mimeType, size } = req.body;

    issue.attachments.push({
      filename,
      url,
      mimeType,
      size,
      uploadedBy: req.user._id
    });

    issue.activities.push({
      user: req.user._id,
      action: 'attachment_added',
      details: `Added attachment: ${filename}`
    });

    await issue.save();

    res.json({
      success: true,
      data: issue
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// Add/remove watcher
exports.toggleWatcher = async (req, res) => {
  try {
    const issue = await Issue.findById(req.params.id);

    if (!issue) {
      return res.status(404).json({
        success: false,
        error: 'Issue not found'
      });
    }

    const userId = req.body.userId || req.user._id;
    const watcherIndex = issue.watchers.findIndex(w => w.toString() === userId.toString());

    if (watcherIndex > -1) {
      // Remove watcher
      issue.watchers.splice(watcherIndex, 1);
      issue.activities.push({
        user: req.user._id,
        action: 'watcher_removed',
        details: 'Removed from watchers'
      });
    } else {
      // Add watcher
      issue.watchers.push(userId);
      issue.activities.push({
        user: req.user._id,
        action: 'watcher_added',
        details: 'Added to watchers'
      });
    }

    await issue.save();
    await issue.populate('watchers', 'name email avatar');

    res.json({
      success: true,
      data: issue
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// Get issue statistics
exports.getIssueStats = async (req, res) => {
  try {
    const { league, team } = req.query;
    const query = {};

    if (league) {
      query.league = league;
    }

    if (team) {
      query.team = team;
    }

    const stats = await Issue.aggregate([
      { $match: query },
      {
        $facet: {
          byStatus: [
            { $group: { _id: '$status', count: { $sum: 1 } } }
          ],
          byPriority: [
            { $group: { _id: '$priority', count: { $sum: 1 } } }
          ],
          byCategory: [
            { $group: { _id: '$category', count: { $sum: 1 } } }
          ],
          bySeverity: [
            { $group: { _id: '$severity', count: { $sum: 1 } } }
          ],
          total: [
            { $count: 'count' }
          ],
          avgResolutionTime: [
            {
              $match: {
                status: { $in: ['resolved', 'closed'] },
                resolvedAt: { $exists: true }
              }
            },
            {
              $project: {
                resolutionTime: {
                  $subtract: ['$resolvedAt', '$createdAt']
                }
              }
            },
            {
              $group: {
                _id: null,
                avgTime: { $avg: '$resolutionTime' }
              }
            }
          ]
        }
      }
    ]);

    res.json({
      success: true,
      data: stats[0]
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// Delete issue
exports.deleteIssue = async (req, res) => {
  try {
    const issue = await Issue.findById(req.params.id);

    if (!issue) {
      return res.status(404).json({
        success: false,
        error: 'Issue not found'
      });
    }

    // Only reporter or admin can delete
    if (issue.reporter.toString() !== req.user._id.toString() && req.user.role < ROLES.LEAGUE_ADMIN) {
      return res.status(403).json({
        success: false,
        error: 'Only reporter or admin can delete issues'
      });
    }

    await issue.deleteOne();

    res.json({
      success: true,
      message: 'Issue deleted'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

module.exports = exports;
