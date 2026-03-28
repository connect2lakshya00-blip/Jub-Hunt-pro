const express = require('express');
const router = express.Router();
const { getAllJobs, filterJobs, saveJob, getSavedJobs, getAppliedJobs } = require('../controllers/jobController');
const { protect } = require('../middleware/auth');

// Public routes
router.get('/', getAllJobs);
router.post('/filter', filterJobs);

// Protected routes (require login)
router.post('/save', protect, saveJob);
router.get('/saved', protect, getSavedJobs);
router.get('/applied', protect, getAppliedJobs);

module.exports = router;
