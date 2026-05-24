const router = require('express').Router();
const { matchSkills, getRoadmap, getAllRoles, getAllSkills } = require('../controllers/skillController');
const auth = require('../middleware/auth');

// These endpoints work with or without auth
router.post('/match', (req, res, next) => {
  // Try to attach user if token exists, but don't require it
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
}, matchSkills);

router.get('/roadmap/:roleId', getRoadmap);
router.get('/roles', getAllRoles);
router.get('/skills', getAllSkills);

module.exports = router;
