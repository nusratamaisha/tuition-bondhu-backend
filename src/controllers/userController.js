const User = require('../models/User');
const StudentProfile = require('../models/StudentProfile');
const TutorProfile = require('../models/TutorProfile');

// @desc    Get user profile with role-specific data
// @route   GET /api/users/profile
// @access  Private
const getMyProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);

    let profile = null;
    if (user.role === 'student') {
      profile = await StudentProfile.findOne({ user: req.user.id });
    } else if (user.role === 'tutor') {
      profile = await TutorProfile.findOne({ user: req.user.id });
    }

    res.status(200).json({
      success: true,
      data: {
        user,
        profile
      }
    });
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Could not fetch profile'
    });
  }
};

// @desc    Create or update student profile
// @route   POST /api/users/profile/student
// @access  Private (Students only)
const createUpdateStudentProfile = async (req, res) => {
  try {
    if (req.user.role !== 'student') {
      return res.status(403).json({
        success: false,
        message: 'Only students can create student profiles'
      });
    }

    // Check if profile exists
    let profile = await StudentProfile.findOne({ user: req.user.id });

    if (profile) {
      // Update existing profile
      profile = await StudentProfile.findOneAndUpdate(
        { user: req.user.id },
        { ...req.body, user: req.user.id },
        { new: true, runValidators: true }
      );
    } else {
      // Create new profile
      profile = await StudentProfile.create({
        ...req.body,
        user: req.user.id
      });
    }

    // Update user's profileCompleted status
    await User.findByIdAndUpdate(req.user.id, { profileCompleted: true });

    res.status(200).json({
      success: true,
      data: profile
    });
  } catch (error) {
    console.error('Create/Update student profile error:', error);
    res.status(400).json({
      success: false,
      message: error.message || 'Could not create/update student profile'
    });
  }
};

// @desc    Create or update tutor profile
// @route   POST /api/users/profile/tutor
// @access  Private (Tutors only)
const createUpdateTutorProfile = async (req, res) => {
  try {
    if (req.user.role !== 'tutor') {
      return res.status(403).json({
        success: false,
        message: 'Only tutors can create tutor profiles'
      });
    }

    // Check if profile exists
    let profile = await TutorProfile.findOne({ user: req.user.id });

    if (profile) {
      // Update existing profile
      profile = await TutorProfile.findOneAndUpdate(
        { user: req.user.id },
        { ...req.body, user: req.user.id },
        { new: true, runValidators: true }
      );
    } else {
      // Create new profile
      profile = await TutorProfile.create({
        ...req.body,
        user: req.user.id
      });
    }

    // Update user's profileCompleted status
    await User.findByIdAndUpdate(req.user.id, { profileCompleted: true });

    res.status(200).json({
      success: true,
      data: profile
    });
  } catch (error) {
    console.error('Create/Update tutor profile error:', error);
    res.status(400).json({
      success: false,
      message: error.message || 'Could not create/update tutor profile'
    });
  }
};

// @desc    Get all tutors (public search)
// @route   GET /api/users/tutors
// @access  Public
const getTutors = async (req, res) => {
  try {
    const { subject, district, area, minRating, page = 1, limit = 10 } = req.query;

    // Build query
    let query = {};
    
    if (subject) {
      query['subjectsCanTeach.subject'] = subject;
    }
    
    if (district) {
      query['location.district'] = district;
    }
    
    if (area) {
      query['location.area'] = area;
    }
    
    if (minRating) {
      query['rating.average'] = { $gte: parseFloat(minRating) };
    }

    const startIndex = (page - 1) * limit;
    const total = await TutorProfile.countDocuments(query);

    const tutors = await TutorProfile.find(query)
      .populate('user', 'name email phone avatar')
      .sort('-rating.average')
      .skip(startIndex)
      .limit(parseInt(limit));

    const pagination = {};
    if (startIndex + tutors.length < total) {
      pagination.next = { page: parseInt(page) + 1, limit: parseInt(limit) };
    }
    if (startIndex > 0) {
      pagination.prev = { page: parseInt(page) - 1, limit: parseInt(limit) };
    }

    res.status(200).json({
      success: true,
      count: tutors.length,
      total,
      pagination,
      data: tutors
    });
  } catch (error) {
    console.error('Get tutors error:', error);
    res.status(500).json({
      success: false,
      message: 'Could not fetch tutors'
    });
  }
};

// @desc    Get single tutor profile
// @route   GET /api/users/tutors/:id
// @access  Public
const getTutorProfile = async (req, res) => {
  try {
    const tutor = await TutorProfile.findById(req.params.id)
      .populate('user', 'name email phone avatar');

    if (!tutor) {
      return res.status(404).json({
        success: false,
        message: 'Tutor profile not found'
      });
    }

    res.status(200).json({
      success: true,
      data: tutor
    });
  } catch (error) {
    console.error('Get tutor profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Could not fetch tutor profile'
    });
  }
};

// @desc    Delete user profile
// @route   DELETE /api/users/profile
// @access  Private
const deleteProfile = async (req, res) => {
  try {
    if (req.user.role === 'student') {
      await StudentProfile.findOneAndDelete({ user: req.user.id });
    } else if (req.user.role === 'tutor') {
      await TutorProfile.findOneAndDelete({ user: req.user.id });
    }

    // Update user's profileCompleted status
    await User.findByIdAndUpdate(req.user.id, { profileCompleted: false });

    res.status(200).json({
      success: true,
      data: {}
    });
  } catch (error) {
    console.error('Delete profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Could not delete profile'
    });
  }
};

module.exports = {
  getMyProfile,
  createUpdateStudentProfile,
  createUpdateTutorProfile,
  getTutors,
  getTutorProfile,
  deleteProfile
};