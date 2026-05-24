const Application = require('../models/Application');
const Job = require('../models/Job');
const JobSeekerProfile = require('../models/JobSeekerProfile');
const EmployerProfile = require('../models/EmployerProfile');

exports.applyForJob = async (req, res, next) => {
  try {
    const profile = await JobSeekerProfile.findOne({ user: req.user._id });
    if (!profile) {
      return res.status(400).json({ success: false, message: 'Create a job seeker profile first.' });
    }

    const job = await Job.findById(req.params.jobId);
    if (!job) {
      return res.status(404).json({ success: false, message: 'Job not found.' });
    }

    const existingApp = await Application.findOne({ jobSeeker: profile._id, job: job._id });
    if (existingApp) {
      return res.status(400).json({ success: false, message: 'You have already applied to this job.' });
    }

    const application = await Application.create({
      jobSeeker: profile._id,
      job: job._id,
      coverLetter: req.body.coverLetter || '',
      resumeUrl: req.file ? `/uploads/${req.file.filename}` : ''
    });

    res.status(201).json({ success: true, application });
  } catch (error) {
    next(error);
  }
};

exports.getMyApplications = async (req, res, next) => {
  try {
    const profile = await JobSeekerProfile.findOne({ user: req.user._id });
    if (!profile) {
      return res.status(404).json({ success: false, message: 'Profile not found.' });
    }

    const applications = await Application.find({ jobSeeker: profile._id })
      .populate({
        path: 'job',
        populate: { path: 'employer', select: 'companyName location logo' }
      })
      .sort({ appliedDate: -1 });

    res.json({ success: true, applications });
  } catch (error) {
    next(error);
  }
};

exports.getJobApplicants = async (req, res, next) => {
  try {
    const empProfile = await EmployerProfile.findOne({ user: req.user._id });
    if (!empProfile) {
      return res.status(403).json({ success: false, message: 'Employer profile required.' });
    }

    const job = await Job.findById(req.params.jobId);
    if (!job) {
      return res.status(404).json({ success: false, message: 'Job not found.' });
    }
    if (job.employer.toString() !== empProfile._id.toString()) {
      return res.status(403).json({ success: false, message: 'You can only view applicants for your own jobs.' });
    }

    const applications = await Application.find({ job: job._id })
      .populate({
        path: 'jobSeeker',
        populate: { path: 'user', select: 'username email' }
      })
      .sort({ appliedDate: -1 });

    res.json({ success: true, applications });
  } catch (error) {
    next(error);
  }
};

exports.updateApplicationStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const validStatuses = ['APPLIED', 'SHORTLISTED', 'INTERVIEW', 'SELECTED', 'REJECTED'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ success: false, message: `Invalid status. Must be one of: ${validStatuses.join(', ')}` });
    }

    const application = await Application.findById(req.params.id).populate('job');
    if (!application) {
      return res.status(404).json({ success: false, message: 'Application not found.' });
    }

    const empProfile = await EmployerProfile.findOne({ user: req.user._id });
    if (!empProfile || application.job.employer.toString() !== empProfile._id.toString()) {
      return res.status(403).json({ success: false, message: 'You can only manage applicants for your own jobs.' });
    }

    application.status = status;
    await application.save();

    res.json({ success: true, application });
  } catch (error) {
    next(error);
  }
};

exports.withdrawApplication = async (req, res, next) => {
  try {
    const profile = await JobSeekerProfile.findOne({ user: req.user._id });
    if (!profile) {
      return res.status(403).json({ success: false, message: 'Profile not found.' });
    }

    const application = await Application.findById(req.params.id);
    if (!application) {
      return res.status(404).json({ success: false, message: 'Application not found.' });
    }
    if (application.jobSeeker.toString() !== profile._id.toString()) {
      return res.status(403).json({ success: false, message: 'You can only withdraw your own applications.' });
    }

    await Application.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Application withdrawn.' });
  } catch (error) {
    next(error);
  }
};
