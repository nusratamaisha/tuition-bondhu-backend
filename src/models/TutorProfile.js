const mongoose = require('mongoose');

const tutorProfileSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true
  },
  bio: {
    type: String,
    maxlength: [1000, 'Bio cannot exceed 1000 characters']
  },
  education: [{
    degree: {
      type: String,
      required: true
    },
    institution: {
      type: String,
      required: true
    },
    fieldOfStudy: String,
    graduationYear: Number,
    cgpa: Number
  }],
  experience: {
    years: {
      type: Number,
      min: 0,
      required: [true, 'Please specify years of experience']
    },
    description: {
      type: String,
      maxlength: [1000, 'Experience description cannot exceed 1000 characters']
    }
  },
  subjectsCanTeach: [{
    subject: {
      type: String,
      required: true,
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
    levels: [{
      type: String,
      enum: ['primary', 'secondary', 'higher_secondary', 'undergraduate', 'graduate']
    }]
  }],
  qualifications: [{
    title: String,
    issuedBy: String,
    year: Number,
    description: String
  }],
  teachingStyle: {
    type: String,
    maxlength: [500, 'Teaching style description cannot exceed 500 characters']
  },
  availableFor: {
    type: String,
    enum: ['online', 'in-person', 'both'],
    default: 'both'
  },
  location: {
    district: String,
    area: String,
    willingToTravel: {
      type: Boolean,
      default: false
    },
    travelRadius: Number // in km
  },
  pricing: {
    hourlyRate: {
      min: Number,
      max: Number
    },
    monthlyRate: {
      min: Number,
      max: Number
    },
    currency: {
      type: String,
      default: 'BDT'
    },
    negotiable: {
      type: Boolean,
      default: true
    }
  },
  availability: {
    daysAvailable: [{
      type: String,
      enum: ['Saturday', 'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday']
    }],
    timeSlots: [{
      day: String,
      startTime: String,
      endTime: String
    }]
  },
  languages: [{
    type: String,
    default: 'Bengali'
  }],
  rating: {
    average: {
      type: Number,
      default: 0,
      min: 0,
      max: 5
    },
    count: {
      type: Number,
      default: 0
    }
  },
  totalStudentsTaught: {
    type: Number,
    default: 0
  },
  completedSessions: {
    type: Number,
    default: 0
  },
  isVerified: {
    type: Boolean,
    default: false
  },
  documents: [{
    type: {
      type: String,
      enum: ['degree', 'certificate', 'id', 'other']
    },
    url: String,
    uploadedAt: {
      type: Date,
      default: Date.now
    }
  }]
}, {
  timestamps: true
});

// Index for search
tutorProfileSchema.index({ 'subjectsCanTeach.subject': 1 });
tutorProfileSchema.index({ 'location.district': 1, 'location.area': 1 });
tutorProfileSchema.index({ 'rating.average': -1 });

module.exports = mongoose.model('TutorProfile', tutorProfileSchema);