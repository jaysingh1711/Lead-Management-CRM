const mongoose = require('mongoose');
const { Sequelize } = require('sequelize');
const path = require('path');

let dbType = 'sqlite';
let sequelizeInstance = null;
let mongooseInstance = null;

async function connectDB() {
  const mongoUri = process.env.MONGODB_URI;

  if (mongoUri && mongoUri.trim() !== '') {
    try {
      mongooseInstance = await mongoose.connect(mongoUri);
      dbType = 'mongodb';
      console.log('Successfully connected to MongoDB via Mongoose.');
    } catch (error) {
      console.error('Error connecting to MongoDB:', error.message);
      console.log('Falling back to SQLite...');
      await connectSqlite();
    }
  } else {
    await connectSqlite();
  }

  return { dbType, sequelizeInstance, mongooseInstance };
}

async function connectSqlite() {
  try {
    const storagePath = process.env.SQLITE_STORAGE || './database.sqlite';
    const absolutePath = path.resolve(storagePath);
    
    sequelizeInstance = new Sequelize({
      dialect: 'sqlite',
      storage: absolutePath,
      logging: false, // Set to console.log to see SQL queries in console
    });

    await sequelizeInstance.authenticate();
    dbType = 'sqlite';
    console.log(`Successfully connected to SQLite database at: ${absolutePath}`);
  } catch (error) {
    console.error('Failed to initialize SQLite database:', error);
    throw error;
  }
}

function getDbType() {
  return dbType;
}

function getSequelize() {
  return sequelizeInstance;
}

module.exports = {
  connectDB,
  getDbType,
  getSequelize
};
