const express = require('express');
const {
  getMyProfile,
  createUpdateStudentProfile,
  createUpdateTutorProfile,
  getTutors,
  getTutorProfile,
  deleteProfile
} = require('../controllers/userController');

const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// Public routes
router.get('/tutors', getTutors);
router.get('/tutors/:id', getTutorProfile);

// Protected routes
router.get('/profile', protect, getMyProfile);
router.post('/profile/student', protect, authorize('student'), createUpdateStudentProfile);
router.post('/profile/tutor', protect, authorize('tutor'), createUpdateTutorProfile);
router.delete('/profile', protect, deleteProfile);

module.exports = router;