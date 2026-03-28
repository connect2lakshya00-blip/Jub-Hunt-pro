const { applyToJob } = require('../autoApply/autoApply');
const Job = require('../models/Job');
const User = require('../models/User');

// POST /apply — auto-apply to a job using Puppeteer
// Body: { jobId: '...' }
exports.autoApply = async (req, res) => {
  try {
    const { jobId } = req.body;

    const job = await Job.findById(jobId);
    if (!job) return res.status(404).json({ success: false, message: 'Job not found' });

    // Run Puppeteer auto-apply
    const result = await applyToJob(job);

    // If user is logged in, track the application
    if (req.user) {
      const user = await User.findById(req.user.id);
      const alreadyApplied = user.appliedJobs.some(a => a.job.toString() === jobId);

      if (!alreadyApplied) {
        user.appliedJobs.push({
          job: jobId,
          status: result.success ? 'applied' : 'failed'
        });
        await user.save();
      }
    }

    res.json({ success: result.success, message: result.message });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
