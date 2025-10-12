const mongoose = require('mongoose');

const applicationSchema = new mongoose.Schema({
  job: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Job',
    required: [true, 'Job reference is required']
  },
  applicant: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Applicant reference is required']
  },
  coverLetter: {
    type: String,
    required: [true, 'Please provide a cover letter'],
    maxlength: [1000, 'Cover letter cannot exceed 1000 characters']
  },
  proposedRate: {
    amount: {
      type: Number,
      required: [true, 'Please provide your proposed rate']
    },
    per: {
      type: String,
      enum: ['hour', 'month'],
      required: true
    },
    currency: {
      type: String,
      default: 'BDT'
    }
  },
  availability: {
    startDate: {
      type: Date,
      required: [true, 'Please specify when you can start']
    },
    daysAvailable: [{
      type: String,
      enum: ['Saturday', 'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday']
    }],
    timeSlots: String
  },
  experience: {
    type: String,
    maxlength: [500, 'Experience description cannot exceed 500 characters']
  },
  status: {
    type: String,
    enum: ['pending', 'shortlisted', 'accepted', 'rejected', 'withdrawn'],
    default: 'pending'
  },
  studentNote: {
    type: String,
    maxlength: [500, 'Note cannot exceed 500 characters']
  },
  statusHistory: [{
    status: String,
    changedAt: {
      type: Date,
      default: Date.now
    },
    note: String
  }]
}, {
  timestamps: true
});

// Index for queries
applicationSchema.index({ job: 1, applicant: 1 }, { unique: true }); // One application per tutor per job
applicationSchema.index({ applicant: 1, status: 1 });
applicationSchema.index({ job: 1, status: 1 });
applicationSchema.index({ createdAt: -1 });

// Update job's application count when application is created
applicationSchema.post('save', async function() {
  const Job = mongoose.model('Job');
  await Job.findByIdAndUpdate(this.job, {
    $inc: { applicationsCount: 1 }
  });
});

// Update job's application count when application is deleted
applicationSchema.post('deleteOne', { document: true }, async function() {
  const Job = mongoose.model('Job');
  await Job.findByIdAndUpdate(this.job, {
    $inc: { applicationsCount: -1 }
  });
});

// Track status changes
applicationSchema.pre('save', function(next) {
  if (this.isModified('status')) {
    this.statusHistory.push({
      status: this.status,
      changedAt: new Date()
    });
  }
  next();
});

module.exports = mongoose.model('Application', applicationSchema);