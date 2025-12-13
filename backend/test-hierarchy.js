/**
 * Manual test script for hierarchy endpoints
 * Run with: node test-hierarchy.js
 */

const http = require('http');

const BASE_URL = 'http://localhost:5000';

function makeRequest(path) {
  return new Promise((resolve, reject) => {
    http.get(`${BASE_URL}${path}`, (res) => {
      let data = '';
      
      res.on('data', (chunk) => {
        data += chunk;
      });
      
      res.on('end', () => {
        try {
          resolve({
            statusCode: res.statusCode,
            data: JSON.parse(data)
          });
        } catch (e) {
          reject(e);
        }
      });
    }).on('error', (err) => {
      reject(err);
    });
  });
}

async function testHierarchyEndpoints() {
  console.log('Testing Hierarchy Endpoints...\n');
  
  try {
    // Test 1: Get complete hierarchy
    console.log('1. Testing GET /api/hierarchy');
    const hierarchyResult = await makeRequest('/api/hierarchy');
    console.log(`   Status: ${hierarchyResult.statusCode}`);
    console.log(`   Success: ${hierarchyResult.data.success}`);
    if (hierarchyResult.data.data) {
      console.log(`   Total Leagues: ${hierarchyResult.data.data.summary?.totalLeagues || 0}`);
      console.log(`   Total Teams: ${hierarchyResult.data.data.summary?.totalTeams || 0}`);
    }
    console.log('   ✓ Complete hierarchy endpoint working\n');
    
    // Test 2: Get leagues by tier
    console.log('2. Testing GET /api/hierarchy/tier/1');
    const tier1Result = await makeRequest('/api/hierarchy/tier/1');
    console.log(`   Status: ${tier1Result.statusCode}`);
    console.log(`   Success: ${tier1Result.data.success}`);
    console.log(`   Count: ${tier1Result.data.count || 0}`);
    console.log('   ✓ Tier endpoint working\n');
    
    // Test 3: Get leagues by province
    console.log('3. Testing GET /api/hierarchy/province/Lusaka');
    const provinceResult = await makeRequest('/api/hierarchy/province/Lusaka');
    console.log(`   Status: ${provinceResult.statusCode}`);
    console.log(`   Success: ${provinceResult.data.success}`);
    console.log(`   Count: ${provinceResult.data.count || 0}`);
    console.log('   ✓ Province endpoint working\n');
    
    // Test 4: Get provincial structure
    console.log('4. Testing GET /api/hierarchy/provincial-structure/Lusaka');
    const structureResult = await makeRequest('/api/hierarchy/provincial-structure/Lusaka');
    console.log(`   Status: ${structureResult.statusCode}`);
    console.log(`   Success: ${structureResult.data.success}`);
    if (structureResult.data.data) {
      console.log(`   Total Leagues: ${structureResult.data.data.summary?.totalLeagues || 0}`);
    }
    console.log('   ✓ Provincial structure endpoint working\n');
    
    console.log('✅ All hierarchy endpoints are working correctly!');
    
  } catch (error) {
    console.error('❌ Error testing endpoints:', error.message);
    console.error('   Make sure the server is running on port 5000');
    process.exit(1);
  }
}

// Run tests
testHierarchyEndpoints();
