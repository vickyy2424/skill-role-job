const mongoose = require('mongoose');

const applicationSchema = new mongoose.Schema({
  jobSeeker: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'JobSeekerProfile',
    required: true
  },
  job: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Job',
    required: true
  },
  appliedDate: {
    type: Date,
    default: Date.now
  },
  status: {
    type: String,
    enum: ['APPLIED', 'SHORTLISTED', 'INTERVIEW', 'SELECTED', 'REJECTED'],
    default: 'APPLIED'
  },
  coverLetter: {
    type: String,
    default: ''
  },
  resumeUrl: {
    type: String,
    default: ''
  }
}, { timestamps: true });

// Prevent duplicate applications
applicationSchema.index({ jobSeeker: 1, job: 1 }, { unique: true });

module.exports = mongoose.model('Application', applicationSchema);
