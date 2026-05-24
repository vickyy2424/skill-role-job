const router = require('express').Router();
const { getProfile, createProfile, updateProfile, deleteProfile } = require('../controllers/jobseekerController');
const auth = require('../middleware/auth');
const authorize = require('../middleware/roleAuth');

router.get('/profile', auth, authorize('JOBSEEKER'), getProfile);
router.post('/profile', auth, authorize('JOBSEEKER'), createProfile);
router.put('/profile', auth, authorize('JOBSEEKER'), updateProfile);
router.delete('/profile', auth, authorize('JOBSEEKER'), deleteProfile);

module.exports = router;
