const Application = require('../models/Application');
const Job = require('../models/Job');
const User = require('../models/User');

// @desc    Apply to a job
// @route   POST /api/applications
// @access  Private (Tutors only)
const applyToJob = async (req, res) => {
  try {
    const { jobId, coverLetter, proposedRate, availability, experience } = req.body;

    // Check if user is a tutor
    if (req.user.role !== 'tutor') {
      return res.status(403).json({
        success: false,
        message: 'Only tutors can apply to jobs'
      });
    }

    // Check if job exists and is active
    const job = await Job.findById(jobId);
    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job not found'
      });
    }

    if (job.status !== 'active') {
      return res.status(400).json({
        success: false,
        message: 'This job is no longer accepting applications'
      });
    }

    // Check if tutor already applied
    const existingApplication = await Application.findOne({
      job: jobId,
      applicant: req.user.id
    });

    if (existingApplication) {
      return res.status(400).json({
        success: false,
        message: 'You have already applied to this job'
      });
    }

    // Create application
    const application = await Application.create({
      job: jobId,
      applicant: req.user.id,
      coverLetter,
      proposedRate,
      availability,
      experience
    });

    // Populate applicant details
    await application.populate('applicant', 'name email phone');

    res.status(201).json({
      success: true,
      data: application
    });
  } catch (error) {
    console.error('Apply to job error:', error);
    res.status(400).json({
      success: false,
      message: error.message || 'Could not submit application'
    });
  }
};

// @desc    Get all applications for a job
// @route   GET /api/applications/job/:jobId
// @access  Private (Job owner only)
const getJobApplications = async (req, res) => {
  try {
    const job = await Job.findById(req.params.jobId);

    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job not found'
      });
    }

    // Check if user is the job owner
    if (job.postedBy.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to view applications for this job'
      });
    }

    const applications = await Application.find({ job: req.params.jobId })
      .populate('applicant', 'name email phone avatar')
      .sort('-createdAt');

    res.status(200).json({
      success: true,
      count: applications.length,
      data: applications
    });
  } catch (error) {
    console.error('Get job applications error:', error);
    res.status(500).json({
      success: false,
      message: 'Could not fetch applications'
    });
  }
};

// @desc    Get tutor's own applications
// @route   GET /api/applications/my-applications
// @access  Private (Tutors only)
const getMyApplications = async (req, res) => {
  try {
    if (req.user.role !== 'tutor') {
      return res.status(403).json({
        success: false,
        message: 'Only tutors can view their applications'
      });
    }

    const { status } = req.query;
    let query = { applicant: req.user.id };

    if (status) {
      query.status = status;
    }

    const applications = await Application.find(query)
      .populate({
        path: 'job',
        populate: {
          path: 'postedBy',
          select: 'name email phone'
        }
      })
      .sort('-createdAt');

    res.status(200).json({
      success: true,
      count: applications.length,
      data: applications
    });
  } catch (error) {
    console.error('Get my applications error:', error);
    res.status(500).json({
      success: false,
      message: 'Could not fetch your applications'
    });
  }
};

// @desc    Get single application
// @route   GET /api/applications/:id
// @access  Private (Application owner or job owner)
const getApplication = async (req, res) => {
  try {
    const application = await Application.findById(req.params.id)
      .populate('applicant', 'name email phone avatar')
      .populate({
        path: 'job',
        populate: {
          path: 'postedBy',
          select: 'name email phone'
        }
      });

    if (!application) {
      return res.status(404).json({
        success: false,
        message: 'Application not found'
      });
    }

    // Check if user is authorized
    const isApplicant = application.applicant._id.toString() === req.user.id;
    const isJobOwner = application.job.postedBy._id.toString() === req.user.id;

    if (!isApplicant && !isJobOwner) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to view this application'
      });
    }

    res.status(200).json({
      success: true,
      data: application
    });
  } catch (error) {
    console.error('Get application error:', error);
    res.status(500).json({
      success: false,
      message: 'Could not fetch application'
    });
  }
};

// @desc    Update application status (shortlist, accept, reject)
// @route   PUT /api/applications/:id/status
// @access  Private (Job owner only)
const updateApplicationStatus = async (req, res) => {
  try {
    const { status, note } = req.body;

    const application = await Application.findById(req.params.id).populate('job');

    if (!application) {
      return res.status(404).json({
        success: false,
        message: 'Application not found'
      });
    }

    // Check if user is the job owner
    if (application.job.postedBy.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this application'
      });
    }

    // Validate status
    const validStatuses = ['shortlisted', 'accepted', 'rejected'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid status'
      });
    }

    application.status = status;
    if (note) {
      application.studentNote = note;
    }

    await application.save();

    // If accepted, update job status to filled
    if (status === 'accepted') {
      await Job.findByIdAndUpdate(application.job._id, { status: 'filled' });
    }

    res.status(200).json({
      success: true,
      data: application
    });
  } catch (error) {
    console.error('Update application status error:', error);
    res.status(400).json({
      success: false,
      message: 'Could not update application status'
    });
  }
};

// @desc    Withdraw application
// @route   PUT /api/applications/:id/withdraw
// @access  Private (Applicant only)
const withdrawApplication = async (req, res) => {
  try {
    const application = await Application.findById(req.params.id);

    if (!application) {
      return res.status(404).json({
        success: false,
        message: 'Application not found'
      });
    }

    // Check if user is the applicant
    if (application.applicant.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to withdraw this application'
      });
    }

    // Can only withdraw pending or shortlisted applications
    if (!['pending', 'shortlisted'].includes(application.status)) {
      return res.status(400).json({
        success: false,
        message: 'Cannot withdraw this application'
      });
    }

    application.status = 'withdrawn';
    await application.save();

    res.status(200).json({
      success: true,
      data: application
    });
  } catch (error) {
    console.error('Withdraw application error:', error);
    res.status(400).json({
      success: false,
      message: 'Could not withdraw application'
    });
  }
};

// @desc    Delete application
// @route   DELETE /api/applications/:id
// @access  Private (Applicant only, if status is pending)
const deleteApplication = async (req, res) => {
  try {
    const application = await Application.findById(req.params.id);

    if (!application) {
      return res.status(404).json({
        success: false,
        message: 'Application not found'
      });
    }

    // Check if user is the applicant
    if (application.applicant.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this application'
      });
    }

    // Can only delete pending applications
    if (application.status !== 'pending') {
      return res.status(400).json({
        success: false,
        message: 'Can only delete pending applications'
      });
    }

    await application.deleteOne();

    res.status(200).json({
      success: true,
      data: {}
    });
  } catch (error) {
    console.error('Delete application error:', error);
    res.status(500).json({
      success: false,
      message: 'Could not delete application'
    });
  }
};

module.exports = {
  applyToJob,
  getJobApplications,
  getMyApplications,
  getApplication,
  updateApplicationStatus,
  withdrawApplication,
  deleteApplication
};