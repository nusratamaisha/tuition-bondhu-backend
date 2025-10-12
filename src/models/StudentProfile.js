const mongoose = require('mongoose');

const studentProfileSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true
  },
  class: {
    type: String,
    enum: ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12', 'undergraduate', 'graduate'],
    required: [true, 'Please specify your class/grade']
  },
  institution: {
    name: {
      type: String,
      required: [true, 'Please provide institution name']
    },
    type: {
      type: String,
      enum: ['school', 'college', 'university', 'other']
    }
  },
  subjectsNeeded: [{
    type: String,
    enum: [
      'Mathematics',
      'Physics',
      'Chemistry',
      'Biology',
      'English',
      'Bengali',
      'Computer Science',
      'Economics',
      'Accounting',
      'Statistics',
      'History',
      'Geography',
      'Other'
    ]
  }],
  preferredSessionType: {
    type: String,
    enum: ['online', 'in-person', 'both'],
    default: 'both'
  },
  location: {
    district: String,
    area: String,
    address: String
  },
  budget: {
    min: Number,
    max: Number,
    currency: {
      type: String,
      default: 'BDT'
    },
    per: {
      type: String,
      enum: ['hour', 'month'],
      default: 'month'
    }
  },
  learningGoals: {
    type: String,
    maxlength: [500, 'Learning goals cannot exceed 500 characters']
  },
  schedule: {
    daysPerWeek: {
      type: Number,
      min: 1,
      max: 7
    },
    preferredDays: [String],
    preferredTime: String
  },
  parentInfo: {
    name: String,
    phone: String,
    relation: String
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('StudentProfile', studentProfileSchema);