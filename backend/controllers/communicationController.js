const Message = require('../models/Message');
const Announcement = require('../models/Announcement');
const Issue = require('../models/Issue');
const User = require('../models/User');
const { ROLES } = require('../constants/roles');

// ============================================
// MESSAGE CONTROLLERS
// ============================================

// Send a message
exports.sendMessage = async (req, res) => {
  try {
    const {
      type,
      recipients,
      recipientRoles,
      league,
      team,
      match,
      subject,
      body,
      priority,
      attachments
    } = req.body;

    // Validate recipients
    if (type === 'direct' && (!recipients || recipients.length === 0)) {
      return res.status(400).json({
        success: false,
        error: 'Direct messages require at least one recipient'
      });
    }

    // Format recipients
    const formattedRecipients = recipients ? recipients.map(userId => ({
      user: userId,
      read: false
    })) : [];

    const message = await Message.create({
      type,
      sender: req.user._id,
      recipients: formattedRecipients,
      recipientRoles: recipientRoles || [],
      league,
      team,
      match,
      subject,
      body,
      priority: priority || 'normal',
      attachments: attachments || [],
      status: 'sent'
    });

    await message.populate('sender', 'name email avatar');
    await message.populate('recipients.user', 'name email avatar');

    res.status(201).json({
      success: true,
      data: message
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// Get inbox messages
exports.getInbox = async (req, res) => {
  try {
    const { page = 1, limit = 20, unreadOnly = false, type } = req.query;
    
    const query = {
      $or: [
        { 'recipients.user': req.user._id },
        { recipientRoles: req.user.role }
      ],
      status: { $ne: 'deleted' }
    };

    if (unreadOnly === 'true') {
      query['recipients.read'] = false;
    }

    if (type) {
      query.type = type;
    }

    const messages = await Message.find(query)
      .populate('sender', 'name email avatar')
      .populate('recipients.user', 'name email avatar')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const count = await Message.countDocuments(query);

    res.json({
      success: true,
      data: messages,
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

// Get sent messages
exports.getSentMessages = async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    
    const messages = await Message.find({
      sender: req.user._id,
      status: { $ne: 'deleted' }
    })
      .populate('recipients.user', 'name email avatar')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const count = await Message.countDocuments({
      sender: req.user._id,
      status: { $ne: 'deleted' }
    });

    res.json({
      success: true,
      data: messages,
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

// Get single message
exports.getMessage = async (req, res) => {
  try {
    const message = await Message.findById(req.params.id)
      .populate('sender', 'name email avatar')
      .populate('recipients.user', 'name email avatar')
      .populate('parentMessage');

    if (!message) {
      return res.status(404).json({
        success: false,
        error: 'Message not found'
      });
    }

    // Check access
    if (!message.canAccess(req.user)) {
      return res.status(403).json({
        success: false,
        error: 'Access denied'
      });
    }

    // Mark as read if user is recipient
    await message.markAsRead(req.user._id);

    res.json({
      success: true,
      data: message
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// Reply to message
exports.replyToMessage = async (req, res) => {
  try {
    const parentMessage = await Message.findById(req.params.id);

    if (!parentMessage) {
      return res.status(404).json({
        success: false,
        error: 'Parent message not found'
      });
    }

    const { body, attachments } = req.body;

    const reply = await Message.create({
      type: 'direct',
      sender: req.user._id,
      recipients: [{ user: parentMessage.sender, read: false }],
      subject: `Re: ${parentMessage.subject}`,
      body,
      attachments: attachments || [],
      parentMessage: parentMessage._id,
      league: parentMessage.league,
      team: parentMessage.team,
      match: parentMessage.match,
      status: 'sent'
    });

    // Add reply to parent
    parentMessage.replies.push(reply._id);
    await parentMessage.save();

    await reply.populate('sender', 'name email avatar');
    await reply.populate('recipients.user', 'name email avatar');

    res.status(201).json({
      success: true,
      data: reply
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// Mark message as read
exports.markAsRead = async (req, res) => {
  try {
    const message = await Message.findById(req.params.id);

    if (!message) {
      return res.status(404).json({
        success: false,
        error: 'Message not found'
      });
    }

    await message.markAsRead(req.user._id);

    res.json({
      success: true,
      data: message
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// Delete message
exports.deleteMessage = async (req, res) => {
  try {
    const message = await Message.findById(req.params.id);

    if (!message) {
      return res.status(404).json({
        success: false,
        error: 'Message not found'
      });
    }

    // Only sender can delete
    if (message.sender.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        error: 'Only sender can delete messages'
      });
    }

    message.status = 'deleted';
    await message.save();

    res.json({
      success: true,
      message: 'Message deleted'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// Get unread count
exports.getUnreadCount = async (req, res) => {
  try {
    const count = await Message.countDocuments({
      'recipients.user': req.user._id,
      'recipients.read': false,
      status: 'sent'
    });

    res.json({
      success: true,
      data: { unreadCount: count }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// ============================================
// ANNOUNCEMENT CONTROLLERS
// ============================================

// Create announcement
exports.createAnnouncement = async (req, res) => {
  try {
    const {
      title,
      content,
      targetRoles,
      league,
      team,
      isPublic,
      priority,
      category,
      publishAt,
      expiresAt,
      isPinned,
      attachments
    } = req.body;

    const announcement = await Announcement.create({
      title,
      content,
      author: req.user._id,
      targetRoles: targetRoles || [],
      league,
      team,
      isPublic: isPublic || false,
      priority: priority || 'normal',
      category: category || 'general',
      publishAt: publishAt || new Date(),
      expiresAt,
      isPinned: isPinned || false,
      attachments: attachments || [],
      status: 'published'
    });

    await announcement.populate('author', 'name email avatar');

    res.status(201).json({
      success: true,
      data: announcement
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// Get announcements
exports.getAnnouncements = async (req, res) => {
  try {
    const { page = 1, limit = 20, league, team, category } = req.query;
    
    const query = {
      status: 'published',
      publishAt: { $lte: new Date() },
      $or: [
        { expiresAt: { $exists: false } },
        { expiresAt: { $gt: new Date() } }
      ]
    };

    // Filter by league
    if (league) {
      query.league = league;
    } else if (req.user.role < ROLES.SUPERADMIN) {
      // Non-superadmins see only their league announcements
      const userLeagueIds = req.user.leagues?.map(l => l.league) || [];
      query.$or.push({ league: { $in: userLeagueIds } });
    }

    // Filter by team
    if (team) {
      query.team = team;
    }

    // Filter by category
    if (category) {
      query.category = category;
    }

    // Role-based filtering
    query.$or.push(
      { targetRoles: { $size: 0 } },
      { targetRoles: req.user.role },
      { isPublic: true }
    );

    const announcements = await Announcement.find(query)
      .populate('author', 'name email avatar')
      .sort({ isPinned: -1, publishAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const count = await Announcement.countDocuments(query);

    res.json({
      success: true,
      data: announcements,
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

// Get single announcement
exports.getAnnouncement = async (req, res) => {
  try {
    const announcement = await Announcement.findById(req.params.id)
      .populate('author', 'name email avatar')
      .populate('comments.user', 'name email avatar');

    if (!announcement) {
      return res.status(404).json({
        success: false,
        error: 'Announcement not found'
      });
    }

    // Check access
    if (!announcement.canAccess(req.user)) {
      return res.status(403).json({
        success: false,
        error: 'Access denied'
      });
    }

    // Track view
    await announcement.trackView(req.user._id);

    res.json({
      success: true,
      data: announcement
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// Update announcement
exports.updateAnnouncement = async (req, res) => {
  try {
    const announcement = await Announcement.findById(req.params.id);

    if (!announcement) {
      return res.status(404).json({
        success: false,
        error: 'Announcement not found'
      });
    }

    // Only author or admin can update
    if (announcement.author.toString() !== req.user._id.toString() && req.user.role < ROLES.LEAGUE_ADMIN) {
      return res.status(403).json({
        success: false,
        error: 'Access denied'
      });
    }

    const allowedUpdates = ['title', 'content', 'targetRoles', 'priority', 'category', 'expiresAt', 'isPinned', 'status'];
    allowedUpdates.forEach(field => {
      if (req.body[field] !== undefined) {
        announcement[field] = req.body[field];
      }
    });

    await announcement.save();
    await announcement.populate('author', 'name email avatar');

    res.json({
      success: true,
      data: announcement
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// Delete announcement
exports.deleteAnnouncement = async (req, res) => {
  try {
    const announcement = await Announcement.findById(req.params.id);

    if (!announcement) {
      return res.status(404).json({
        success: false,
        error: 'Announcement not found'
      });
    }

    // Only author or admin can delete
    if (announcement.author.toString() !== req.user._id.toString() && req.user.role < ROLES.LEAGUE_ADMIN) {
      return res.status(403).json({
        success: false,
        error: 'Access denied'
      });
    }

    await announcement.deleteOne();

    res.json({
      success: true,
      message: 'Announcement deleted'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// Add comment to announcement
exports.addAnnouncementComment = async (req, res) => {
  try {
    const announcement = await Announcement.findById(req.params.id);

    if (!announcement) {
      return res.status(404).json({
        success: false,
        error: 'Announcement not found'
      });
    }

    announcement.comments.push({
      user: req.user._id,
      text: req.body.text
    });

    await announcement.save();
    await announcement.populate('comments.user', 'name email avatar');

    res.json({
      success: true,
      data: announcement
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// Add reaction to announcement
exports.addAnnouncementReaction = async (req, res) => {
  try {
    const announcement = await Announcement.findById(req.params.id);

    if (!announcement) {
      return res.status(404).json({
        success: false,
        error: 'Announcement not found'
      });
    }

    // Remove existing reaction from this user
    announcement.reactions = announcement.reactions.filter(
      r => r.user.toString() !== req.user._id.toString()
    );

    // Add new reaction
    announcement.reactions.push({
      user: req.user._id,
      type: req.body.type
    });

    await announcement.save();

    res.json({
      success: true,
      data: announcement
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

module.exports = exports;
