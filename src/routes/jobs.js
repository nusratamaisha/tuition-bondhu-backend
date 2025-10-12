const express = require('express');
const {
  getJobs,
  getJob,
  createJob,
  updateJob,
  deleteJob,
  getMyJobs
} = require('../controllers/jobController');

const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// Protected routes (more specific first)
router.get('/my-jobs', protect, getMyJobs);
router.post('/', protect, authorize('student'), createJob);
router.put('/:id', protect, updateJob);
router.delete('/:id', protect, deleteJob);

// Public routes
router.get('/', getJobs);
router.get('/:id', getJob);

module.exports = router;