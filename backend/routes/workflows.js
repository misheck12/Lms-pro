const express = require('express');
const router = express.Router();
const {
  getMyWorkflows,
  getWorkflowById,
  createRefereeAssignment,
  acceptRefereeAssignment,
  rejectRefereeAssignment,
  createMatchResultApproval,
  approveMatchResult,
  rejectMatchResult,
  createPlayerTransfer,
  approvePlayerTransfer,
  rejectPlayerTransfer
} = require('../controllers/workflowController');
const { protect } = require('../middleware/auth');
const { requireRole } = require('../middleware/rbac');
const { ROLES } = require('../config/permissions');

router.use(protect);

// Get my workflows
router.get('/my-workflows', getMyWorkflows);

// Get workflow by ID
router.get('/:id', getWorkflowById);

// Referee Assignment Workflow
router.post('/referee-assignment', requireRole(ROLES.LEAGUE_ADMIN), createRefereeAssignment);
router.put('/:id/referee-assignment/accept', requireRole(ROLES.REFEREE), acceptRefereeAssignment);
router.put('/:id/referee-assignment/reject', requireRole(ROLES.REFEREE), rejectRefereeAssignment);

// Match Result Approval Workflow
router.post('/match-result-approval', requireRole(ROLES.REFEREE), createMatchResultApproval);
router.put('/:id/match-result/approve', requireRole(ROLES.LEAGUE_MANAGER), approveMatchResult);
router.put('/:id/match-result/reject', requireRole(ROLES.LEAGUE_MANAGER), rejectMatchResult);

// Player Transfer Workflow
router.post('/player-transfer', requireRole(ROLES.TEAM_MANAGER), createPlayerTransfer);
router.put('/:id/player-transfer/approve', requireRole(ROLES.LEAGUE_ADMIN), approvePlayerTransfer);
router.put('/:id/player-transfer/reject', requireRole(ROLES.LEAGUE_ADMIN), rejectPlayerTransfer);

module.exports = router;
