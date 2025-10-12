const express = require('express');
const {
  applyToJob,
  getJobApplications,
  getMyApplications,
  getApplication,
  updateApplicationStatus,
  withdrawApplication,
  deleteApplication
} = require('../controllers/applicationController');

const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// All routes are protected
router.use(protect);

// Tutor routes
router.post('/', authorize('tutor'), applyToJob);
router.get('/my-applications', authorize('tutor'), getMyApplications);
router.put('/:id/withdraw', authorize('tutor'), withdrawApplication);

// Student routes
router.get('/job/:jobId', getJobApplications);
router.put('/:id/status', updateApplicationStatus);

// Both tutors and students
router.get('/:id', getApplication);
router.delete('/:id', deleteApplication);

module.exports = router;