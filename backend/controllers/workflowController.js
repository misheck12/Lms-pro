const WorkflowService = require('../services/workflowService');
const Workflow = require('../models/Workflow');

// Get user workflows
exports.getMyWorkflows = async (req, res) => {
  try {
    const workflows = await WorkflowService.getWorkflowsForUser(req.user._id, req.user.role);
    res.status(200).json({ success: true, count: workflows.length, data: workflows });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// Get workflow by ID
exports.getWorkflowById = async (req, res) => {
  try {
    const workflow = await Workflow.findById(req.params.id)
      .populate('initiator currentApprover')
      .populate('refereeAssignment.fixture refereeAssignment.referee')
      .populate('matchResultApproval.fixture')
      .populate('playerTransfer.fromTeam playerTransfer.toTeam');

    if (!workflow) {
      return res.status(404).json({ success: false, error: 'Workflow not found' });
    }

    res.status(200).json({ success: true, data: workflow });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// Create referee assignment
exports.createRefereeAssignment = async (req, res) => {
  try {
    const { fixtureId, refereeId } = req.body;
    const workflow = await WorkflowService.createRefereeAssignment(fixtureId, refereeId, req.user._id);
    res.status(201).json({ success: true, data: workflow });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
};

// Accept referee assignment
exports.acceptRefereeAssignment = async (req, res) => {
  try {
    const { comment } = req.body;
    const workflow = await WorkflowService.acceptRefereeAssignment(req.params.id, req.user._id, comment);
    res.status(200).json({ success: true, data: workflow });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
};

// Reject referee assignment
exports.rejectRefereeAssignment = async (req, res) => {
  try {
    const { reason } = req.body;
    if (!reason) {
      return res.status(400).json({ success: false, error: 'Reason is required' });
    }
    const workflow = await WorkflowService.rejectRefereeAssignment(req.params.id, req.user._id, reason);
    res.status(200).json({ success: true, data: workflow });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
};

// Create match result approval
exports.createMatchResultApproval = async (req, res) => {
  try {
    const { fixtureId, result } = req.body;
    const workflow = await WorkflowService.createMatchResultApproval(fixtureId, result, req.user._id);
    res.status(201).json({ success: true, data: workflow });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
};

// Approve match result
exports.approveMatchResult = async (req, res) => {
  try {
    const { comment } = req.body;
    const workflow = await WorkflowService.approveMatchResult(req.params.id, req.user._id, comment);
    res.status(200).json({ success: true, data: workflow });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
};

// Reject match result
exports.rejectMatchResult = async (req, res) => {
  try {
    const { reason } = req.body;
    if (!reason) {
      return res.status(400).json({ success: false, error: 'Reason is required' });
    }
    const workflow = await WorkflowService.rejectMatchResult(req.params.id, req.user._id, reason);
    res.status(200).json({ success: true, data: workflow });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
};

// Create player transfer
exports.createPlayerTransfer = async (req, res) => {
  try {
    const { playerId, playerName, fromTeamId, toTeamId, transferFee } = req.body;
    const workflow = await WorkflowService.createPlayerTransfer(
      playerId, playerName, fromTeamId, toTeamId, transferFee, req.user._id
    );
    res.status(201).json({ success: true, data: workflow });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
};

// Approve player transfer
exports.approvePlayerTransfer = async (req, res) => {
  try {
    const { comment } = req.body;
    const workflow = await WorkflowService.approvePlayerTransfer(req.params.id, req.user._id, comment);
    res.status(200).json({ success: true, data: workflow });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
};

// Reject player transfer
exports.rejectPlayerTransfer = async (req, res) => {
  try {
    const { reason } = req.body;
    if (!reason) {
      return res.status(400).json({ success: false, error: 'Reason is required' });
    }
    const workflow = await WorkflowService.rejectPlayerTransfer(req.params.id, req.user._id, reason);
    res.status(200).json({ success: true, data: workflow });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
};
