const mongoose = require('mongoose');
const dotenv = require('dotenv');
const connectDB = require('./config/db');
const User = require('./models/User');

// Load env vars
dotenv.config();

const ROLES = {
  SUPERADMIN: 100,
  LEAGUE_ADMIN: 80,
  LEAGUE_MANAGER: 60,
  TEAM_MANAGER: 40,
  REFEREE: 30,
  DATA_CLERK: 20,
  VIEWER: 0
};

const sampleUsers = [
  {
    name: 'Super Admin',
    email: 'admin@lms.com',
    password: 'password123',
    role: ROLES.SUPERADMIN,
    isActive: true
  },
  {
    name: 'League Admin',
    email: 'leagueadmin@lms.com',
    password: 'password123',
    role: ROLES.LEAGUE_ADMIN,
    isActive: true
  },
  {
    name: 'League Manager',
    email: 'leaguemanager@lms.com',
    password: 'password123',
    role: ROLES.LEAGUE_MANAGER,
    isActive: true
  },
  {
    name: 'Team Manager',
    email: 'teammanager@lms.com',
    password: 'password123',
    role: ROLES.TEAM_MANAGER,
    isActive: true
  },
  {
    name: 'Chief Referee',
    email: 'referee@lms.com',
    password: 'password123',
    role: ROLES.REFEREE,
    isActive: true
  },
  {
    name: 'Data Clerk',
    email: 'clerk@lms.com',
    password: 'password123',
    role: ROLES.DATA_CLERK,
    isActive: true
  },
  {
    name: 'Standard Viewer',
    email: 'viewer@lms.com',
    password: 'password123',
    role: ROLES.VIEWER,
    isActive: true
  }
];

const seedUsers = async () => {
  try {
    await connectDB();
    console.log('Connected to database...');

    for (const userData of sampleUsers) {
      const userExists = await User.findOne({ email: userData.email });

      if (userExists) {
        console.log(`User ${userData.email} already exists. Updating role...`);
        // We update the role just in case the constants changed
        userExists.role = userData.role;
        await userExists.save();
        console.log(`Updated role for ${userData.email}`);
      } else {
        await User.create(userData);
        console.log(`Created user: ${userData.name} (${userData.email})`);
      }
    }

    console.log('\nSeed completed successfully!');
    console.log('Default password for all users: password123');
    process.exit();
  } catch (error) {
    console.error(`Error: ${error.message}`);
    process.exit(1);
  }
};

seedUsers();
