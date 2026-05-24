const Job = require('../models/Job');
const EmployerProfile = require('../models/EmployerProfile');

exports.getAllJobs = async (req, res, next) => {
  try {
    const { search, location, jobType, page = 1, limit = 12 } = req.query;
    const query = { isActive: true };

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }
    if (location) query.location = { $regex: location, $options: 'i' };
    if (jobType) query.jobType = jobType;

    const total = await Job.countDocuments(query);
    const jobs = await Job.find(query)
      .populate({ path: 'employer', select: 'companyName industry location logo' })
      .sort({ postedDate: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));

    res.json({ success: true, jobs, total, page: Number(page), pages: Math.ceil(total / limit) });
  } catch (error) {
    next(error);
  }
};

exports.getJobById = async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.id)
      .populate({ path: 'employer', select: 'companyName industry location description contactEmail contactPhone logo' });

    if (!job) {
      return res.status(404).json({ success: false, message: 'Job not found.' });
    }
    res.json({ success: true, job });
  } catch (error) {
    next(error);
  }
};

exports.getEmployerJobs = async (req, res, next) => {
  try {
    const profile = await EmployerProfile.findOne({ user: req.user._id });
    if (!profile) {
      return res.status(404).json({ success: false, message: 'Create an employer profile first.' });
    }

    const jobs = await Job.find({ employer: profile._id }).sort({ postedDate: -1 });
    res.json({ success: true, jobs });
  } catch (error) {
    next(error);
  }
};

exports.createJob = async (req, res, next) => {
  try {
    const profile = await EmployerProfile.findOne({ user: req.user._id });
    if (!profile) {
      return res.status(400).json({ success: false, message: 'Create an employer profile first.' });
    }

    const job = await Job.create({ ...req.body, employer: profile._id });
    res.status(201).json({ success: true, job });
  } catch (error) {
    next(error);
  }
};

exports.updateJob = async (req, res, next) => {
  try {
    const profile = await EmployerProfile.findOne({ user: req.user._id });
    if (!profile) {
      return res.status(403).json({ success: false, message: 'Forbidden.' });
    }

    const job = await Job.findById(req.params.id);
    if (!job) {
      return res.status(404).json({ success: false, message: 'Job not found.' });
    }
    if (job.employer.toString() !== profile._id.toString()) {
      return res.status(403).json({ success: false, message: 'You can only update your own jobs.' });
    }

    const updated = await Job.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    res.json({ success: true, job: updated });
  } catch (error) {
    next(error);
  }
};

exports.deleteJob = async (req, res, next) => {
  try {
    const profile = await EmployerProfile.findOne({ user: req.user._id });
    if (!profile) {
      return res.status(403).json({ success: false, message: 'Forbidden.' });
    }

    const job = await Job.findById(req.params.id);
    if (!job) {
      return res.status(404).json({ success: false, message: 'Job not found.' });
    }
    if (job.employer.toString() !== profile._id.toString()) {
      return res.status(403).json({ success: false, message: 'You can only delete your own jobs.' });
    }

    await Job.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Job deleted.' });
  } catch (error) {
    next(error);
  }
};
