const fs = require('fs');
const path = require('path');
const JobSeekerProfile = require('../models/JobSeekerProfile');

const getJobRoles = () => {
  const filePath = path.join(__dirname, '..', 'data', 'jobRoles.json');
  return JSON.parse(fs.readFileSync(filePath, 'utf-8'));
};

exports.matchSkills = async (req, res, next) => {
  try {
    let userSkills = req.body.skills || [];

    // If authenticated and no skills provided, pull from profile
    if (userSkills.length === 0 && req.user) {
      const profile = await JobSeekerProfile.findOne({ user: req.user._id });
      if (profile) userSkills = profile.skills;
    }

    const userSkillsLower = userSkills.map(s => s.toLowerCase().trim());

    const results = getJobRoles().map(role => {
      const required = role.requiredSkills.map(s => s.toLowerCase());
      const matched = required.filter(s => userSkillsLower.includes(s));
      const missing = required.filter(s => !userSkillsLower.includes(s));
      const matchPct = Math.round((matched.length / required.length) * 100);

      let readinessLevel = 'Beginner';
      if (matchPct >= 80) readinessLevel = 'Expert';
      else if (matchPct >= 60) readinessLevel = 'Advanced';
      else if (matchPct >= 40) readinessLevel = 'Intermediate';
      else if (matchPct >= 20) readinessLevel = 'Beginner';

      return {
        id: role.id,
        title: role.title,
        icon: role.icon,
        description: role.description,
        matchPercentage: matchPct,
        matchedSkills: matched,
        missingSkills: missing,
        nicehaveSkills: role.nicehaveSkills,
        readinessLevel,
        averageSalary: role.averageSalary,
        demandLevel: role.demandLevel
      };
    });

    results.sort((a, b) => b.matchPercentage - a.matchPercentage);
    res.json({ success: true, results });
  } catch (error) {
    next(error);
  }
};

exports.getRoadmap = async (req, res, next) => {
  try {
    const role = getJobRoles().find(r => r.id === req.params.roleId);
    if (!role) return res.status(404).json({ success: false, message: 'Role not found' });

    res.json({
      success: true,
      roleId: role.id,
      title: role.title,
      roadmap: role.roadmap,
      projects: role.projects,
      softSkills: role.softSkills,
      platforms: role.platforms
    });
  } catch (error) {
    next(error);
  }
};

exports.getAllRoles = async (req, res) => {
  const summary = getJobRoles().map(({ id, title, icon, description, averageSalary, demandLevel }) => ({
    id, title, icon, description, averageSalary, demandLevel
  }));
  res.json({ success: true, roles: summary });
};

exports.getAllSkills = async (req, res) => {
  const allSkills = new Set();
  getJobRoles().forEach(role => {
    role.requiredSkills.forEach(s => allSkills.add(s));
    role.nicehaveSkills.forEach(s => allSkills.add(s));
  });
  res.json({ success: true, skills: [...allSkills].sort() });
};
