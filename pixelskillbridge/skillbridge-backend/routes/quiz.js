const router = require('express').Router();
const { getQuestions, submitQuiz } = require('../controllers/quizController');
const auth = require('../middleware/auth');

router.get('/', getQuestions);

// Submit works with or without auth
router.post('/submit', (req, res, next) => {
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
}, submitQuiz);

module.exports = router;
