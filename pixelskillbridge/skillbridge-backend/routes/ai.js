const router = require('express').Router();
const { analyzeResume, analyzeRejection, interviewFeedback } = require('../controllers/aiController');
const auth = require('../middleware/auth');

// AI routes - optionally authenticated
const optionalAuth = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const jwt = require('jsonwebtoken');
    const User = require('../models/User');
    try {
      const decoded = jwt.verify(authHeader.split(' ')[1], process.env.JWT_SECRET);
      User.findById(decoded.id).then(user => {
        req.user = user;
        next();
      }).catch(() => next());
    } catch { next(); }
  } else {
    next();
  }
};

const { uploadMemory } = require('../middleware/upload');

router.post('/analyze-resume', optionalAuth, uploadMemory.single('resume'), analyzeResume);
router.post('/rejection-analysis', auth, analyzeRejection);
router.post('/interview-feedback', optionalAuth, interviewFeedback);

module.exports = router;
