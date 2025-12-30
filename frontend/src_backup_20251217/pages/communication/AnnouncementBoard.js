import React, { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import api from '../../services/api';
import './AnnouncementBoard.css';

const AnnouncementBoard = () => {
  const { user } = useSelector(state => state.auth);
  const [announcements, setAnnouncements] = useState([]);
  const [selectedAnnouncement, setSelectedAnnouncement] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [filters, setFilters] = useState({
    category: '',
    league: ''
  });

  const canCreateAnnouncement = user?.role >= 60; // League Manager+

  useEffect(() => {
    fetchAnnouncements();
  }, [filters]);

  const fetchAnnouncements = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (filters.category) params.append('category', filters.category);
      if (filters.league) params.append('league', filters.league);

      const response = await api.get(`/communication/announcements?${params}`);
      setAnnouncements(response.data.data);
    } catch (error) {
      console.error('Error fetching announcements:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAnnouncementClick = async (announcement) => {
    try {
      const response = await api.get(`/communication/announcements/${announcement._id}`);
      setSelectedAnnouncement(response.data.data);
    } catch (error) {
      console.error('Error fetching announcement:', error);
    }
  };

  const handleReaction = async (announcementId, type) => {
    try {
      await api.post(`/communication/announcements/${announcementId}/reactions`, { type });
      fetchAnnouncements();
      if (selectedAnnouncement?._id === announcementId) {
        handleAnnouncementClick({ _id: announcementId });
      }
    } catch (error) {
      console.error('Error adding reaction:', error);
    }
  };

  const handleComment = async (announcementId, text) => {
    try {
      await api.post(`/communication/announcements/${announcementId}/comments`, { text });
      handleAnnouncementClick({ _id: announcementId });
    } catch (error) {
      console.error('Error adding comment:', error);
    }
  };

  const getPriorityIcon = (priority) => {
    const icons = {
      urgent: 'fa-exclamation-circle text-danger',
      high: 'fa-exclamation-triangle text-warning',
      normal: 'fa-info-circle text-info',
      low: 'fa-circle text-secondary'
    };
    return icons[priority] || icons.normal;
  };

  const getCategoryIcon = (category) => {
    const icons = {
      general: 'fa-bullhorn',
      schedule: 'fa-calendar',
      rules: 'fa-gavel',
      emergency: 'fa-exclamation-triangle',
      maintenance: 'fa-tools',
      event: 'fa-star'
    };
    return icons[category] || icons.general;
  };

  return (
    <div className="announcement-board">
      <div className="announcement-header">
        <h2>Announcement Board</h2>
        {canCreateAnnouncement && (
          <button className="btn btn-primary" onClick={() => setShowCreate(true)}>
            <i className="fas fa-plus"></i> New Announcement
          </button>
        )}
      </div>

      <div className="announcement-filters">
        <select
          value={filters.category}
          onChange={(e) => setFilters({ ...filters, category: e.target.value })}
        >
          <option value="">All Categories</option>
          <option value="general">General</option>
          <option value="schedule">Schedule</option>
          <option value="rules">Rules</option>
          <option value="emergency">Emergency</option>
          <option value="maintenance">Maintenance</option>
          <option value="event">Event</option>
        </select>
      </div>

      <div className="announcement-content">
        <div className="announcement-list">
          {loading ? (
            <div className="loading">Loading announcements...</div>
          ) : announcements.length === 0 ? (
            <div className="no-announcements">No announcements found</div>
          ) : (
            announcements.map(announcement => (
              <div
                key={announcement._id}
                className={`announcement-card ${announcement.isPinned ? 'pinned' : ''} ${selectedAnnouncement?._id === announcement._id ? 'selected' : ''}`}
                onClick={() => handleAnnouncementClick(announcement)}
              >
                {announcement.isPinned && (
                  <div className="pinned-badge">
                    <i className="fas fa-thumbtack"></i> Pinned
                  </div>
                )}

                <div className="announcement-card-header">
                  <div className="announcement-meta">
                    <i className={`fas ${getCategoryIcon(announcement.category)}`}></i>
                    <span className="category">{announcement.category}</span>
                    <i className={`fas ${getPriorityIcon(announcement.priority)}`}></i>
                  </div>
                  <div className="announcement-date">
                    {new Date(announcement.publishAt).toLocaleDateString()}
                  </div>
                </div>

                <h3 className="announcement-title">{announcement.title}</h3>
                
                <div className="announcement-preview">
                  {announcement.content.substring(0, 150)}...
                </div>

                <div className="announcement-footer">
                  <div className="author">
                    <i className="fas fa-user"></i> {announcement.author.name}
                  </div>
                  <div className="stats">
                    <span><i className="fas fa-eye"></i> {announcement.views?.length || 0}</span>
                    <span><i className="fas fa-comment"></i> {announcement.comments?.length || 0}</span>
                    <span><i className="fas fa-thumbs-up"></i> {announcement.reactions?.length || 0}</span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="announcement-detail">
          {selectedAnnouncement ? (
            <AnnouncementDetail
              announcement={selectedAnnouncement}
              onReaction={handleReaction}
              onComment={handleComment}
            />
          ) : (
            <div className="no-selection">
              Select an announcement to view
            </div>
          )}
        </div>
      </div>

      {showCreate && (
        <CreateAnnouncement
          onClose={() => setShowCreate(false)}
          onCreated={() => {
            setShowCreate(false);
            fetchAnnouncements();
          }}
        />
      )}
    </div>
  );
};

const AnnouncementDetail = ({ announcement, onReaction, onComment }) => {
  const { user } = useSelector(state => state.auth);
  const [commentText, setCommentText] = useState('');

  const handleSubmitComment = (e) => {
    e.preventDefault();
    if (commentText.trim()) {
      onComment(announcement._id, commentText);
      setCommentText('');
    }
  };

  const userReaction = announcement.reactions?.find(r => r.user._id === user._id);

  return (
    <div className="announcement-detail-content">
      <div className="detail-header">
        <h2>{announcement.title}</h2>
        <div className="detail-meta">
          <span className="category-badge">
            <i className={`fas ${announcement.category === 'emergency' ? 'fa-exclamation-triangle' : 'fa-tag'}`}></i>
            {announcement.category}
          </span>
          <span className="priority-badge priority-{announcement.priority}">
            {announcement.priority}
          </span>
        </div>
      </div>

      <div className="detail-info">
        <div className="info-item">
          <i className="fas fa-user"></i>
          <span>{announcement.author.name}</span>
        </div>
        <div className="info-item">
          <i className="fas fa-calendar"></i>
          <span>{new Date(announcement.publishAt).toLocaleString()}</span>
        </div>
        {announcement.expiresAt && (
          <div className="info-item">
            <i className="fas fa-clock"></i>
            <span>Expires: {new Date(announcement.expiresAt).toLocaleString()}</span>
          </div>
        )}
      </div>

      <div className="detail-content">
        {announcement.content}
      </div>

      {announcement.attachments && announcement.attachments.length > 0 && (
        <div className="detail-attachments">
          <h4>Attachments</h4>
          {announcement.attachments.map((attachment, index) => (
            <div key={index} className="attachment-item">
              <i className="fas fa-paperclip"></i>
              <a href={attachment.url} target="_blank" rel="noopener noreferrer">
                {attachment.filename}
              </a>
            </div>
          ))}
        </div>
      )}

      <div className="detail-reactions">
        <button
          className={`reaction-btn ${userReaction?.type === 'like' ? 'active' : ''}`}
          onClick={() => onReaction(announcement._id, 'like')}
        >
          <i className="fas fa-thumbs-up"></i>
          {announcement.reactions?.filter(r => r.type === 'like').length || 0}
        </button>
        <button
          className={`reaction-btn ${userReaction?.type === 'important' ? 'active' : ''}`}
          onClick={() => onReaction(announcement._id, 'important')}
        >
          <i className="fas fa-star"></i>
          {announcement.reactions?.filter(r => r.type === 'important').length || 0}
        </button>
        <button
          className={`reaction-btn ${userReaction?.type === 'acknowledge' ? 'active' : ''}`}
          onClick={() => onReaction(announcement._id, 'acknowledge')}
        >
          <i className="fas fa-check"></i>
          {announcement.reactions?.filter(r => r.type === 'acknowledge').length || 0}
        </button>
      </div>

      <div className="detail-comments">
        <h4>Comments ({announcement.comments?.length || 0})</h4>
        
        <form onSubmit={handleSubmitComment} className="comment-form">
          <textarea
            value={commentText}
            onChange={(e) => setCommentText(e.target.value)}
            placeholder="Add a comment..."
            rows="3"
          />
          <button type="submit" className="btn btn-primary">Post Comment</button>
        </form>

        <div className="comments-list">
          {announcement.comments?.map((comment, index) => (
            <div key={index} className="comment-item">
              <div className="comment-header">
                <strong>{comment.user.name}</strong>
                <span className="comment-date">
                  {new Date(comment.createdAt).toLocaleString()}
                </span>
              </div>
              <div className="comment-text">{comment.text}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

const CreateAnnouncement = ({ onClose, onCreated }) => {
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    category: 'general',
    priority: 'normal',
    isPinned: false,
    isPublic: false,
    expiresAt: ''
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      await api.post('/communication/announcements', formData);
      onCreated();
    } catch (error) {
      console.error('Error creating announcement:', error);
      alert('Failed to create announcement');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content create-announcement-modal">
        <div className="modal-header">
          <h3>Create Announcement</h3>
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
                <option value="general">General</option>
                <option value="schedule">Schedule</option>
                <option value="rules">Rules</option>
                <option value="emergency">Emergency</option>
                <option value="maintenance">Maintenance</option>
                <option value="event">Event</option>
              </select>
            </div>

            <div className="form-group">
              <label>Priority:</label>
              <select
                value={formData.priority}
                onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
              >
                <option value="low">Low</option>
                <option value="normal">Normal</option>
                <option value="high">High</option>
                <option value="urgent">Urgent</option>
              </select>
            </div>
          </div>

          <div className="form-group">
            <label>Content:</label>
            <textarea
              value={formData.content}
              onChange={(e) => setFormData({ ...formData, content: e.target.value })}
              rows="10"
              required
            />
          </div>

          <div className="form-group">
            <label>Expires At (optional):</label>
            <input
              type="datetime-local"
              value={formData.expiresAt}
              onChange={(e) => setFormData({ ...formData, expiresAt: e.target.value })}
            />
          </div>

          <div className="form-group checkbox-group">
            <label>
              <input
                type="checkbox"
                checked={formData.isPinned}
                onChange={(e) => setFormData({ ...formData, isPinned: e.target.checked })}
              />
              Pin to top
            </label>
          </div>

          <div className="form-group checkbox-group">
            <label>
              <input
                type="checkbox"
                checked={formData.isPublic}
                onChange={(e) => setFormData({ ...formData, isPublic: e.target.checked })}
              />
              Public (visible to all)
            </label>
          </div>

          <div className="modal-actions">
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Creating...' : 'Create Announcement'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AnnouncementBoard;
