const router = require('express').Router();
const { applyForJob, getMyApplications, getJobApplicants, updateApplicationStatus, withdrawApplication } = require('../controllers/applicationController');
const auth = require('../middleware/auth');
const authorize = require('../middleware/roleAuth');
const { upload } = require('../middleware/upload');

router.post('/apply/:jobId', auth, authorize('JOBSEEKER'), upload.single('resume'), applyForJob);
router.get('/my', auth, authorize('JOBSEEKER'), getMyApplications);
router.get('/job/:jobId', auth, authorize('EMPLOYER'), getJobApplicants);
router.put('/:id/status', auth, authorize('EMPLOYER'), updateApplicationStatus);
router.delete('/:id', auth, authorize('JOBSEEKER'), withdrawApplication);

module.exports = router;
