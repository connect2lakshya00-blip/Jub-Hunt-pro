const mongoose = require('mongoose');

// Schema for user accounts with saved/applied job tracking
const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  savedJobs: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Job' }],
  appliedJobs: [{
    job: { type: mongoose.Schema.Types.ObjectId, ref: 'Job' },
    appliedAt: { type: Date, default: Date.now },
    status: { type: String, enum: ['pending', 'applied', 'failed'], default: 'pending' }
  }]
}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);
