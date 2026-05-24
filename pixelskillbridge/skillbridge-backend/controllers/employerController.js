const EmployerProfile = require('../models/EmployerProfile');

exports.getProfile = async (req, res, next) => {
  try {
    const profile = await EmployerProfile.findOne({ user: req.user._id }).populate('user', 'username email');
    if (!profile) {
      return res.status(404).json({ success: false, message: 'Employer profile not found. Please create one.' });
    }
    res.json({ success: true, profile });
  } catch (error) {
    next(error);
  }
};

exports.createProfile = async (req, res, next) => {
  try {
    const exists = await EmployerProfile.findOne({ user: req.user._id });
    if (exists) {
      return res.status(400).json({ success: false, message: 'Profile already exists. Use PUT to update.' });
    }

    const profile = await EmployerProfile.create({ ...req.body, user: req.user._id });
    res.status(201).json({ success: true, profile });
  } catch (error) {
    next(error);
  }
};

exports.updateProfile = async (req, res, next) => {
  try {
    const profile = await EmployerProfile.findOneAndUpdate(
      { user: req.user._id },
      req.body,
      { new: true, runValidators: true }
    );
    if (!profile) {
      return res.status(404).json({ success: false, message: 'Profile not found.' });
    }
    res.json({ success: true, profile });
  } catch (error) {
    next(error);
  }
};

exports.deleteProfile = async (req, res, next) => {
  try {
    const profile = await EmployerProfile.findOneAndDelete({ user: req.user._id });
    if (!profile) {
      return res.status(404).json({ success: false, message: 'Profile not found.' });
    }
    res.json({ success: true, message: 'Profile deleted.' });
  } catch (error) {
    next(error);
  }
};

exports.getAllEmployers = async (req, res, next) => {
  try {
    const employers = await EmployerProfile.find().populate('user', 'username email');
    res.json({ success: true, employers });
  } catch (error) {
    next(error);
  }
};
