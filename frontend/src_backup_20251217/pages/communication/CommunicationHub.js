import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import './CommunicationHub.css';

const CommunicationHub = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    unreadMessages: 0,
    activeAnnouncements: 0,
    openIssues: 0,
    recentActivity: []
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      setLoading(true);
      const [messagesRes, announcementsRes, issuesRes] = await Promise.all([
        api.get('/communication/messages/unread-count'),
        api.get('/communication/announcements?limit=5'),
        api.get('/issues?status=open&limit=5')
      ]);

      setStats({
        unreadMessages: messagesRes.data.data.unreadCount || 0,
        activeAnnouncements: announcementsRes.data.data.length || 0,
        openIssues: issuesRes.data.data.length || 0,
        recentActivity: []
      });
    } catch (error) {
      console.error('Error fetching communication stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const communicationModules = [
    {
      id: 'messages',
      title: 'Message Center',
      description: 'Send and receive direct messages',
      icon: 'fa-envelope',
      path: '/communication/messages',
      badge: stats.unreadMessages,
      color: 'primary'
    },
    {
      id: 'announcements',
      title: 'Announcements',
      description: 'View league announcements and updates',
      icon: 'fa-bullhorn',
      path: '/communication/announcements',
      badge: stats.activeAnnouncements,
      color: 'info'
    },
    {
      id: 'issues',
      title: 'Issue Tracker',
      description: 'Report and track issues',
      icon: 'fa-exclamation-circle',
      path: '/communication/issues',
      badge: stats.openIssues,
      color: 'warning'
    }
  ];

  return (
    <div className="communication-hub">
      <div className="hub-header">
        <h1>Communication Hub</h1>
        <p>Manage all your league communications in one place</p>
      </div>

      {loading ? (
        <div className="loading">Loading communication hub...</div>
      ) : (
        <>
          <div className="hub-modules">
            {communicationModules.map(module => (
              <div
                key={module.id}
                className={`module-card module-${module.color}`}
                onClick={() => navigate(module.path)}
              >
                <div className="module-icon">
                  <i className={`fas ${module.icon}`}></i>
                  {module.badge > 0 && (
                    <span className="module-badge">{module.badge}</span>
                  )}
                </div>
                <div className="module-content">
                  <h3>{module.title}</h3>
                  <p>{module.description}</p>
                </div>
                <div className="module-arrow">
                  <i className="fas fa-arrow-right"></i>
                </div>
              </div>
            ))}
          </div>

          <div className="hub-quick-actions">
            <h3>Quick Actions</h3>
            <div className="quick-actions-grid">
              <button
                className="quick-action-btn"
                onClick={() => navigate('/communication/messages?compose=true')}
              >
                <i className="fas fa-paper-plane"></i>
                <span>Send Message</span>
              </button>
              <button
                className="quick-action-btn"
                onClick={() => navigate('/communication/issues?create=true')}
              >
                <i className="fas fa-flag"></i>
                <span>Report Issue</span>
              </button>
              {user?.role >= 60 && (
                <button
                  className="quick-action-btn"
                  onClick={() => navigate('/communication/announcements?create=true')}
                >
                  <i className="fas fa-megaphone"></i>
                  <span>Create Announcement</span>
                </button>
              )}
            </div>
          </div>

          <div className="hub-overview">
            <h3>Communication Overview</h3>
            <div className="overview-stats">
              <div className="stat-item">
                <div className="stat-icon primary">
                  <i className="fas fa-envelope"></i>
                </div>
                <div className="stat-details">
                  <div className="stat-value">{stats.unreadMessages}</div>
                  <div className="stat-label">Unread Messages</div>
                </div>
              </div>
              <div className="stat-item">
                <div className="stat-icon info">
                  <i className="fas fa-bullhorn"></i>
                </div>
                <div className="stat-details">
                  <div className="stat-value">{stats.activeAnnouncements}</div>
                  <div className="stat-label">Active Announcements</div>
                </div>
              </div>
              <div className="stat-item">
                <div className="stat-icon warning">
                  <i className="fas fa-exclamation-circle"></i>
                </div>
                <div className="stat-details">
                  <div className="stat-value">{stats.openIssues}</div>
                  <div className="stat-label">Open Issues</div>
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default CommunicationHub;
