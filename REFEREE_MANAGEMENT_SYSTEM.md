# Referee Management System - Complete Documentation

## Overview
Comprehensive referee management system with profile management, availability calendar, automatic assignment algorithms, performance tracking, and payment management.

## Features

### 1. Referee Registration & Profile Management
- **Professional Information**
  - License number and level (FIFA, National, Regional, Level 1-4)
  - Years of experience
  - Certifications with expiry tracking
  - Profile photo/avatar

- **Contact Information**
  - Email and phone
  - Emergency contact details
  - Communication preferences

- **Preferences**
  - Email/SMS notifications
  - Advance notice requirements (hours)
  - Travel distance limits (km)
  - Preferred divisions

### 2. Availability Calendar
- **Weekly Availability**
  - Day-by-day availability (Monday-Sunday)
  - Customizable per referee

- **Unavailable Dates**
  - Date range blocking
  - Reason tracking
  - Holiday/vacation management

- **Capacity Management**
  - Max matches per week
  - Max matches per day
  - Automatic conflict detection

### 3. Automatic Assignment Algorithms
- **Round-Robin Distribution**
  - Fair distribution across referees
  - Balanced workload

- **Availability Checking**
  - Day of week validation
  - Date conflict detection
  - Capacity limits enforcement
  - Suspension status check

- **Smart Assignment**
  - Preferred division matching
  - Experience level consideration
  - Rating-based selection (future)
  - Travel distance optimization (future)

### 4. Performance Tracking
- **Match Statistics**
  - Total matches officiated
  - Completed matches
  - Cancelled matches
  - Completion rate percentage

- **Disciplinary Actions**
  - Yellow cards issued
  - Red cards issued
  - Penalties awarded

- **Rating System**
  - Overall rating (1-5 stars)
  - Category ratings:
    - Decision Making
    - Positioning
    - Communication
    - Fitness
    - Consistency
  - Average rating calculation
  - Total ratings count

- **Performance Insights**
  - Category averages
  - Recent ratings history
  - Trend analysis

### 5. Payment Management (Optional)
- **Payment Information**
  - Bank account details
  - Payment method (bank transfer, cash, check, mobile money)
  - Rate per match
  - Currency selection

- **Payment Tracking** (Future Enhancement)
  - Match fees calculation
  - Payment history
  - Outstanding payments
  - Payment reports

## Data Models

### RefereeProfile Model
```javascript
{
  user: ObjectId,                    // Reference to User
  
  // Professional Info
  licenseNumber: String,
  licenseLevel: String,              // FIFA, National, Regional, Level 1-4
  yearsOfExperience: Number,
  certifications: [{
    name, issuedBy, issuedDate, expiryDate, certificateUrl
  }],
  
  // Availability
  availability: {
    monday: Boolean,
    tuesday: Boolean,
    // ... all days
  },
  unavailableDates: [{
    startDate, endDate, reason
  }],
  maxMatchesPerWeek: Number,
  maxMatchesPerDay: Number,
  preferredDivisions: [ObjectId],
  
  // Performance
  statistics: {
    totalMatches: Number,
    completedMatches: Number,
    cancelledMatches: Number,
    yellowCardsIssued: Number,
    redCardsIssued: Number,
    penaltiesAwarded: Number,
    averageRating: Number,
    totalRatings: Number
  },
  
  // Ratings
  ratings: [{
    fixture: ObjectId,
    ratedBy: ObjectId,
    rating: Number (1-5),
    categories: {
      decisionMaking, positioning, communication, fitness, consistency
    },
    comment: String,
    createdAt: Date
  }],
  
  // Payment
  payment: {
    bankName, accountNumber, accountName,
    paymentMethod, ratePerMatch, currency
  },
  
  // Preferences
  preferences: {
    emailNotifications: Boolean,
    smsNotifications: Boolean,
    advanceNotice: Number (hours),
    travelDistance: Number (km)
  },
  
  // Emergency Contact
  emergencyContact: {
    name, relationship, phone, email
  },
  
  // Status
  isActive: Boolean,
  suspendedUntil: Date,
  suspensionReason: String
}
```

## API Endpoints

### Profile Management
```
GET    /api/referees
       - Get all referees
       - Query: available, date
       - Access: LEAGUE_MANAGER+

GET    /api/referees/profiles/all
       - Get all referee profiles with filters
       - Query: minRating, licenseLevel, isActive, sortBy
       - Access: LEAGUE_MANAGER+

GET    /api/referees/:id/profile
       - Get referee profile
       - Access: Public

POST   /api/referees/profile
       - Create/Update referee profile
       - Access: REFEREE

PUT    /api/referees/availability
       - Update availability
       - Access: REFEREE
```

### Assignment Management
```
GET    /api/referees/:id/assignments
       - Get referee assignments
       - Query: startDate, endDate, status
       - Access: Private

POST   /api/referees/fixtures/:id/assign
       - Assign referee to fixture
       - Body: refereeId, assistantReferees, fourthOfficial
       - Access: LEAGUE_MANAGER+

POST   /api/referees/divisions/:divisionId/auto-assign
       - Auto-assign referees to division fixtures
       - Access: LEAGUE_MANAGER+
```

### Performance Tracking
```
POST   /api/referees/:id/rate
       - Rate referee performance
       - Body: fixtureId, rating, categories, comment
       - Access: LEAGUE_MANAGER+

GET    /api/referees/:id/statistics
       - Get referee statistics
       - Access: Public
```

## Frontend Components

### 1. RefereeManagement Component
**Location**: `frontend/src/pages/referees/RefereeManagement.js`

**Features**:
- Referee list with search and filters
- License level filter
- Status filter (active/inactive)
- Sort by rating, experience, or matches
- Statistics overview cards
- Referee table with:
  - Avatar and name
  - License level
  - Experience years
  - Rating with stars
  - Total matches
  - Completion rate
  - Status indicator
  - View profile action

**Statistics Cards**:
- Total Referees
- Active Referees
- Average Rating
- Total Matches

### 2. RefereeProfile Component
**Location**: `frontend/src/pages/referees/RefereeProfile.js`

**4 Main Tabs**:

**Tab 1: Profile Details**
- Professional information
- License details
- Experience
- Payment information
- Edit mode with save/cancel

**Tab 2: Availability**
- Weekly availability toggles
- Day-by-day switches
- Unavailable dates management
- Capacity settings

**Tab 3: Assignments**
- Match assignments table
- Date, teams, division
- Status indicators
- Historical assignments

**Tab 4: Performance**
- Category ratings with progress bars
- Match statistics (cards, penalties)
- Completion rate
- Performance trends

**Profile Header**:
- Avatar
- Name and email
- License level chip
- Experience chip
- Active/Inactive status
- Overall rating with stars
- Total ratings count

**Statistics Overview**:
- Total Matches
- Completion Rate
- Average Rating
- Cards Issued

## Automatic Assignment Algorithm

### Process Flow
```
1. Get all unassigned fixtures for division
2. Sort fixtures by scheduled date
3. Get all active referees
4. For each fixture:
   a. Select next referee (round-robin)
   b. Check availability:
      - Day of week available
      - Not on unavailable dates
      - Not suspended
      - Not already assigned same day
      - Within capacity limits
   c. If available:
      - Assign referee
      - Send notification
      - Increment counter
   d. Move to next referee
5. Return assignment count
```

### Availability Validation
```javascript
isAvailableOn(date) {
  // Check day of week
  if (!availability[dayOfWeek]) return false;
  
  // Check unavailable dates
  if (date in unavailableDates) return false;
  
  // Check suspension
  if (suspendedUntil && date <= suspendedUntil) return false;
  
  // Check active status
  return isActive;
}
```

## Rating System

### Rating Categories
1. **Decision Making** (1-5)
   - Accuracy of calls
   - Consistency
   - Rule knowledge

2. **Positioning** (1-5)
   - Field positioning
   - Visibility
   - Movement

3. **Communication** (1-5)
   - Clarity
   - Player interaction
   - Professionalism

4. **Fitness** (1-5)
   - Stamina
   - Speed
   - Endurance

5. **Consistency** (1-5)
   - Fair treatment
   - Standard application
   - Reliability

### Rating Calculation
```javascript
// Overall average
averageRating = totalRating / totalRatings

// Category average
categoryAverage = categorySum / totalRatings

// Completion rate
completionRate = (completedMatches / totalMatches) * 100
```

## Notifications

### Automatic Notifications
- **Assignment**: When assigned to a match
- **Cancellation**: When match is cancelled
- **Rescheduling**: When match date changes
- **Rating**: When performance is rated (optional)
- **Reminder**: X hours before match (based on preference)

## Best Practices

### For Referees
1. **Keep profile updated** - License, certifications, contact info
2. **Maintain availability** - Update calendar regularly
3. **Set realistic capacity** - Don't overcommit
4. **Respond promptly** - Confirm assignments quickly
5. **Professional conduct** - Maintain high standards

### For League Managers
1. **Regular assignments** - Don't wait until last minute
2. **Fair distribution** - Use auto-assign for balance
3. **Provide feedback** - Rate referee performance
4. **Monitor performance** - Track statistics
5. **Communicate clearly** - Send advance notices

### For System Administrators
1. **Verify licenses** - Check certification validity
2. **Monitor ratings** - Address low performers
3. **Manage suspensions** - Handle disciplinary issues
4. **Review payments** - Ensure timely compensation
5. **System maintenance** - Keep data accurate

## Workflow Examples

### Referee Registration
```
1. Admin creates user account with REFEREE role
2. Referee logs in
3. Referee completes profile:
   - License information
   - Availability
   - Payment details
   - Preferences
4. Profile activated
5. Available for assignments
```

### Manual Assignment
```
1. League Manager views fixture
2. Clicks "Assign Referee"
3. Selects referee from available list
4. Optionally adds assistant referees
5. Confirms assignment
6. Referee receives notification
7. Assignment appears in referee's calendar
```

### Automatic Assignment
```
1. League Manager generates fixtures
2. Clicks "Auto-Assign Referees"
3. System processes all unassigned fixtures
4. Applies round-robin with availability checks
5. Assigns referees fairly
6. Sends notifications to all assigned referees
7. Returns assignment summary
```

### Performance Rating
```
1. Match completes
2. League Manager views match result
3. Clicks "Rate Referee"
4. Provides overall rating (1-5 stars)
5. Rates each category (1-5)
6. Adds optional comment
7. Submits rating
8. Referee's average updates
9. Rating appears in profile
```

## Future Enhancements

1. **Advanced Scheduling**
   - AI-based assignment optimization
   - Travel distance calculation
   - Experience level matching
   - Performance-based selection

2. **Payment Automation**
   - Automatic fee calculation
   - Payment tracking
   - Invoice generation
   - Payment history reports

3. **Mobile App**
   - Referee mobile application
   - Push notifications
   - Quick availability updates
   - Match day checklist

4. **Performance Analytics**
   - Trend analysis
   - Comparative statistics
   - Performance predictions
   - Improvement recommendations

5. **Certification Management**
   - Expiry reminders
   - Renewal tracking
   - Training requirements
   - Compliance monitoring

6. **Video Review**
   - Match video upload
   - Decision review
   - Training material
   - Performance analysis

7. **Referee Community**
   - Discussion forums
   - Best practices sharing
   - Mentorship program
   - Peer reviews

## Security & Privacy

- **Data Protection**: Personal information encrypted
- **Access Control**: Role-based permissions
- **Audit Trail**: All actions logged
- **Privacy**: Payment details restricted
- **Compliance**: GDPR/data protection compliant

## Testing Checklist

- ✅ Profile creation and updates
- ✅ Availability calendar management
- ✅ Manual referee assignment
- ✅ Automatic assignment algorithm
- ✅ Conflict detection
- ✅ Rating submission
- ✅ Statistics calculation
- ✅ Notification delivery
- ✅ Search and filtering
- ✅ Performance tracking

## Conclusion

The referee management system provides a complete solution for managing match officials with professional profile management, intelligent assignment algorithms, comprehensive performance tracking, and optional payment management. It streamlines the entire referee lifecycle from registration to retirement.

**Status**: ✅ PRODUCTION READY
