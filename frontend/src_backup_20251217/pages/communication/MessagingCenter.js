import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import './MessagingCenter.css';

const MessagingCenter = () => {
  const { user } = useAuth();
  const [messages, setMessages] = useState([]);
  const [selectedMessage, setSelectedMessage] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showCompose, setShowCompose] = useState(false);
  const [filter, setFilter] = useState('all');
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    fetchMessages();
    fetchUnreadCount();
  }, [filter]);

  const fetchMessages = async () => {
    try {
      setLoading(true);
      const params = {};
      if (filter === 'unread') params.unreadOnly = true;
      if (filter === 'sent') params.sender = user._id;

      const response = await api.get('/communication/messages', { params });
      setMessages(response.data.data);
    } catch (error) {
      console.error('Error fetching messages:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchUnreadCount = async () => {
    try {
      const response = await api.get('/communication/messages/unread/count');
      setUnreadCount(response.data.data.count);
    } catch (error) {
      console.error('Error fetching unread count:', error);
    }
  };

  const handleMessageClick = async (message) => {
    setSelectedMessage(message);
    
    // Mark as read
    if (!message.recipients.find(r => r.user._id === user._id)?.read) {
      try {
        await api.put(`/communication/messages/${message._id}/read`);
        fetchMessages();
        fetchUnreadCount();
      } catch (error) {
        console.error('Error marking message as read:', error);
      }
    }
  };

  const handleDeleteMessage = async (messageId) => {
    if (!window.confirm('Are you sure you want to delete this message?')) return;

    try {
      await api.delete(`/communication/messages/${messageId}`);
      setSelectedMessage(null);
      fetchMessages();
    } catch (error) {
      console.error('Error deleting message:', error);
    }
  };

  const getPriorityBadge = (priority) => {
    const badges = {
      urgent: { class: 'badge-urgent', label: 'Urgent' },
      high: { class: 'badge-high', label: 'High' },
      normal: { class: 'badge-normal', label: 'Normal' },
      low: { class: 'badge-low', label: 'Low' }
    };
    return badges[priority] || badges.normal;
  };

  const isUnread = (message) => {
    const recipient = message.recipients.find(r => r.user._id === user._id);
    return recipient && !recipient.read;
  };

  return (
    <div className="messaging-center">
      <div className="messaging-header">
        <h1>Messages</h1>
        <button className="btn-primary" onClick={() => setShowCompose(true)}>
          <i className="fas fa-plus"></i> New Message
        </button>
      </div>

      <div className="messaging-container">
        {/* Sidebar */}
        <div className="messaging-sidebar">
          <div className="message-filters">
            <button
              className={filter === 'all' ? 'active' : ''}
              onClick={() => setFilter('all')}
            >
              <i className="fas fa-inbox"></i> All Messages
            </button>
            <button
              className={filter === 'unread' ? 'active' : ''}
              onClick={() => setFilter('unread')}
            >
              <i className="fas fa-envelope"></i> Unread
              {unreadCount > 0 && <span className="badge">{unreadCount}</span>}
            </button>
            <button
              className={filter === 'sent' ? 'active' : ''}
              onClick={() => setFilter('sent')}
            >
              <i className="fas fa-paper-plane"></i> Sent
            </button>
          </div>

          {/* Message List */}
          <div className="message-list">
            {loading ? (
              <div className="loading">Loading messages...</div>
            ) : messages.length === 0 ? (
              <div className="no-messages">No messages found</div>
            ) : (
              messages.map(message => (
                <div
                  key={message._id}
                  className={`message-item ${isUnread(message) ? 'unread' : ''} ${
                    selectedMessage?._id === message._id ? 'active' : ''
                  }`}
                  onClick={() => handleMessageClick(message)}
                >
                  <div className="message-item-header">
                    <span className="message-sender">
                      {message.sender._id === user._id ? 'You' : message.sender.name}
                    </span>
                    <span className="message-date">
                      {new Date(message.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <div className="message-subject">
                    {message.subject}
                    {message.priority !== 'normal' && (
                      <span className={`priority-badge ${getPriorityBadge(message.priority).class}`}>
                        {getPriorityBadge(message.priority).label}
                      </span>
                    )}
                  </div>
                  <div className="message-preview">
                    {message.body.substring(0, 100)}...
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Message Detail */}
        <div className="message-detail">
          {selectedMessage ? (
            <MessageDetail
              message={selectedMessage}
              onDelete={handleDeleteMessage}
              onReply={() => setShowCompose(true)}
            />
          ) : (
            <div className="no-selection">
              <i className="fas fa-envelope-open-text"></i>
              <p>Select a message to read</p>
            </div>
          )}
        </div>
      </div>

      {/* Compose Modal */}
      {showCompose && (
        <ComposeMessage
          onClose={() => setShowCompose(false)}
          onSent={() => {
            setShowCompose(false);
            fetchMessages();
          }}
          replyTo={selectedMessage}
        />
      )}
    </div>
  );
};

const MessageDetail = ({ message, onDelete, onReply }) => {
  const { user } = useAuth();

  return (
    <div className="message-detail-content">
      <div className="message-detail-header">
        <div className="message-meta">
          <h2>{message.subject}</h2>
          <div className="message-info">
            <span className="sender">
              <strong>From:</strong> {message.sender.name} ({message.sender.email})
            </span>
            <span className="date">
              {new Date(message.createdAt).toLocaleString()}
            </span>
          </div>
          {message.recipients.length > 0 && (
            <div className="recipients">
              <strong>To:</strong>{' '}
              {message.recipients.map(r => r.user.name).join(', ')}
            </div>
          )}
        </div>
        <div className="message-actions">
          <button className="btn-secondary" onClick={onReply}>
            <i className="fas fa-reply"></i> Reply
          </button>
          {message.sender._id === user._id && (
            <button className="btn-danger" onClick={() => onDelete(message._id)}>
              <i className="fas fa-trash"></i> Delete
            </button>
          )}
        </div>
      </div>

      <div className="message-body">
        <p>{message.body}</p>
      </div>

      {message.attachments && message.attachments.length > 0 && (
        <div className="message-attachments">
          <h4>Attachments</h4>
          {message.attachments.map((attachment, index) => (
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
  );
};

const ComposeMessage = ({ onClose, onSent, replyTo }) => {
  const [formData, setFormData] = useState({
    subject: replyTo ? `Re: ${replyTo.subject}` : '',
    body: '',
    recipients: replyTo ? [replyTo.sender._id] : [],
    priority: 'normal',
    type: 'direct'
  });
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const response = await api.get('/users');
      setUsers(response.data.data);
    } catch (error) {
      console.error('Error fetching users:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      await api.post('/communication/messages', {
        ...formData,
        parentMessage: replyTo?._id
      });
      onSent();
    } catch (error) {
      console.error('Error sending message:', error);
      alert('Failed to send message');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h2>{replyTo ? 'Reply to Message' : 'New Message'}</h2>
          <button className="close-btn" onClick={onClose}>×</button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Recipients *</label>
            <select
              multiple
              value={formData.recipients}
              onChange={e => setFormData({
                ...formData,
                recipients: Array.from(e.target.selectedOptions, option => option.value)
              })}
              required
            >
              {users.map(user => (
                <option key={user._id} value={user._id}>
                  {user.name} ({user.email})
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label>Subject *</label>
            <input
              type="text"
              value={formData.subject}
              onChange={e => setFormData({ ...formData, subject: e.target.value })}
              required
            />
          </div>

          <div className="form-group">
            <label>Priority</label>
            <select
              value={formData.priority}
              onChange={e => setFormData({ ...formData, priority: e.target.value })}
            >
              <option value="low">Low</option>
              <option value="normal">Normal</option>
              <option value="high">High</option>
              <option value="urgent">Urgent</option>
            </select>
          </div>

          <div className="form-group">
            <label>Message *</label>
            <textarea
              value={formData.body}
              onChange={e => setFormData({ ...formData, body: e.target.value })}
              rows="10"
              required
            />
          </div>

          <div className="modal-actions">
            <button type="button" className="btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn-primary" disabled={loading}>
              {loading ? 'Sending...' : 'Send Message'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default MessagingCenter;
