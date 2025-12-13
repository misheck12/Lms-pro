const Workflow = require('../models/Workflow');
const Fixture = require('../models/Fixture');
const Team = require('../models/Team');
const User = require('../models/User');
const NotificationService = require('./notificationService');
const AuditLog = require('../models/AuditLog');

class WorkflowService {
  /**
   * Referee Assignment Workflow
   * LEAGUE_ADMIN assigns referee → REFEREE accepts/rejects
   */
  static async createRefereeAssignment(fixtureId, refereeId, assignedBy) {
    const fixture = await Fixture.findById(fixtureId).populate('league homeTeam awayTeam');
    const referee = await User.findById(refereeId);

    if (!fixture || !referee) {
      throw new Error('Fixture or referee not found');
    }

    const workflow = await Workflow.create({
      type: 'referee_assignment',
      status: 'pending',
      initiator: assignedBy,
      currentApprover: refereeId,
      refereeAssignment: {
        fixture: fixtureId,
        referee: refereeId,
        assignedBy
      },
      priority: 'high',
      dueDate: fixture.scheduledDate
    });

    workflow.addHistory('created', assignedBy, 'Referee assignment created');
    await workflow.save();

    // Notify referee
    await NotificationService.sendNewAssignment(
      refereeId,
      fixtureId,
      `${fixture.homeTeam.name} vs ${fixture.awayTeam.name}`,
      {
        action: {
          label: 'View Assignment',
          url: `/workflows/${workflow._id}`
        }
      }
    );

    // Log action
    await AuditLog.logAction({
      user: assignedBy,
      action: 'referee_assignment_created',
      entityType: 'workflow',
      entityId: workflow._id,
      description: `Referee ${referee.name} assigned to fixture`,
      status: 'success'
    });

    return workflow;
  }

  static async acceptRefereeAssignment(workflowId, refereeId, comment = '') {
    const workflow = await Workflow.findById(workflowId);

    if (!workflow || workflow.type !== 'referee_assignment') {
      throw new Error('Invalid workflow');
    }

    if (workflow.refereeAssignment.referee.toString() !== refereeId.toString()) {
      throw new Error('Not authorized');
    }

    workflow.status = 'approved';
    workflow.refereeAssignment.acceptedAt = new Date();
    workflow.addHistory('approved', refereeId, comment || 'Assignment accepted');
    await workflow.save();

    // Update fixture
    await Fixture.findByIdAndUpdate(workflow.refereeAssignment.fixture, {
      referee: refereeId
    });

    // Notify league admin
    await NotificationService.sendLeagueIssue(
      workflow.refereeAssignment.fixture.league,
      `Referee accepted assignment`,
      'medium'
    );

    return workflow;
  }

  static async rejectRefereeAssignment(workflowId, refereeId, reason) {
    const workflow = await Workflow.findById(workflowId);

    if (!workflow || workflow.type !== 'referee_assignment') {
      throw new Error('Invalid workflow');
    }

    if (workflow.refereeAssignment.referee.toString() !== refereeId.toString()) {
      throw new Error('Not authorized');
    }

    workflow.status = 'rejected';
    workflow.refereeAssignment.rejectedReason = reason;
    workflow.addHistory('rejected', refereeId, reason);
    await workflow.save();

    // Notify league admin
    await NotificationService.sendRefereeUnavailable(
      workflow.refereeAssignment.fixture,
      'Referee',
      { priority: 'high' }
    );

    return workflow;
  }

  /**
   * Match Result Approval Workflow
   * REFEREE submits result → LEAGUE_MANAGER approves/rejects
   */
  static async createMatchResultApproval(fixtureId, result, submittedBy) {
    const fixture = await Fixture.findById(fixtureId).populate('league');

    if (!fixture) {
      throw new Error('Fixture not found');
    }

    // Find league managers
    const leagueManagers = await User.find({
      role: { $gte: 40 },
      'leagues.league': fixture.league._id
    }).limit(1);

    const workflow = await Workflow.create({
      type: 'match_result_approval',
      status: 'pending',
      initiator: submittedBy,
      currentApprover: leagueManagers[0]?._id,
      matchResultApproval: {
        fixture: fixtureId,
        submittedBy,
        result
      },
      priority: 'high'
    });

    workflow.addHistory('created', submittedBy, 'Match result submitted for approval');
    await workflow.save();

    // Notify league managers
    await NotificationService.sendScheduleChange(
      fixtureId,
      'Match result submitted for approval',
      leagueManagers.map(m => m._id)
    );

    return workflow;
  }

  static async approveMatchResult(workflowId, approverId, comment = '') {
    const workflow = await Workflow.findById(workflowId);

    if (!workflow || workflow.type !== 'match_result_approval') {
      throw new Error('Invalid workflow');
    }

    workflow.status = 'approved';
    workflow.matchResultApproval.approvedBy = approverId;
    workflow.matchResultApproval.approvedAt = new Date();
    workflow.addHistory('approved', approverId, comment || 'Result approved');
    await workflow.save();

    // Update fixture with verified result
    await Fixture.findByIdAndUpdate(workflow.matchResultApproval.fixture, {
      'result.verified': true,
      isVerified: true,
      verifiedBy: approverId,
      verifiedAt: new Date()
    });

    // Notify referee
    await NotificationService.sendAssignmentChange(
      workflow.matchResultApproval.submittedBy,
      workflow.matchResultApproval.fixture,
      'Your submitted result has been approved'
    );

    return workflow;
  }

  static async rejectMatchResult(workflowId, rejectorId, reason) {
    const workflow = await Workflow.findById(workflowId);

    if (!workflow || workflow.type !== 'match_result_approval') {
      throw new Error('Invalid workflow');
    }

    workflow.status = 'rejected';
    workflow.matchResultApproval.rejectionReason = reason;
    workflow.addHistory('rejected', rejectorId, reason);
    await workflow.save();

    // Notify referee
    await NotificationService.sendAssignmentChange(
      workflow.matchResultApproval.submittedBy,
      workflow.matchResultApproval.fixture,
      `Result rejected: ${reason}`
    );

    return workflow;
  }

  /**
   * Player Transfer Workflow
   * TEAM_MANAGER requests → LEAGUE_ADMIN approves/rejects
   */
  static async createPlayerTransfer(playerId, playerName, fromTeamId, toTeamId, transferFee, requestedBy) {
    const toTeam = await Team.findById(toTeamId).populate('league');
    const fromTeam = fromTeamId ? await Team.findById(fromTeamId) : null;

    if (!toTeam) {
      throw new Error('Destination team not found');
    }

    // Find league admins
    const leagueAdmins = await User.find({
      role: { $gte: 60 },
      'leagues.league': toTeam.league._id
    }).limit(1);

    const workflow = await Workflow.create({
      type: 'player_transfer',
      status: 'pending',
      initiator: requestedBy,
      currentApprover: leagueAdmins[0]?._id,
      playerTransfer: {
        player: playerId,
        playerName,
        fromTeam: fromTeamId,
        toTeam: toTeamId,
        transferFee,
        requestedBy
      },
      priority: 'medium'
    });

    workflow.addHistory('created', requestedBy, 'Player transfer requested');
    await workflow.save();

    // Notify league admins
    await NotificationService.sendLeagueIssue(
      toTeam.league._id,
      `Player transfer request: ${playerName}`,
      'medium',
      {
        action: {
          label: 'Review Transfer',
          url: `/workflows/${workflow._id}`
        }
      }
    );

    return workflow;
  }

  static async approvePlayerTransfer(workflowId, approverId, comment = '') {
    const workflow = await Workflow.findById(workflowId);

    if (!workflow || workflow.type !== 'player_transfer') {
      throw new Error('Invalid workflow');
    }

    workflow.status = 'approved';
    workflow.playerTransfer.approvedBy = approverId;
    workflow.playerTransfer.approvedAt = new Date();
    workflow.playerTransfer.effectiveDate = new Date();
    workflow.addHistory('approved', approverId, comment || 'Transfer approved');
    await workflow.save();

    // Remove player from old team if exists
    if (workflow.playerTransfer.fromTeam) {
      await Team.findByIdAndUpdate(workflow.playerTransfer.fromTeam, {
        $pull: { players: { _id: workflow.playerTransfer.player } }
      });
    }

    // Add player to new team
    const toTeam = await Team.findById(workflow.playerTransfer.toTeam);
    const playerExists = toTeam.players.some(p => p._id.toString() === workflow.playerTransfer.player.toString());
    
    if (!playerExists) {
      toTeam.players.push({
        _id: workflow.playerTransfer.player,
        name: workflow.playerTransfer.playerName,
        position: 'Forward',
        number: toTeam.players.length + 1
      });
      await toTeam.save();
    }

    // Notify team manager
    await NotificationService.sendPlayerUpdate(
      workflow.playerTransfer.toTeam,
      `Player transfer approved: ${workflow.playerTransfer.playerName}`,
      workflow.playerTransfer.player
    );

    return workflow;
  }

  static async rejectPlayerTransfer(workflowId, rejectorId, reason) {
    const workflow = await Workflow.findById(workflowId);

    if (!workflow || workflow.type !== 'player_transfer') {
      throw new Error('Invalid workflow');
    }

    workflow.status = 'rejected';
    workflow.playerTransfer.rejectionReason = reason;
    workflow.addHistory('rejected', rejectorId, reason);
    await workflow.save();

    // Notify team manager
    await NotificationService.sendPlayerUpdate(
      workflow.playerTransfer.toTeam,
      `Player transfer rejected: ${reason}`,
      workflow.playerTransfer.player
    );

    return workflow;
  }

  /**
   * Get workflows for user
   */
  static async getWorkflowsForUser(userId, userRole) {
    const query = {
      $or: [
        { initiator: userId },
        { currentApprover: userId }
      ]
    };

    // League admins can see all workflows in their leagues
    if (userRole >= 60) {
      const user = await User.findById(userId);
      const leagueIds = user.leagues.map(l => l.league);
      
      query.$or.push(
        { 'refereeAssignment.fixture': { $in: await Fixture.find({ league: { $in: leagueIds } }).distinct('_id') } },
        { 'playerTransfer.toTeam': { $in: await Team.find({ league: { $in: leagueIds } }).distinct('_id') } }
      );
    }

    return await Workflow.find(query)
      .populate('initiator currentApprover')
      .populate('refereeAssignment.fixture refereeAssignment.referee')
      .populate('matchResultApproval.fixture')
      .populate('playerTransfer.fromTeam playerTransfer.toTeam')
      .sort({ createdAt: -1 });
  }
}

module.exports = WorkflowService;
