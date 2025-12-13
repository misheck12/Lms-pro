const mongoose = require('mongoose');

const leagueSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please add a league name'],
    trim: true,
    unique: true
  },
  description: {
    type: String,
    maxlength: 1000
  },
  sport: {
    type: String,
    default: 'football',
    immutable: true
  },
  logo: {
    type: String
  },
  country: {
    type: String,
    required: true
  },
  region: {
    type: String
  },
  // Football league settings
  settings: {
    pointsForWin: {
      type: Number,
      default: 3
    },
    pointsForDraw: {
      type: Number,
      default: 1
    },
    pointsForLoss: {
      type: Number,
      default: 0
    },
    maxTeamsPerDivision: {
      type: Number,
      default: 20
    },
    minPlayersPerTeam: {
      type: Number,
      default: 11
    },
    maxPlayersPerTeam: {
      type: Number,
      default: 25
    },
    maxSubstitutions: {
      type: Number,
      default: 5
    },
    matchDuration: {
      type: Number,
      default: 90 // minutes
    }
  },
  // Contact information
  contactEmail: {
    type: String
  },
  contactPhone: {
    type: String
  },
  website: {
    type: String
  },
  isActive: {
    type: Boolean,
    default: true
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  // NEW FIELDS for Hierarchy
  tier: {
    type: Number,
    enum: [1, 2, 3, 4, 5], // 1=Super League, 2=National Div 1, 3=Provincial Div 1, 4=Provincial Div 2, 5=District
    index: true
  },
  tierName: {
    type: String,
    enum: ['Super League', 'National Division One', 'Provincial Division One', 'Provincial Division Two', 'District League']
  },
  province: {
    type: String,
    enum: ['Lusaka', 'Copperbelt', 'Southern', 'Central', 'Eastern', 'Western', 'Northern', 'Luapula', 'Muchinga', 'North-Western', null],
    index: true
  },
  district: {
    type: String
  },
  maxTeams: {
    type: Number
  },
  hasZones: {
    type: Boolean,
    default: false
  },
  promotionSlots: {
    type: Number,
    default: 0
  },
  relegationSlots: {
    type: Number,
    default: 0
  },
  managedBy: {
    type: String,
    enum: ['FAZ', 'ZPL', 'Provincial FA', 'District FA']
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Virtual for seasons
leagueSchema.virtual('seasons', {
  ref: 'Season',
  localField: '_id',
  foreignField: 'league',
  justOne: false
});

// Index for faster queries
leagueSchema.index({ name: 1, sport: 1 });
leagueSchema.index({ isActive: 1 });
leagueSchema.index({ tier: 1, province: 1, isActive: 1 });
leagueSchema.index({ tier: 1, isActive: 1 });

// Validation for tier uniqueness (only one Super League)
leagueSchema.pre('save', async function(next) {
  // Ensure only one Super League per season
  if (this.tier === 1) {
    const League = mongoose.model('League');
    const count = await League.countDocuments({ 
      tier: 1, 
      isActive: true, 
      _id: { $ne: this._id } 
    });
    if (count > 0) {
      return next(new Error('Only one Super League can be active at a time'));
    }
  }
  
  // Validate province requirement for tier 3+
  if (this.tier >= 3 && !this.province) {
    return next(new Error('Province is required for tier 3 and above'));
  }
  
  // Validate district requirement for tier 5
  if (this.tier === 5 && !this.district) {
    return next(new Error('District is required for District Leagues'));
  }
  
  // Set default values based on tier
  if (this.tier && !this.maxTeams) {
    if (this.tier === 1 || this.tier === 2) {
      this.maxTeams = 18;
    } else if (this.tier === 3) {
      this.maxTeams = 16;
    } else if (this.tier === 4) {
      this.maxTeams = 12;
    } else {
      this.maxTeams = 10;
    }
  }
  
  if (this.tier && !this.hasZones) {
    this.hasZones = this.tier === 4; // Provincial Div 2 typically has zones
  }
  
  if (this.tier && this.promotionSlots === undefined) {
    if (this.tier === 1) {
      this.promotionSlots = 0; // No promotion from Super League
    } else if (this.tier === 2) {
      this.promotionSlots = 4; // Top 4 to Super League
    } else if (this.tier === 3) {
      this.promotionSlots = 1; // Champion to National Playoff
    } else {
      this.promotionSlots = 2; // Zone winners
    }
  }
  
  if (this.tier && this.relegationSlots === undefined) {
    if (this.tier === 1) {
      this.relegationSlots = 4; // Bottom 4 relegated
    } else if (this.tier === 2) {
      this.relegationSlots = 4; // Bottom 4 relegated
    } else if (this.tier === 3) {
      this.relegationSlots = 3; // Bottom 3 relegated
    } else {
      this.relegationSlots = 0;
    }
  }
  
  if (this.tier && !this.managedBy) {
    if (this.tier <= 2) {
      this.managedBy = 'ZPL';
    } else if (this.tier === 3 || this.tier === 4) {
      this.managedBy = 'Provincial FA';
    } else {
      this.managedBy = 'District FA';
    }
  }
  
  next();
});

module.exports = mongoose.model('League', leagueSchema);
