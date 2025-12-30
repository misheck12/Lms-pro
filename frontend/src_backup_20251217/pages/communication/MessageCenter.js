import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import './MessageCenter.css';

const MessageCenter = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('inbox');
  const [messages, setMessages] = useState([]);
  const [selectedMessage, setSelectedMessage] = useState(null);
  const [loading, setLoading] = useState(true);
  const [unreadCount, setUnreadCount] = useState(0);
  const [showCompose, setShowCompose] = useState(false);
  const [replyTo, setReplyTo] = useState(null);

  useEffect(() => {
    fetchMessages();
    fetchUnreadCount();
  }, [activeTab]);

  const fetchMessages = async () => {
    try {
      setLoading(true);
      const endpoint = activeTab === 'inbox' ? '/communication/messages/inbox' : '/communication/messages/sent';
      const response = await api.get(endpoint);
      setMessages(response.data.data);
    } catch (error) {
      console.error('Error fetching messages:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchUnreadCount = async () => {
    try {
      const response = await api.get('/communication/messages/unread-count');
      setUnreadCount(response.data.data.unreadCount);
    } catch (error) {
      console.error('Error fetching unread count:', error);
    }
  };

  const handleMessageClick = async (message) => {
    try {
      const response = await api.get(`/communication/messages/${message._id}`);
      setSelectedMessage(response.data.data);
      
      if (activeTab === 'inbox' && !message.recipients.find(r => r.user._id === user._id)?.read) {
        fetchUnreadCount();
        fetchMessages();
      }
    } catch (error) {
      console.error('Error fetching message:', error);
    }
  };

  const handleReply = (message) => {
    setReplyTo(message);
    setShowCompose(true);
  };

  const handleDelete = async (messageId) => {
    if (window.confirm('Are you sure you want to delete this message?')) {
      try {
        await api.delete(`/communication/messages/${messageId}`);
        fetchMessages();
        setSelectedMessage(null);
      } catch (error) {
        console.error('Error deleting message:', error);
      }
    }
  };

  const getPriorityBadge = (priority) => {
    const badges = {
      urgent: 'badge-danger',
      high: 'badge-warning',
      normal: 'badge-info',
      low: 'badge-secondary'
    };
    return badges[priority] || 'badge-secondary';
  };

  return (
    <div className="message-center">
      <div className="message-header">
        <h2>Message Center</h2>
        <button className="btn btn-primary" onClick={() => setShowCompose(true)}>
          <i className="fas fa-plus"></i> New Message
        </button>
      </div>

      <div className="message-tabs">
        <button
          className={`tab ${activeTab === 'inbox' ? 'active' : ''}`}
          onClick={() => setActiveTab('inbox')}
        >
          <i className="fas fa-inbox"></i> Inbox
          {unreadCount > 0 && <span className="badge">{unreadCount}</span>}
        </button>
        <button
          className={`tab ${activeTab === 'sent' ? 'active' : ''}`}
          onClick={() => setActiveTab('sent')}
        >
          <i className="fas fa-paper-plane"></i> Sent
        </button>
      </div>

      <div className="message-content">
        <div className="message-list">
          {loading ? (
            <div className="loading">Loading messages...</div>
          ) : messages.length === 0 ? (
            <div className="no-messages">No messages found</div>
          ) : (
            messages.map(message => {
              const isUnread = activeTab === 'inbox' && 
                !message.recipients.find(r => r.user._id === user._id)?.read;
              
              return (
                <div
                  key={message._id}
                  className={`message-item ${isUnread ? 'unread' : ''} ${selectedMessage?._id === message._id ? 'selected' : ''}`}
                  onClick={() => handleMessageClick(message)}
                >
                  <div className="message-item-header">
                    <div className="message-sender">
                      {activeTab === 'inbox' ? message.sender.name : 
                        message.recipients.map(r => r.user.name).join(', ')}
                    </div>
                    <div className="message-date">
                      {new Date(message.createdAt).toLocaleDateString()}
                    </div>
                  </div>
                  <div className="message-subject">
                    {message.priority !== 'normal' && (
                      <span className={`badge ${getPriorityBadge(message.priority)}`}>
                        {message.priority}
                      </span>
                    )}
                    {message.subject}
                  </div>
                  <div className="message-preview">
                    {message.body.substring(0, 100)}...
                  </div>
                </div>
              );
            })
          )}
        </div>

        <div className="message-detail">
          {selectedMessage ? (
            <>
              <div className="message-detail-header">
                <h3>{selectedMessage.subject}</h3>
                <div className="message-actions">
                  {activeTab === 'inbox' && (
                    <button className="btn btn-sm btn-primary" onClick={() => handleReply(selectedMessage)}>
                      <i className="fas fa-reply"></i> Reply
                    </button>
                  )}
                  {activeTab === 'sent' && (
                    <button className="btn btn-sm btn-danger" onClick={() => handleDelete(selectedMessage._id)}>
                      <i className="fas fa-trash"></i> Delete
                    </button>
                  )}
                </div>
              </div>

              <div className="message-meta">
                <div className="meta-item">
                  <strong>From:</strong> {selectedMessage.sender.name} ({selectedMessage.sender.email})
                </div>
                <div className="meta-item">
                  <strong>To:</strong> {selectedMessage.recipients.map(r => r.user.name).join(', ')}
                </div>
                <div className="meta-item">
                  <strong>Date:</strong> {new Date(selectedMessage.createdAt).toLocaleString()}
                </div>
                {selectedMessage.priority !== 'normal' && (
                  <div className="meta-item">
                    <strong>Priority:</strong>
                    <span className={`badge ${getPriorityBadge(selectedMessage.priority)}`}>
                      {selectedMessage.priority}
                    </span>
                  </div>
                )}
              </div>

              <div className="message-body">
                {selectedMessage.body}
              </div>

              {selectedMessage.attachments && selectedMessage.attachments.length > 0 && (
                <div className="message-attachments">
                  <h4>Attachments</h4>
                  {selectedMessage.attachments.map((attachment, index) => (
                    <div key={index} className="attachment-item">
                      <i className="fas fa-paperclip"></i>
                      <a href={attachment.url} target="_blank" rel="noopener noreferrer">
                        {attachment.filename}
                      </a>
                    </div>
                  ))}
                </div>
              )}
            </>
          ) : (
            <div className="no-selection">
              Select a message to view
            </div>
          )}
        </div>
      </div>

      {showCompose && (
        <ComposeMessage
          onClose={() => {
            setShowCompose(false);
            setReplyTo(null);
          }}
          onSent={() => {
            setShowCompose(false);
            setReplyTo(null);
            fetchMessages();
          }}
          replyTo={replyTo}
        />
      )}
    </div>
  );
};

const ComposeMessage = ({ onClose, onSent, replyTo }) => {
  const [formData, setFormData] = useState({
    recipients: [],
    subject: replyTo ? `Re: ${replyTo.subject}` : '',
    body: '',
    priority: 'normal'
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
      if (replyTo) {
        await api.post(`/communication/messages/${replyTo._id}/reply`, {
          body: formData.body
        });
      } else {
        await api.post('/communication/messages', {
          ...formData,
          type: 'direct'
        });
      }
      onSent();
    } catch (error) {
      console.error('Error sending message:', error);
      alert('Failed to send message');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content compose-modal">
        <div className="modal-header">
          <h3>{replyTo ? 'Reply to Message' : 'New Message'}</h3>
          <button className="close-btn" onClick={onClose}>&times;</button>
        </div>

        <form onSubmit={handleSubmit}>
          {!replyTo && (
            <div className="form-group">
              <label>To:</label>
              <select
                multiple
                value={formData.recipients}
                onChange={(e) => setFormData({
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
          )}

          {!replyTo && (
            <div className="form-group">
              <label>Subject:</label>
              <input
                type="text"
                value={formData.subject}
                onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                required
              />
            </div>
          )}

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

          <div className="form-group">
            <label>Message:</label>
            <textarea
              value={formData.body}
              onChange={(e) => setFormData({ ...formData, body: e.target.value })}
              rows="10"
              required
            />
          </div>

          <div className="modal-actions">
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Sending...' : 'Send Message'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default MessageCenter;
