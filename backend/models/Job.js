const mongoose = require('mongoose');

// Schema for storing job listings scraped from various platforms
const jobSchema = new mongoose.Schema({
  title: { type: String, required: true },
  company: { type: String, required: true },
  location: { type: String, default: 'Remote' },
  skills: [{ type: String }],
  applyLink: { type: String, required: true },
  source: { type: String },
  role: { type: String },
  description: { type: String },
  salary: { type: String },
  stipend: { type: String },
  isRemote: { type: Boolean, default: false },  // remote-first flag
  postedAt: { type: Date, default: Date.now },
  isNew: { type: Boolean, default: true },
}, { timestamps: true, suppressReservedKeysWarning: true });

module.exports = mongoose.model('Job', jobSchema);
