const mongoose = require('mongoose');
const dotenv = require('dotenv');
const connectDB = require('./config/db');
const User = require('./models/User');

// Load env vars
dotenv.config();

const fixAdminRole = async () => {
  try {
    await connectDB();

    const email = 'admin@sportify.com';
    
    console.log(`Searching for user with email: ${email}...`);
    const user = await User.findOne({ email });

    if (!user) {
      console.log('User not found!');
      process.exit(1);
    }

    console.log(`User found: ${user.name}`);
    console.log(`Current Role: ${user.role}`);

    // Update role to SUPERADMIN (100)
    user.role = 100;
    await user.save();

    console.log('Successfully updated user role to 100 (SUPERADMIN)');
    
    process.exit();
  } catch (error) {
    console.error(`Error: ${error.message}`);
    process.exit(1);
  }
};

fixAdminRole();
