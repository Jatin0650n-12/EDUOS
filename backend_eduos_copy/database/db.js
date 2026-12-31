const mongoose = require('mongoose');
require('dotenv').config();

module.exports = async function connectDb() {
  if (!process.env.MONGODB_URI) throw new Error('Set MONGODB_URI before starting EduOS');
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Database connected');
  } catch {
    console.error('Database connection failed. Check MONGODB_URI and database access.');
    process.exit(1);
  }
};
