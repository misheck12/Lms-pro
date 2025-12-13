# Super Admin Quick Reference Guide

## 🚀 Quick Access

**URL**: `/superadmin`

**Required Role**: SUPERADMIN (100)

---

## 📋 Dashboard Sections

| Section | Purpose | Key Features |
|---------|---------|--------------|
| **Dashboard** | System overview | Metrics, health status, resource monitoring |
| **User Management** | Manage users | View, edit roles, activate/deactivate, delete |
| **Leagues** | Manage leagues | View, create, edit, delete leagues |
| **Reports** | System reports | Generate and view reports |
| **Announcements** | Communications | Create and manage announcements |
| **Audit Logs** | Security tracking | View all system actions and changes |
| **Settings** | System config | Feature flags, limits, email settings |
| **Backups** | Data protection | Create, view, download backups |
| **API Keys** | API access | Generate, manage, revoke API keys |

---

## 🔑 Common Tasks

### View System Health
1. Navigate to **Dashboard** tab
2. Check health status card (green = healthy)
3. Review metrics cards for issues
4. Click refresh icon to update

### Manage User Roles
1. Go to **User Management** tab
2. Search or filter for user
3. Click edit icon (pencil)
4. Select new role
5. Click "Update Role"

### Create Backup
1. Go to **Backups** tab
2. Click "Create Backup" button
3. Wait for confirmation
4. Backup appears in list

### Generate API Key
1. Go to **API Keys** tab
2. Click "Create API Key"
3. Enter name and select permissions
4. Click "Create"
5. **Copy key immediately** (won't be shown again)

### View Audit Logs
1. Go to **Audit Logs** tab
2. Use filters to narrow results:
   - Entity Type (user, league, team, etc.)
   - Status (success/failure)
   - Date range
3. Click "Filter" to apply

### Update System Settings
1. Go to **Settings** tab
2. Toggle switches or update values
3. Click "Save Settings"
4. Changes apply immediately

---

## 📊 Key Metrics Explained

### User Metrics
- **Total Users**: All registered users
- **Active Users**: Users with isActive = true
- **New Users**: Users created in time range
- **Growth**: Percentage increase

### League Metrics
- **Total Leagues**: All leagues in system
- **Active Leagues**: Currently active leagues
- **New Leagues**: Leagues created in time range

### Activity Metrics
- **Total Actions**: All logged actions
- **Failed Actions**: Actions that failed
- **Success Rate**: Percentage of successful actions

### System Resources
- **Database Size**: Total database storage used
- **Memory**: Heap and RSS memory usage
- **CPU**: User and system CPU time

---

## 🔒 Security Best Practices

### User Management
- ✅ Always verify user identity before role changes
- ✅ Document reason for account deactivation
- ✅ Review audit logs regularly
- ❌ Never change your own role
- ❌ Never deactivate your own account

### API Keys
- ✅ Use descriptive names
- ✅ Grant minimum required permissions
- ✅ Rotate keys regularly
- ✅ Revoke unused keys
- ❌ Never share API keys
- ❌ Never commit keys to version control

### Backups
- ✅ Create manual backups before major changes
- ✅ Test restore procedures regularly
- ✅ Store backups in multiple locations
- ✅ Verify backup integrity

### Audit Logs
- ✅ Review logs daily
- ✅ Investigate failed actions
- ✅ Monitor for suspicious activity
- ✅ Export logs for long-term storage

---

## 🎯 Keyboard Shortcuts

| Action | Shortcut |
|--------|----------|
| Search | Click search bar or `/` |
| Refresh | Click refresh icon |
| Navigate sections | Click sidebar items |

---

## 🐛 Troubleshooting

### Cannot Access Dashboard
- **Check**: User role is SUPERADMIN (100)
- **Check**: JWT token is valid
- **Check**: Backend is running
- **Solution**: Login again or contact system admin

### Metrics Not Loading
- **Check**: Database connection
- **Check**: API endpoint accessibility
- **Check**: Network connectivity
- **Solution**: Click refresh icon or reload page

### User Role Update Fails
- **Check**: Not trying to change own role
- **Check**: Target user exists
- **Check**: Role value is valid (0, 20, 30, 40, 60, 80, 100)
- **Solution**: Review audit logs for error details

### Backup Creation Fails
- **Check**: Disk space available
- **Check**: Database permissions
- **Check**: System resources
- **Solution**: Review backend logs

---

## 📞 Support

For issues or questions:
1. Check audit logs for error details
2. Review system health status
3. Check backend logs
4. Contact system administrator

---

## 🔄 Regular Maintenance Tasks

### Daily
- [ ] Check system health status
- [ ] Review failed actions in audit logs
- [ ] Monitor resource usage

### Weekly
- [ ] Review user activity
- [ ] Check backup status
- [ ] Review API key usage
- [ ] Update system settings if needed

### Monthly
- [ ] Rotate API keys
- [ ] Clean up inactive users
- [ ] Review and archive audit logs
- [ ] Test backup restore procedure
- [ ] Review system metrics trends

---

## 📈 Monitoring Alerts

Watch for these conditions:

| Condition | Threshold | Action |
|-----------|-----------|--------|
| Failed actions | >10% | Investigate immediately |
| Memory usage | >90% | Check for memory leaks |
| Database size | Growing rapidly | Review data retention |
| Inactive users | Many | Consider cleanup |
| API key usage | Unusual patterns | Check for abuse |

---

**Quick Tip**: Bookmark `/superadmin` for fast access!
