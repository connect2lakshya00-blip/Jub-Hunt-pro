const express = require('express');
const router = express.Router();
const { autoApply } = require('../controllers/applyController');
const { optionalAuth } = require('../middleware/auth');

// optionalAuth: works with or without a token (tracks if logged in)
router.post('/', optionalAuth, autoApply);

module.exports = router;
