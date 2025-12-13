const mongoose = require('mongoose');

const refereeProfileSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true
  },
  // Professional Information
  licenseNumber: {
    type: String,
    unique: true,
    sparse: true
  },
  licenseLevel: {
    type: String,
    enum: ['Level 1', 'Level 2', 'Level 3', 'Level 4', 'FIFA', 'National', 'Regional'],
    default: 'Regional'
  },
  yearsOfExperience: {
    type: Number,
    default: 0
  },
  certifications: [{
    name: String,
    issuedBy: String,
    issuedDate: Date,
    expiryDate: Date,
    certificateUrl: String
  }],
  
  // Availability
  availability: {
    monday: { type: Boolean, default: true },
    tuesday: { type: Boolean, default: true },
    wednesday: { type: Boolean, default: true },
    thursday: { type: Boolean, default: true },
    friday: { type: Boolean, default: true },
    saturday: { type: Boolean, default: true },
    sunday: { type: Boolean, default: true }
  },
  unavailableDates: [{
    startDate: Date,
    endDate: Date,
    reason: String
  }],
  maxMatchesPerWeek: {
    type: Number,
    default: 3
  },
  maxMatchesPerDay: {
    type: Number,
    default: 1
  },
  preferredDivisions: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Division'
  }],
  
  // Performance Tracking
  statistics: {
    totalMatches: { type: Number, default: 0 },
    completedMatches: { type: Number, default: 0 },
    cancelledMatches: { type: Number, default: 0 },
    yellowCardsIssued: { type: Number, default: 0 },
    redCardsIssued: { type: Number, default: 0 },
    penaltiesAwarded: { type: Number, default: 0 },
    averageRating: { type: Number, default: 0, min: 0, max: 5 },
    totalRatings: { type: Number, default: 0 }
  },
  
  // Ratings and Reviews
  ratings: [{
    fixture: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Fixture'
    },
    ratedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    rating: {
      type: Number,
      required: true,
      min: 1,
      max: 5
    },
    categories: {
      decisionMaking: { type: Number, min: 1, max: 5 },
      positioning: { type: Number, min: 1, max: 5 },
      communication: { type: Number, min: 1, max: 5 },
      fitness: { type: Number, min: 1, max: 5 },
      consistency: { type: Number, min: 1, max: 5 }
    },
    comment: String,
    createdAt: {
      type: Date,
      default: Date.now
    }
  }],
  
  // Payment Information (Optional)
  payment: {
    bankName: String,
    accountNumber: String,
    accountName: String,
    paymentMethod: {
      type: String,
      enum: ['bank_transfer', 'cash', 'check', 'mobile_money'],
      default: 'bank_transfer'
    },
    ratePerMatch: {
      type: Number,
      default: 0
    },
    currency: {
      type: String,
      default: 'USD'
    }
  },
  
  // Contact Preferences
  preferences: {
    emailNotifications: { type: Boolean, default: true },
    smsNotifications: { type: Boolean, default: false },
    advanceNotice: {
      type: Number,
      default: 48 // hours
    },
    travelDistance: {
      type: Number,
      default: 50 // km
    }
  },
  
  // Emergency Contact
  emergencyContact: {
    name: String,
    relationship: String,
    phone: String,
    email: String
  },
  
  // Status
  isActive: {
    type: Boolean,
    default: true
  },
  suspendedUntil: Date,
  suspensionReason: String,
  
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Indexes (user and licenseNumber already have unique indexes from schema definition)
refereeProfileSchema.index({ 'statistics.averageRating': -1 });
refereeProfileSchema.index({ isActive: 1 });

// Method to check availability on a specific date
refereeProfileSchema.methods.isAvailableOn = function(date) {
  const dayOfWeek = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'][date.getDay()];
  
  // Check day of week availability
  if (!this.availability[dayOfWeek]) return false;
  
  // Check unavailable dates
  const isUnavailable = this.unavailableDates.some(period => {
    return date >= period.startDate && date <= period.endDate;
  });
  
  if (isUnavailable) return false;
  
  // Check if suspended
  if (this.suspendedUntil && date <= this.suspendedUntil) return false;
  
  return this.isActive;
};

// Method to add rating
refereeProfileSchema.methods.addRating = function(ratingData) {
  this.ratings.push(ratingData);
  
  // Recalculate average rating
  const totalRating = this.ratings.reduce((sum, r) => sum + r.rating, 0);
  this.statistics.averageRating = totalRating / this.ratings.length;
  this.statistics.totalRatings = this.ratings.length;
};

// Method to update match statistics
refereeProfileSchema.methods.updateMatchStats = function(matchData) {
  this.statistics.totalMatches += 1;
  
  if (matchData.completed) {
    this.statistics.completedMatches += 1;
  }
  
  if (matchData.cancelled) {
    this.statistics.cancelledMatches += 1;
  }
  
  if (matchData.yellowCards) {
    this.statistics.yellowCardsIssued += matchData.yellowCards;
  }
  
  if (matchData.redCards) {
    this.statistics.redCardsIssued += matchData.redCards;
  }
  
  if (matchData.penalties) {
    this.statistics.penaltiesAwarded += matchData.penalties;
  }
};

// Virtual for completion rate
refereeProfileSchema.virtual('completionRate').get(function() {
  if (this.statistics.totalMatches === 0) return 0;
  return (this.statistics.completedMatches / this.statistics.totalMatches) * 100;
});

module.exports = mongoose.model('RefereeProfile', refereeProfileSchema);
