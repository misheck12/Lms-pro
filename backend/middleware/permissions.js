const { PERMISSIONS, hasPermission } = require('../constants/roles');

// Middleware to check if user has required permission
exports.checkPermission = (permission) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ 
        success: false, 
        error: 'Not authenticated' 
      });
    }

    if (!hasPermission(req.user.role, permission)) {
      return res.status(403).json({ 
        success: false, 
        error: 'You do not have permission to perform this action',
        requiredPermission: permission
      });
    }

    next();
  };
};

// Middleware to check league-specific permission
exports.checkLeaguePermission = (permission) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ 
        success: false, 
        error: 'Not authenticated' 
      });
    }

    const leagueId = req.params.leagueId || req.body.league;
    
    if (!req.user.hasPermission(permission, leagueId)) {
      return res.status(403).json({ 
        success: false, 
        error: 'You do not have permission for this league',
        requiredPermission: permission
      });
    }

    next();
  };
};

// Middleware to check team ownership
exports.checkTeamOwnership = async (req, res, next) => {
  try {
    const Team = require('../models/Team');
    const teamId = req.params.teamId || req.params.id;
    
    const team = await Team.findById(teamId);
    
    if (!team) {
      return res.status(404).json({ 
        success: false, 
        error: 'Team not found' 
      });
    }

    // Superadmin and league admins can access any team
    if (req.user.role >= 80) {
      return next();
    }

    // Team manager can only access their own team
    if (team.manager.toString() !== req.user._id.toString()) {
      return res.status(403).json({ 
        success: false, 
        error: 'You can only manage your own team' 
      });
    }

    next();
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
};
