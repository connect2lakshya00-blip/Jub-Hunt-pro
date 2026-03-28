const Job = require('../models/Job');
const User = require('../models/User');

// GET /jobs — fetch all jobs, remote first then newest
exports.getAllJobs = async (req, res) => {
  try {
    const jobs = await Job.find().sort({ isRemote: -1, createdAt: -1 }).limit(100);
    res.json({ success: true, count: jobs.length, jobs });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// POST /filter — filter jobs by role, skills, location, source, search, remote
exports.filterJobs = async (req, res) => {
  try {
    const { role, skills, location, search, source, remoteOnly } = req.body;
    const query = {};

    if (role && role !== 'All') query.role = role;
    if (location) query.location = { $regex: location, $options: 'i' };
    if (source) query.source = source;
    if (remoteOnly) query.isRemote = true;
    if (skills && skills.length > 0) {
      query.skills = { $in: skills };
    }
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { company: { $regex: search, $options: 'i' } }
      ];
    }

    const jobs = await Job.find(query).sort({ createdAt: -1 }).limit(50);
    res.json({ success: true, count: jobs.length, jobs });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// POST /jobs/save — save a job to user's saved list (requires auth)
exports.saveJob = async (req, res) => {
  try {
    const { jobId } = req.body;
    const user = await User.findById(req.user.id);

    if (user.savedJobs.includes(jobId)) {
      return res.json({ success: false, message: 'Job already saved' });
    }

    user.savedJobs.push(jobId);
    await user.save();
    res.json({ success: true, message: 'Job saved' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /jobs/saved — get user's saved jobs (requires auth)
exports.getSavedJobs = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).populate('savedJobs');
    res.json({ success: true, jobs: user.savedJobs });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /jobs/applied — get user's applied jobs (requires auth)
exports.getAppliedJobs = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).populate('appliedJobs.job');
    res.json({ success: true, appliedJobs: user.appliedJobs });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
