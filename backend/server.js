// ─── Load environment variables first ─────────────────────────────────────────
require('dotenv').config();

const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const cron = require('node-cron');
const path = require('path');

const { scrapeAndSave } = require('./scraper/scraper');
const { notify } = require('./notifications/notifier');

const app = express();

// ─── Middleware ────────────────────────────────────────────────────────────────
app.use(cors());                          // Allow cross-origin requests from frontend
app.use(express.json());                  // Parse JSON request bodies
app.use(express.static(path.join(__dirname, '../frontend'))); // Serve frontend files

// ─── Routes ───────────────────────────────────────────────────────────────────
app.use('/jobs', require('./routes/jobs'));
app.use('/auth', require('./routes/auth'));
app.use('/apply', require('./routes/apply'));

// Alias: POST /filter maps to the same filter controller
app.use('/filter', require('./routes/jobs'));

// Health check endpoint
app.get('/health', (req, res) => res.json({ status: 'ok', time: new Date() }));

// Serve frontend for any unmatched route (SPA fallback)
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../frontend/index.html'));
});

// ─── Database Connection ───────────────────────────────────────────────────────
mongoose.connect(process.env.MONGO_URI)
  .then(() => {
    console.log('[DB] Connected to MongoDB');
    startServer();
  })
  .catch(err => {
    console.error('[DB] Connection failed:', err.message);
    process.exit(1);
  });

// ─── Start Server + Cron ──────────────────────────────────────────────────────
function startServer() {
  const PORT = process.env.PORT || 5000;
  app.listen(PORT, () => {
    console.log(`[Server] Running on http://localhost:${PORT}`);
  });

  // Run scraper immediately on startup
  runScraper();

  // Schedule scraper to run every N minutes (default: 30)
  const interval = process.env.SCRAPE_INTERVAL_MINUTES || 30;
  cron.schedule(`*/${interval} * * * *`, runScraper);
  console.log(`[Cron] Scraper scheduled every ${interval} minutes`);
}

async function runScraper() {
  try {
    const newJobs = await scrapeAndSave();
    if (newJobs.length > 0) {
      await notify(newJobs); // Send Telegram/email alerts for new jobs
    }
  } catch (err) {
    console.error('[Cron] Scraper run failed:', err.message);
  }
}
