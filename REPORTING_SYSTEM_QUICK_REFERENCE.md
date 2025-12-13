# Reporting System - Quick Reference

## Reports by Role

### SUPERADMIN
- **System Usage** - `GET /api/reports/system/usage`
- **System Financial** - `GET /api/reports/system/financial`

### LEAGUE_ADMIN
- **League Performance** - `GET /api/reports/league/:leagueId/performance`
- **League Financial** - `GET /api/reports/league/:leagueId/financial`

### LEAGUE_MANAGER
- **Operational Efficiency** - `GET /api/reports/league/:leagueId/operational`
- **Attendance** - `GET /api/reports/league/:leagueId/attendance`

### TEAM_MANAGER
- **Team Performance** - `GET /api/reports/team/:teamId/performance`
- **Player Statistics** - `GET /api/reports/team/:teamId/players`

### REFEREE
- **Match History** - `GET /api/reports/referee/my-history`
- **Performance Metrics** - `GET /api/reports/referee/:refereeId/performance`

### DATA_CLERK
- **Data Quality** - `GET /api/reports/data/quality`

### VIEWER
- **Statistical Summary** - `GET /api/reports/league/:leagueId/season/:seasonId/summary`
- **Historical Trends** - `GET /api/reports/league/:leagueId/trends`

## Common Parameters

```
?startDate=2025-11-05T00:00:00.000Z
&endDate=2025-12-05T00:00:00.000Z
```

## Quick Examples

### Generate System Usage Report
```javascript
const response = await axios.get('/api/reports/system/usage', {
  headers: { Authorization: `Bearer ${token}` },
  params: {
    startDate: '2025-11-01',
    endDate: '2025-12-01'
  }
});
```

### Generate Team Performance
```javascript
const response = await axios.get(`/api/reports/team/${teamId}/performance`, {
  headers: { Authorization: `Bearer ${token}` },
  params: {
    startDate: '2025-11-01',
    endDate: '2025-12-01'
  }
});
```

### Generate Referee History
```javascript
const response = await axios.get('/api/reports/referee/my-history', {
  headers: { Authorization: `Bearer ${token}` },
  params: {
    startDate: '2025-11-01',
    endDate: '2025-12-01'
  }
});
```

## Frontend Route

```
/reports - Reports & Analytics Page
```

## File Locations

### Backend
- Service: `backend/services/reportingService.js`
- Controller: `backend/controllers/reportingController.js`
- Routes: `backend/routes/reports.js`

### Frontend
- Page: `frontend/src/pages/reports/ReportsPage.js`

### Documentation
- Full: `REPORTING_SYSTEM.md`
- Quick: `REPORTING_SYSTEM_QUICK_REFERENCE.md`
- Summary: `REPORTING_SYSTEM_IMPLEMENTATION_SUMMARY.md`

## Response Format

```json
{
  "success": true,
  "data": {
    "period": { "startDate": "...", "endDate": "..." },
    // Report data
  }
}
```

## Export Report

```javascript
const dataStr = JSON.stringify(reportData, null, 2);
const blob = new Blob([dataStr], { type: 'application/json' });
const url = URL.createObjectURL(blob);
const link = document.createElement('a');
link.href = url;
link.download = 'report.json';
link.click();
```

## Common Tasks

### View Available Reports
Check user role and display appropriate reports in dropdown

### Generate Report
1. Select report type
2. Set date range
3. Click generate
4. View results

### Export Report
1. Generate report
2. Click export button
3. Save JSON file

## Testing Checklist

- [ ] All role-specific reports accessible
- [ ] Date range filtering works
- [ ] Export functionality works
- [ ] Permission enforcement works
- [ ] Error handling works
- [ ] Loading states display
- [ ] Results display correctly
