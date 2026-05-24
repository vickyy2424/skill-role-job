const router = require('express').Router();
const { getAllJobs, getJobById, getEmployerJobs, createJob, updateJob, deleteJob } = require('../controllers/jobController');
const auth = require('../middleware/auth');
const authorize = require('../middleware/roleAuth');

router.get('/', getAllJobs);
router.get('/employer', auth, authorize('EMPLOYER'), getEmployerJobs);
router.get('/:id', getJobById);
router.post('/', auth, authorize('EMPLOYER'), createJob);
router.put('/:id', auth, authorize('EMPLOYER'), updateJob);
router.delete('/:id', auth, authorize('EMPLOYER'), deleteJob);

module.exports = router;
