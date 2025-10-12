const mongoose = require('mongoose');

const jobSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Please provide a job title'],
    trim: true,
    maxlength: [100, 'Title cannot be more than 100 characters']
  },
  description: {
    type: String,
    required: [true, 'Please provide a job description'],
    maxlength: [2000, 'Description cannot be more than 2000 characters']
  },
  subject: {
    type: String,
    required: [true, 'Please specify the subject'],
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
  },
  level: {
    type: String,
    required: [true, 'Please specify the education level'],
    enum: ['primary', 'secondary', 'higher_secondary', 'undergraduate', 'graduate']
  },
  sessionType: {
    type: String,
    enum: ['online', 'in-person', 'both'],
    default: 'both'
  },
  location: {
    district: {
      type: String,
      required: [true, 'Please provide district']
    },
    area: {
      type: String,
      required: [true, 'Please provide area']
    },
    address: String
  },
  budget: {
    min: {
      type: Number,
      required: [true, 'Please provide minimum budget']
    },
    max: {
      type: Number,
      required: [true, 'Please provide maximum budget']
    },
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
  schedule: {
    daysPerWeek: {
      type: Number,
      min: 1,
      max: 7
    },
    duration: {
      type: Number, // in minutes
      min: 30
    },
    preferredDays: [String],
    preferredTime: String
  },
  requirements: {
    type: String,
    maxlength: [1000, 'Requirements cannot be more than 1000 characters']
  },
  postedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  status: {
    type: String,
    enum: ['active', 'filled', 'closed', 'expired'],
    default: 'active'
  },
  applicationsCount: {
    type: Number,
    default: 0
  },
  expiresAt: {
    type: Date,
    default: function() {
      // Default expiry is 30 days from now
      return new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
    }
  },
  viewsCount: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Index for search optimization
jobSchema.index({ subject: 1, level: 1, status: 1 });
jobSchema.index({ 'location.district': 1, 'location.area': 1 });
jobSchema.index({ createdAt: -1 });

// Virtual for applications
jobSchema.virtual('applications', {
  ref: 'Application',
  localField: '_id',
  foreignField: 'job',
  justOne: false
});

// Check if job is expired
jobSchema.methods.isExpired = function() {
  return this.expiresAt < Date.now();
};

// Auto-update status if expired
jobSchema.pre('save', function(next) {
  if (this.isExpired() && this.status === 'active') {
    this.status = 'expired';
  }
  next();
});

module.exports = mongoose.model('Job', jobSchema);