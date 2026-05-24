const SkillProgress = require('../models/SkillProgress');

exports.getProgress = async (req, res, next) => {
  try {
    let progress = await SkillProgress.findOne({ user: req.user._id });
    if (!progress) {
      progress = await SkillProgress.create({ user: req.user._id });
    }
    res.json({ success: true, progress });
  } catch (error) {
    next(error);
  }
};

exports.addCertificate = async (req, res, next) => {
  try {
    const { name, issuer } = req.body;
    const fileUrl = req.file ? `/uploads/${req.file.filename}` : '';
    if (!name) {
      return res.status(400).json({ success: false, message: 'Certificate name is required.' });
    }

    let progress = await SkillProgress.findOne({ user: req.user._id });
    if (!progress) {
      progress = await SkillProgress.create({ user: req.user._id });
    }

    progress.certificates.push({ name, issuer: issuer || '', fileUrl: fileUrl || '' });

    // Recalculate progress score
    const avgQuizScore = progress.quizScores.length > 0
      ? progress.quizScores.reduce((sum, q) => sum + q.score, 0) / progress.quizScores.length
      : 0;
    const certBonus = progress.certificates.length * 5;
    const skillBonus = progress.verifiedSkills.length * 3;
    progress.progressScore = Math.min(100, Math.round(avgQuizScore * 0.5 + certBonus + skillBonus));

    await progress.save();
    res.status(201).json({ success: true, progress });
  } catch (error) {
    next(error);
  }
};

exports.completeRole = async (req, res, next) => {
  try {
    const { roleId } = req.body;
    if (!roleId) {
      return res.status(400).json({ success: false, message: 'Role ID is required.' });
    }

    let progress = await SkillProgress.findOne({ user: req.user._id });
    if (!progress) {
      progress = await SkillProgress.create({ user: req.user._id });
    }

    const alreadyCompleted = progress.completedRoles.find(r => r.roleId === roleId);
    if (alreadyCompleted) {
      return res.status(400).json({ success: false, message: 'Role already completed.' });
    }

    progress.completedRoles.push({ roleId });

    // Boost progress score for completion
    progress.progressScore = Math.min(100, progress.progressScore + 15);

    await progress.save();
    res.json({ success: true, progress });
  } catch (error) {
    next(error);
  }
};

exports.updateProgress = async (req, res, next) => {
  try {
    let progress = await SkillProgress.findOne({ user: req.user._id });
    if (!progress) {
      progress = await SkillProgress.create({ user: req.user._id });
    }

    // Recalculate progress score
    const avgQuizScore = progress.quizScores.length > 0
      ? progress.quizScores.reduce((sum, q) => sum + q.score, 0) / progress.quizScores.length
      : 0;
    const certBonus = progress.certificates.length * 5;
    const skillBonus = progress.verifiedSkills.length * 3;
    const roleBonus = progress.completedRoles.length * 15;
    progress.progressScore = Math.min(100, Math.round(avgQuizScore * 0.5 + certBonus + skillBonus + roleBonus));

    await progress.save();
    res.json({ success: true, progress });
  } catch (error) {
    next(error);
  }
};
