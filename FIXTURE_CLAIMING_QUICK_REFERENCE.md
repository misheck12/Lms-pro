# Fixture Claiming Workflow - Quick Reference

## For Referees

### How to Claim a Fixture

1. **Navigate to Available Fixtures**
   - Click "Available Fixtures" in the navigation menu, OR
   - Go to your profile and click the "Available Fixtures" tab

2. **Filter Fixtures (Optional)**
   - Select a specific division
   - Set date range
   - Click "Apply Filters"

3. **Review Eligibility**
   - Green "Eligible" badge = You can claim
   - Red badge with reason = Not eligible (hover for details)

4. **Claim Fixture**
   - Click "Claim" button on eligible fixture
   - Review match details in confirmation dialog
   - Click "Confirm Claim"
   - Success! You're now assigned as referee

### How to Unclaim a Fixture

1. **Navigate to Your Profile**
   - Click "Referees" → Your profile
   - Go to "Assignments" tab

2. **Select Fixture to Unclaim**
   - Find the fixture you want to unclaim
   - Click "Unclaim" button (only available >48 hours before match)

3. **Provide Reason**
   - Enter reason for unclaiming (required)
   - Click "Unclaim"
   - League managers will be notified

### Eligibility Requirements

✅ **You can claim if:**
- Your profile is active
- You're not suspended
- You're available on that day of the week
- The date is not in your unavailable dates
- You have no other assignments that day
- You haven't reached your weekly/daily match limit

❌ **You cannot claim if:**
- Any of the above conditions are not met
- The fixture already has a referee
- It's less than 48 hours before the match (for unclaiming)

### Tips

- **Set Your Availability**: Keep your weekly availability up to date
- **Mark Unavailable Dates**: Add vacation or busy periods in advance
- **Check Capacity**: Monitor your weekly/daily match limits
- **Claim Early**: Popular fixtures get claimed quickly
- **Plan Ahead**: Can't unclaim within 48 hours of match time

---

## For League Managers

### Monitoring Claims

1. **View Referee Assignments**
   - Go to "Referees" page
   - Click on a referee to view their profile
   - Check "Assignments" tab

2. **Receive Notifications**
   - **Claim**: Medium priority notification when referee claims
   - **Unclaim**: High priority notification with reason

3. **Manual Assignment**
   - Still available for fixtures not claimed
   - Use "Assign Referee" on fixture details
   - Or use "Auto-assign" for bulk assignment

### Best Practices

- **Monitor Unclaims**: High-priority notifications for unclaimed fixtures
- **Backup Plan**: Have backup referees for critical matches
- **Review Patterns**: Check which referees claim most frequently
- **Capacity Planning**: Ensure enough referees for all fixtures

---

## API Quick Reference

### Get Available Fixtures
```bash
GET /api/referees/available-fixtures
Headers: Authorization: Bearer <token>
Query: ?divisionId=xxx&startDate=2025-01-01&endDate=2025-01-31
```

### Claim Fixture
```bash
POST /api/referees/fixtures/:id/claim
Headers: Authorization: Bearer <token>
```

### Unclaim Fixture
```bash
POST /api/referees/fixtures/:id/unclaim
Headers: Authorization: Bearer <token>
Body: { "reason": "Personal emergency" }
```

---

## Troubleshooting

### "Not eligible" - What to check:
1. Is your profile active?
2. Are you suspended?
3. Is the day of the week in your availability?
4. Have you marked that date as unavailable?
5. Do you have another match that day?
6. Have you reached your weekly/daily limit?

### Can't unclaim:
- Must be >48 hours before match time
- Must be assigned to that fixture
- Must provide a reason

### Fixtures not showing:
- Check your preferred divisions setting
- Verify fixtures exist in those divisions
- Ensure fixtures are unassigned and scheduled

---

## Key Rules

| Rule | Value |
|------|-------|
| Minimum time to unclaim | 48 hours before match |
| Default max matches per week | 3 (configurable) |
| Default max matches per day | 1 (configurable) |
| Notification priority (claim) | Medium |
| Notification priority (unclaim) | High |

---

## Contact & Support

For issues with the claiming system:
1. Check your referee profile settings
2. Verify your availability calendar
3. Review eligibility requirements
4. Contact league administrator if problems persist
