const router = require('express').Router();
const { getProgress, addCertificate, completeRole, updateProgress } = require('../controllers/progressController');
const auth = require('../middleware/auth');
const authorize = require('../middleware/roleAuth');

const { upload } = require('../middleware/upload');

router.get('/', auth, authorize('JOBSEEKER'), getProgress);
router.post('/certificate', auth, authorize('JOBSEEKER'), upload.single('certificate'), addCertificate);
router.post('/complete-role', auth, authorize('JOBSEEKER'), completeRole);
router.put('/update', auth, authorize('JOBSEEKER'), updateProgress);

module.exports = router;
