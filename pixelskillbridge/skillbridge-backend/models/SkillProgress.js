const mongoose = require('mongoose');

const skillProgressSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true
  },
  verifiedSkills: [{
    skillName: { type: String, trim: true },
    verifiedAt: { type: Date, default: Date.now },
    score: { type: Number, default: 0 }
  }],
  quizScores: [{
    category: { type: String },
    score: { type: Number },
    total: { type: Number },
    passed: { type: Boolean },
    takenAt: { type: Date, default: Date.now }
  }],
  certificates: [{
    name: { type: String, trim: true },
    issuer: { type: String, trim: true, default: '' },
    uploadDate: { type: Date, default: Date.now },
    fileUrl: { type: String, default: '' }
  }],
  progressScore: {
    type: Number,
    default: 0,
    min: 0,
    max: 100
  },
  completedRoles: [{
    roleId: { type: String },
    completedAt: { type: Date, default: Date.now }
  }],
  resumeAnalysis: {
    lastAnalyzedAt: { type: Date },
    extractedSkills: [{ type: String }],
    recommendations: [{ type: String }],
    progressStage: { type: String, default: 'Beginner' }
  }
}, { timestamps: true });

module.exports = mongoose.model('SkillProgress', skillProgressSchema);
