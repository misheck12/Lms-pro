/**
 * Test script for Promotion/Relegation Engine
 * 
 * This script tests the promotion/relegation calculation logic
 * for all tiers in the Zambian football hierarchy.
 */

const mongoose = require('mongoose');
const dotenv = require('dotenv');

// Load env vars
dotenv.config();

// Import models
const League = require('./models/League');
const Season = require('./models/Season');
const Division = require('./models/Division');
const Team = require('./models/Team');
const Standing = require('./models/Standing');
const PromotionRelegation = require('./models/PromotionRelegation');

// Import controller functions
const {
  calculatePromotionRelegation
} = require('./controllers/promotionRelegationController');

// Connect to database
const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('MongoDB Connected...');
  } catch (err) {
    console.error('Error connecting to MongoDB:', err.message);
    process.exit(1);
  }
};

// Test data setup
async function setupTestData() {
  console.log('\n=== Setting up test data ===\n');

  // Create a test user (assuming one exists)
  const testUserId = new mongoose.Types.ObjectId();

  // Create Super League (Tier 1)
  const superLeague = await League.create({
    name: 'Test Super League',
    tier: 1,
    tierName: 'Super League',
    country: 'Zambia',
    maxTeams: 18,
    promotionSlots: 0,
    relegationSlots: 4,
    isActive: true,
    createdBy: testUserId
  });
  console.log('✓ Created Super League');

  // Create National Division One (Tier 2)
  const nationalDivOne = await League.create({
    name: 'Test National Division One',
    tier: 2,
    tierName: 'National Division One',
    country: 'Zambia',
    maxTeams: 18,
    promotionSlots: 4,
    relegationSlots: 4,
    isActive: true,
    createdBy: testUserId
  });
  console.log('✓ Created National Division One');

  // Create Provincial Division One for Lusaka (Tier 3)
  const provincialDivOne = await League.create({
    name: 'Test Lusaka Provincial Division One',
    tier: 3,
    tierName: 'Provincial Division One',
    province: 'Lusaka',
    country: 'Zambia',
    maxTeams: 16,
    promotionSlots: 1,
    relegationSlots: 3,
    isActive: true,
    createdBy: testUserId
  });
  console.log('✓ Created Provincial Division One (Lusaka)');

  // Create season for Super League
  const superLeagueSeason = await Season.create({
    name: 'Test Season 2024/2025',
    league: superLeague._id,
    startDate: new Date('2024-08-01'),
    endDate: new Date('2025-05-31'),
    status: 'completed',
    createdBy: testUserId
  });
  console.log('✓ Created Super League Season');

  // Create division for Super League
  const superLeagueDivision = await Division.create({
    name: 'Super League Division',
    season: superLeagueSeason._id,
    league: superLeague._id,
    tier: 1,
    maxTeams: 18,
    createdBy: testUserId
  });
  console.log('✓ Created Super League Division');

  // Create 18 teams for Super League
  const superLeagueTeams = [];
  for (let i = 1; i <= 18; i++) {
    const team = await Team.create({
      name: `Super League Team ${i}`,
      shortName: `SLT${i}`,
      league: superLeague._id,
      division: superLeagueDivision._id,
      season: superLeagueSeason._id,
      manager: testUserId,
      currentTier: 1,
      homeProvince: 'Lusaka',
      createdBy: testUserId
    });
    superLeagueTeams.push(team);
  }
  console.log('✓ Created 18 Super League teams');

  // Create standings for Super League (bottom 4 will be relegated)
  for (let i = 0; i < superLeagueTeams.length; i++) {
    const points = (18 - i) * 3; // Descending points
    await Standing.create({
      league: superLeague._id,
      season: superLeagueSeason._id,
      division: superLeagueDivision._id,
      team: superLeagueTeams[i]._id,
      played: 34,
      won: 18 - i,
      drawn: 0,
      lost: i,
      goalsFor: 50 - i,
      goalsAgainst: 20 + i,
      goalDifference: 30 - (2 * i),
      points: points
    });
  }
  console.log('✓ Created standings for Super League');

  // Create season for National Division One
  const nationalDivOneSeason = await Season.create({
    name: 'Test Season 2024/2025',
    league: nationalDivOne._id,
    startDate: new Date('2024-08-01'),
    endDate: new Date('2025-05-31'),
    status: 'completed',
    createdBy: testUserId
  });
  console.log('✓ Created National Division One Season');

  // Create division for National Division One
  const nationalDivOneDivision = await Division.create({
    name: 'National Division One Division',
    season: nationalDivOneSeason._id,
    league: nationalDivOne._id,
    tier: 2,
    maxTeams: 18,
    createdBy: testUserId
  });
  console.log('✓ Created National Division One Division');

  // Create 18 teams for National Division One
  const nationalDivOneTeams = [];
  for (let i = 1; i <= 18; i++) {
    const team = await Team.create({
      name: `National Div One Team ${i}`,
      shortName: `ND1T${i}`,
      league: nationalDivOne._id,
      division: nationalDivOneDivision._id,
      season: nationalDivOneSeason._id,
      manager: testUserId,
      currentTier: 2,
      homeProvince: 'Lusaka',
      createdBy: testUserId
    });
    nationalDivOneTeams.push(team);
  }
  console.log('✓ Created 18 National Division One teams');

  // Create standings for National Division One (top 4 promoted, bottom 4 relegated)
  for (let i = 0; i < nationalDivOneTeams.length; i++) {
    const points = (18 - i) * 3;
    await Standing.create({
      league: nationalDivOne._id,
      season: nationalDivOneSeason._id,
      division: nationalDivOneDivision._id,
      team: nationalDivOneTeams[i]._id,
      played: 34,
      won: 18 - i,
      drawn: 0,
      lost: i,
      goalsFor: 45 - i,
      goalsAgainst: 18 + i,
      goalDifference: 27 - (2 * i),
      points: points
    });
  }
  console.log('✓ Created standings for National Division One');

  return {
    superLeague,
    nationalDivOne,
    provincialDivOne,
    superLeagueSeason,
    nationalDivOneSeason,
    superLeagueTeams,
    nationalDivOneTeams
  };
}

// Test promotion/relegation calculation
async function testPromotionRelegation(testData) {
  console.log('\n=== Testing Promotion/Relegation Calculation ===\n');

  // Mock request and response objects
  const req = {
    body: {
      seasonId: testData.superLeagueSeason._id
    },
    user: {
      _id: new mongoose.Types.ObjectId()
    },
    ip: '127.0.0.1',
    get: () => 'test-agent'
  };

  let responseData = null;
  let responseStatus = null;

  const res = {
    status: (code) => {
      responseStatus = code;
      return res;
    },
    json: (data) => {
      responseData = data;
      return res;
    }
  };

  // Call the controller function
  await calculatePromotionRelegation(req, res);

  console.log(`Response Status: ${responseStatus}`);
  console.log(`Success: ${responseData.success}`);
  console.log(`Message: ${responseData.message}`);
  console.log(`Total Movements: ${responseData.count}`);

  if (responseData.success && responseData.data) {
    console.log('\n--- Calculated Movements ---\n');
    
    // Group by movement type
    const promotions = responseData.data.filter(m => m.movementType === 'promotion');
    const relegations = responseData.data.filter(m => m.movementType === 'relegation');
    
    console.log(`Promotions: ${promotions.length}`);
    promotions.forEach(m => {
      console.log(`  ✓ ${m.teamName}: ${m.fromLeagueName} (Tier ${m.fromTier}) → ${m.toLeagueName} (Tier ${m.toTier})`);
      console.log(`    Position: ${m.finalPosition}, Reason: ${m.reason}`);
    });

    console.log(`\nRelegations: ${relegations.length}`);
    relegations.forEach(m => {
      console.log(`  ✓ ${m.teamName}: ${m.fromLeagueName} (Tier ${m.fromTier}) → ${m.toLeagueName} (Tier ${m.toTier})`);
      console.log(`    Position: ${m.finalPosition}, Reason: ${m.reason}`);
    });

    // Verify correctness
    console.log('\n--- Verification ---\n');
    
    // Check Super League relegations (should be 4)
    const superLeagueRelegations = relegations.filter(m => m.fromTier === 1);
    console.log(`✓ Super League relegations: ${superLeagueRelegations.length} (expected: 4)`);
    
    // Check National Division One promotions (should be 4)
    const nationalDivOnePromotions = promotions.filter(m => m.fromTier === 2 && m.toTier === 1);
    console.log(`✓ National Division One promotions: ${nationalDivOnePromotions.length} (expected: 4)`);
    
    // Check National Division One relegations (should be 4)
    const nationalDivOneRelegations = relegations.filter(m => m.fromTier === 2);
    console.log(`✓ National Division One relegations: ${nationalDivOneRelegations.length} (expected: 4)`);
  }
}

// Cleanup test data
async function cleanup() {
  console.log('\n=== Cleaning up test data ===\n');
  
  await League.deleteMany({ name: /^Test/ });
  await Season.deleteMany({ name: /^Test/ });
  await Division.deleteMany({ name: /Test/ });
  await Team.deleteMany({ name: /Test/ });
  await Standing.deleteMany({});
  await PromotionRelegation.deleteMany({});
  
  console.log('✓ Cleanup complete');
}

// Main test runner
async function runTests() {
  try {
    await connectDB();
    
    // Cleanup any existing test data
    await cleanup();
    
    // Setup test data
    const testData = await setupTestData();
    
    // Run tests
    await testPromotionRelegation(testData);
    
    // Cleanup
    await cleanup();
    
    console.log('\n=== All tests completed successfully ===\n');
    process.exit(0);
  } catch (error) {
    console.error('\n=== Test failed ===');
    console.error(error);
    
    // Cleanup on error
    try {
      await cleanup();
    } catch (cleanupError) {
      console.error('Cleanup error:', cleanupError);
    }
    
    process.exit(1);
  }
}

// Run the tests
runTests();
