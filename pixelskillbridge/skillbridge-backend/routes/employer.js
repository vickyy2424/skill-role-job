const router = require('express').Router();
const { getProfile, createProfile, updateProfile, deleteProfile, getAllEmployers } = require('../controllers/employerController');
const auth = require('../middleware/auth');
const authorize = require('../middleware/roleAuth');

router.get('/all', getAllEmployers);
router.get('/profile', auth, authorize('EMPLOYER'), getProfile);
router.post('/profile', auth, authorize('EMPLOYER'), createProfile);
router.put('/profile', auth, authorize('EMPLOYER'), updateProfile);
router.delete('/profile', auth, authorize('EMPLOYER'), deleteProfile);

module.exports = router;
