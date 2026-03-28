const nodemailer = require('nodemailer');
const TelegramBot = require('node-telegram-bot-api');

// ─── Telegram Notifier ────────────────────────────────────────────────────────
let bot = null;
if (process.env.TELEGRAM_BOT_TOKEN && process.env.TELEGRAM_BOT_TOKEN !== 'your_telegram_bot_token_here') {
  bot = new TelegramBot(process.env.TELEGRAM_BOT_TOKEN, { polling: false });
}

async function sendTelegramAlert(jobs) {
  if (!bot || !process.env.TELEGRAM_CHAT_ID) return;

  try {
    const lines = jobs.slice(0, 5).map(j =>
      `🔹 *${j.title}* at ${j.company}\n📍 ${j.location} | 🏷 ${j.role}\n🔗 [Apply](${j.applyLink})`
    ).join('\n\n');

    const message = `🚀 *${jobs.length} New Job(s) Found!*\n\n${lines}`;
    await bot.sendMessage(process.env.TELEGRAM_CHAT_ID, message, { parse_mode: 'Markdown' });
    console.log('[Notifier] Telegram alert sent');
  } catch (err) {
    console.error('[Notifier] Telegram error:', err.message);
  }
}

// ─── Email Notifier ───────────────────────────────────────────────────────────
async function sendEmailAlert(jobs, toEmail) {
  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) return;

  try {
    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS }
    });

    const jobRows = jobs.slice(0, 15).map(j => `
      <tr>
        <td style="padding:12px 16px;border-bottom:1px solid #27272a">
          <strong style="color:#f4f4f5">${j.title}</strong><br>
          <span style="color:#a1a1aa;font-size:13px">${j.company} · ${j.location}</span>
        </td>
        <td style="padding:12px 16px;border-bottom:1px solid #27272a">
          <span style="background:#1e1b4b;color:#818cf8;padding:2px 8px;border-radius:4px;font-size:12px">${j.role || 'Other'}</span>
        </td>
        <td style="padding:12px 16px;border-bottom:1px solid #27272a">
          <span style="color:#a1a1aa;font-size:12px">${j.source}</span>
        </td>
        <td style="padding:12px 16px;border-bottom:1px solid #27272a">
          <a href="${j.applyLink}" style="background:#4f46e5;color:white;padding:6px 14px;border-radius:6px;text-decoration:none;font-size:12px;font-weight:600">Apply</a>
        </td>
      </tr>`).join('');

    await transporter.sendMail({
      from: `"JobHunt Pro" <${process.env.EMAIL_USER}>`,
      to: process.env.EMAIL_USER,
      subject: `🚀 ${jobs.length} New Job${jobs.length > 1 ? 's' : ''} Found — JobHunt Pro`,
      html: `
        <div style="font-family:Inter,system-ui,sans-serif;background:#09090b;padding:32px;max-width:700px;margin:0 auto;border-radius:12px">
          <div style="margin-bottom:24px">
            <div style="display:inline-block;background:#4f46e5;color:white;padding:6px 14px;border-radius:8px;font-weight:800;font-size:16px;letter-spacing:-0.3px">JH Pro</div>
          </div>
          <h1 style="color:#fafafa;font-size:22px;font-weight:700;margin:0 0 6px">Hey Lakshya, new opportunities found!</h1>
          <p style="color:#71717a;font-size:14px;margin:0 0 24px">${jobs.length} new internship/job listing${jobs.length > 1 ? 's' : ''} matching your profile</p>

          <table style="width:100%;border-collapse:collapse;background:#111113;border:1px solid #27272a;border-radius:10px;overflow:hidden">
            <thead>
              <tr style="background:#18181b">
                <th style="padding:10px 16px;text-align:left;color:#71717a;font-size:11px;text-transform:uppercase;letter-spacing:0.5px">Position</th>
                <th style="padding:10px 16px;text-align:left;color:#71717a;font-size:11px;text-transform:uppercase;letter-spacing:0.5px">Role</th>
                <th style="padding:10px 16px;text-align:left;color:#71717a;font-size:11px;text-transform:uppercase;letter-spacing:0.5px">Source</th>
                <th style="padding:10px 16px;text-align:left;color:#71717a;font-size:11px;text-transform:uppercase;letter-spacing:0.5px">Action</th>
              </tr>
            </thead>
            <tbody>${jobRows}</tbody>
          </table>

          <p style="color:#3f3f46;font-size:12px;margin-top:24px;text-align:center">
            JobHunt Pro · Auto-scraping Internshala, LinkedIn, Indeed, Glassdoor, Wellfound
          </p>
        </div>`
    });

    console.log('[Notifier] Email alert sent to', process.env.EMAIL_USER);
  } catch (err) {
    console.error('[Notifier] Email error:', err.message);
  }
}

// ─── Send All Notifications ───────────────────────────────────────────────────
async function notify(newJobs) {
  if (!newJobs || newJobs.length === 0) return;
  await Promise.all([
    sendTelegramAlert(newJobs),
    sendEmailAlert(newJobs)
  ]);
}

module.exports = { notify };
