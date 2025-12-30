import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import './IssueTracker.css';

const IssueTracker = () => {
  const { user } = useAuth();
  const [issues, setIssues] = useState([]);
  const [selectedIssue, setSelectedIssue] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [stats, setStats] = useState(null);
  const [filters, setFilters] = useState({
    status: '',
    priority: '',
    category: '',
    assignedTo: ''
  });

  useEffect(() => {
    fetchIssues();
    fetchStats();
  }, [filters]);

  const fetchIssues = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      Object.keys(filters).forEach(key => {
        if (filters[key]) params.append(key, filters[key]);
      });

      const response = await api.get(`/issues?${params}`);
      setIssues(response.data.data);
    } catch (error) {
      console.error('Error fetching issues:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await api.get('/issues/stats');
      setStats(response.data.data);
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  const handleIssueClick = async (issue) => {
    try {
      const response = await api.get(`/issues/${issue._id}`);
      setSelectedIssue(response.data.data);
    } catch (error) {
      console.error('Error fetching issue:', error);
    }
  };

  const handleStatusUpdate = async (issueId, status, resolution = null) => {
    try {
      await api.put(`/issues/${issueId}/status`, { status, resolution });
      fetchIssues();
      fetchStats();
      if (selectedIssue?._id === issueId) {
        handleIssueClick({ _id: issueId });
      }
    } catch (error) {
      console.error('Error updating status:', error);
    }
  };

  const handleAddComment = async (issueId, text) => {
    try {
      await api.post(`/issues/${issueId}/comments`, { text });
      handleIssueClick({ _id: issueId });
    } catch (error) {
      console.error('Error adding comment:', error);
    }
  };

  const handleToggleWatcher = async (issueId) => {
    try {
      await api.put(`/issues/${issueId}/watchers`);
      handleIssueClick({ _id: issueId });
    } catch (error) {
      console.error('Error toggling watcher:', error);
    }
  };

  const getPriorityColor = (priority) => {
    const colors = {
      critical: 'danger',
      high: 'warning',
      medium: 'info',
      low: 'secondary'
    };
    return colors[priority] || 'secondary';
  };

  const getStatusColor = (status) => {
    const colors = {
      open: 'primary',
      in_progress: 'info',
      pending: 'warning',
      resolved: 'success',
      closed: 'secondary',
      rejected: 'danger'
    };
    return colors[status] || 'secondary';
  };

  return (
    <div className="issue-tracker">
      <div className="issue-header">
        <h2>Issue Tracker</h2>
        <button className="btn btn-primary" onClick={() => setShowCreate(true)}>
          <i className="fas fa-plus"></i> Report Issue
        </button>
      </div>

      {stats && (
        <div className="issue-stats">
          <div className="stat-card">
            <div className="stat-value">{stats.total?.[0]?.count || 0}</div>
            <div className="stat-label">Total Issues</div>
          </div>
          {stats.byStatus?.map(stat => (
            <div key={stat._id} className="stat-card">
              <div className="stat-value">{stat.count}</div>
              <div className="stat-label">{stat._id}</div>
            </div>
          ))}
        </div>
      )}

      <div className="issue-filters">
        <select
          value={filters.status}
          onChange={(e) => setFilters({ ...filters, status: e.target.value })}
        >
          <option value="">All Status</option>
          <option value="open">Open</option>
          <option value="in_progress">In Progress</option>
          <option value="pending">Pending</option>
          <option value="resolved">Resolved</option>
          <option value="closed">Closed</option>
        </select>

        <select
          value={filters.priority}
          onChange={(e) => setFilters({ ...filters, priority: e.target.value })}
        >
          <option value="">All Priorities</option>
          <option value="critical">Critical</option>
          <option value="high">High</option>
          <option value="medium">Medium</option>
          <option value="low">Low</option>
        </select>

        <select
          value={filters.category}
          onChange={(e) => setFilters({ ...filters, category: e.target.value })}
        >
          <option value="">All Categories</option>
          <option value="technical">Technical</option>
          <option value="scheduling">Scheduling</option>
          <option value="referee">Referee</option>
          <option value="player">Player</option>
          <option value="venue">Venue</option>
          <option value="equipment">Equipment</option>
          <option value="rules">Rules</option>
          <option value="conduct">Conduct</option>
          <option value="other">Other</option>
        </select>
      </div>

      <div className="issue-content">
        <div className="issue-list">
          {loading ? (
            <div className="loading">Loading issues...</div>
          ) : issues.length === 0 ? (
            <div className="no-issues">No issues found</div>
          ) : (
            issues.map(issue => (
              <div
                key={issue._id}
                className={`issue-card ${selectedIssue?._id === issue._id ? 'selected' : ''}`}
                onClick={() => handleIssueClick(issue)}
              >
                <div className="issue-card-header">
                  <span className="issue-number">{issue.issueNumber}</span>
                  <span className={`badge badge-${getStatusColor(issue.status)}`}>
                    {issue.status}
                  </span>
                  <span className={`badge badge-${getPriorityColor(issue.priority)}`}>
                    {issue.priority}
                  </span>
                </div>

                <h3 className="issue-title">{issue.title}</h3>

                <div className="issue-meta">
                  <span><i className="fas fa-tag"></i> {issue.category}</span>
                  <span><i className="fas fa-user"></i> {issue.reporter.name}</span>
                  <span><i className="fas fa-calendar"></i> {new Date(issue.createdAt).toLocaleDateString()}</span>
                </div>

                {issue.assignedTo && (
                  <div className="issue-assigned">
                    <i className="fas fa-user-check"></i> Assigned to {issue.assignedTo.name}
                  </div>
                )}
              </div>
            ))
          )}
        </div>

        <div className="issue-detail">
          {selectedIssue ? (
            <IssueDetail
              issue={selectedIssue}
              onStatusUpdate={handleStatusUpdate}
              onAddComment={handleAddComment}
              onToggleWatcher={handleToggleWatcher}
              currentUser={user}
            />
          ) : (
            <div className="no-selection">
              Select an issue to view details
            </div>
          )}
        </div>
      </div>

      {showCreate && (
        <CreateIssue
          onClose={() => setShowCreate(false)}
          onCreated={() => {
            setShowCreate(false);
            fetchIssues();
            fetchStats();
          }}
        />
      )}
    </div>
  );
};

const IssueDetail = ({ issue, onStatusUpdate, onAddComment, onToggleWatcher, currentUser }) => {
  const [commentText, setCommentText] = useState('');
  const [showResolve, setShowResolve] = useState(false);
  const [resolution, setResolution] = useState('');

  const handleSubmitComment = (e) => {
    e.preventDefault();
    if (commentText.trim()) {
      onAddComment(issue._id, commentText);
      setCommentText('');
    }
  };

  const handleResolve = () => {
    onStatusUpdate(issue._id, 'resolved', resolution);
    setShowResolve(false);
    setResolution('');
  };

  const isWatcher = issue.watchers?.some(w => w._id === currentUser._id);

  return (
    <div className="issue-detail-content">
      <div className="detail-header">
        <div>
          <span className="issue-number">{issue.issueNumber}</span>
          <h2>{issue.title}</h2>
        </div>
        <div className="detail-badges">
          <span className={`badge badge-${issue.status === 'open' ? 'primary' : 'success'}`}>
            {issue.status}
          </span>
          <span className={`badge badge-${issue.priority === 'critical' ? 'danger' : 'warning'}`}>
            {issue.priority}
          </span>
          <span className="badge badge-secondary">{issue.severity}</span>
        </div>
      </div>

      <div className="detail-actions">
        {issue.status === 'open' && (
          <button
            className="btn btn-sm btn-primary"
            onClick={() => onStatusUpdate(issue._id, 'in_progress')}
          >
            Start Working
          </button>
        )}
        {(issue.status === 'open' || issue.status === 'in_progress') && (
          <button
            className="btn btn-sm btn-success"
            onClick={() => setShowResolve(true)}
          >
            Resolve
          </button>
        )}
        <button
          className={`btn btn-sm ${isWatcher ? 'btn-warning' : 'btn-secondary'}`}
          onClick={() => onToggleWatcher(issue._id)}
        >
          <i className="fas fa-eye"></i> {isWatcher ? 'Unwatch' : 'Watch'}
        </button>
      </div>

      <div className="detail-info">
        <div className="info-section">
          <h4>Details</h4>
          <div className="info-grid">
            <div className="info-item">
              <label>Reporter:</label>
              <span>{issue.reporter.name}</span>
            </div>
            <div className="info-item">
              <label>Category:</label>
              <span>{issue.category}</span>
            </div>
            <div className="info-item">
              <label>Created:</label>
              <span>{new Date(issue.createdAt).toLocaleString()}</span>
            </div>
            {issue.assignedTo && (
              <div className="info-item">
                <label>Assigned To:</label>
                <span>{issue.assignedTo.name}</span>
              </div>
            )}
            {issue.dueDate && (
              <div className="info-item">
                <label>Due Date:</label>
                <span>{new Date(issue.dueDate).toLocaleDateString()}</span>
              </div>
            )}
            {issue.resolvedAt && (
              <div className="info-item">
                <label>Resolved:</label>
                <span>{new Date(issue.resolvedAt).toLocaleString()}</span>
              </div>
            )}
          </div>
        </div>

        <div className="info-section">
          <h4>Description</h4>
          <p>{issue.description}</p>
        </div>

        {issue.resolution && (
          <div className="info-section resolution">
            <h4>Resolution</h4>
            <p>{issue.resolution}</p>
            {issue.resolvedBy && (
              <small>Resolved by {issue.resolvedBy.name}</small>
            )}
          </div>
        )}

        {issue.tags && issue.tags.length > 0 && (
          <div className="info-section">
            <h4>Tags</h4>
            <div className="tags">
              {issue.tags.map((tag, index) => (
                <span key={index} className="tag">{tag}</span>
              ))}
            </div>
          </div>
        )}

        {issue.attachments && issue.attachments.length > 0 && (
          <div className="info-section">
            <h4>Attachments</h4>
            {issue.attachments.map((attachment, index) => (
              <div key={index} className="attachment-item">
                <i className="fas fa-paperclip"></i>
                <a href={attachment.url} target="_blank" rel="noopener noreferrer">
                  {attachment.filename}
                </a>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="detail-comments">
        <h4>Comments & Activity</h4>

        <form onSubmit={handleSubmitComment} className="comment-form">
          <textarea
            value={commentText}
            onChange={(e) => setCommentText(e.target.value)}
            placeholder="Add a comment..."
            rows="3"
          />
          <button type="submit" className="btn btn-primary">Add Comment</button>
        </form>

        <div className="activity-timeline">
          {issue.comments?.map((comment, index) => (
            <div key={`comment-${index}`} className="timeline-item comment">
              <div className="timeline-icon">
                <i className="fas fa-comment"></i>
              </div>
              <div className="timeline-content">
                <div className="timeline-header">
                  <strong>{comment.user.name}</strong>
                  <span className="timeline-date">
                    {new Date(comment.createdAt).toLocaleString()}
                  </span>
                </div>
                <div className="timeline-text">{comment.text}</div>
              </div>
            </div>
          ))}

          {issue.activities?.map((activity, index) => (
            <div key={`activity-${index}`} className="timeline-item activity">
              <div className="timeline-icon">
                <i className="fas fa-history"></i>
              </div>
              <div className="timeline-content">
                <div className="timeline-header">
                  <strong>{activity.user?.name || 'System'}</strong>
                  <span className="timeline-date">
                    {new Date(activity.timestamp).toLocaleString()}
                  </span>
                </div>
                <div className="timeline-text">{activity.details}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {showResolve && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h3>Resolve Issue</h3>
            <textarea
              value={resolution}
              onChange={(e) => setResolution(e.target.value)}
              placeholder="Describe the resolution..."
              rows="5"
            />
            <div className="modal-actions">
              <button className="btn btn-secondary" onClick={() => setShowResolve(false)}>
                Cancel
              </button>
              <button className="btn btn-success" onClick={handleResolve}>
                Resolve Issue
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const CreateIssue = ({ onClose, onCreated }) => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: 'technical',
    priority: 'medium',
    severity: 'moderate',
    tags: ''
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const data = {
        ...formData,
        tags: formData.tags.split(',').map(t => t.trim()).filter(t => t)
      };
      await api.post('/issues', data);
      onCreated();
    } catch (error) {
      console.error('Error creating issue:', error);
      alert('Failed to create issue');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content create-issue-modal">
        <div className="modal-header">
          <h3>Report New Issue</h3>
          <button className="close-btn" onClick={onClose}>&times;</button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Title:</label>
            <input
              type="text"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              required
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Category:</label>
              <select
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
              >
                <option value="technical">Technical</option>
                <option value="scheduling">Scheduling</option>
                <option value="referee">Referee</option>
                <option value="player">Player</option>
                <option value="venue">Venue</option>
                <option value="equipment">Equipment</option>
                <option value="rules">Rules</option>
                <option value="conduct">Conduct</option>
                <option value="other">Other</option>
              </select>
            </div>

            <div className="form-group">
              <label>Priority:</label>
              <select
                value={formData.priority}
                onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="critical">Critical</option>
              </select>
            </div>

            <div className="form-group">
              <label>Severity:</label>
              <select
                value={formData.severity}
                onChange={(e) => setFormData({ ...formData, severity: e.target.value })}
              >
                <option value="minor">Minor</option>
                <option value="moderate">Moderate</option>
                <option value="major">Major</option>
                <option value="blocker">Blocker</option>
              </select>
            </div>
          </div>

          <div className="form-group">
            <label>Description:</label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              rows="8"
              required
            />
          </div>

          <div className="form-group">
            <label>Tags (comma-separated):</label>
            <input
              type="text"
              value={formData.tags}
              onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
              placeholder="e.g., urgent, needs-review"
            />
          </div>

          <div className="modal-actions">
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Creating...' : 'Report Issue'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default IssueTracker;
