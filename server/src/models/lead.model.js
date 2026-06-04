const mongoose = require('mongoose');
const { DataTypes } = require('sequelize');

// --- MongoDB / Mongoose Lead Schema ---
const MongoLeadSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    trim: true,
    lowercase: true,
    match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please fill a valid email address']
  },
  phone: {
    type: String,
    required: [true, 'Phone number is required'],
    trim: true
  },
  company: {
    type: String,
    required: [true, 'Company name is required'],
    trim: true
  },
  status: {
    type: String,
    enum: {
      values: ['New', 'Contacted', 'Qualified', 'Converted', 'Lost'],
      message: 'Status must be New, Contacted, Qualified, Converted, or Lost'
    },
    default: 'New',
    required: true
  },
  notes: {
    type: String,
    default: ''
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

const MongoLead = mongoose.models.Lead || mongoose.model('Lead', MongoLeadSchema);

// --- SQLite / Sequelize Lead Model ---
const defineSqliteLead = (sequelize) => {
  return sequelize.define('Lead', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        notEmpty: { msg: 'Name is required' }
      }
    },
    email: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        isEmail: { msg: 'Please provide a valid email address' },
        notEmpty: { msg: 'Email is required' }
      }
    },
    phone: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        notEmpty: { msg: 'Phone number is required' }
      }
    },
    company: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        notEmpty: { msg: 'Company name is required' }
      }
    },
    status: {
      type: DataTypes.ENUM('New', 'Contacted', 'Qualified', 'Converted', 'Lost'),
      defaultValue: 'New',
      allowNull: false,
      validate: {
        isIn: {
          args: [['New', 'Contacted', 'Qualified', 'Converted', 'Lost']],
          msg: 'Status must be New, Contacted, Qualified, Converted, or Lost'
        }
      }
    },
    notes: {
      type: DataTypes.TEXT,
      defaultValue: ''
    },
    createdAt: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW
    }
  }, {
    timestamps: false // We handle createdAt manually or let it default
  });
};

module.exports = {
  MongoLead,
  defineSqliteLead
};
