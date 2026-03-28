require('dotenv').config();
const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS }
});

transporter.verify((err, success) => {
  if (err) {
    console.log('❌ Gmail connection failed:', err.message);
  } else {
    console.log('✅ Gmail connected successfully!');
    // Send a test email
    transporter.sendMail({
      from: `"JobHunt Pro" <${process.env.EMAIL_USER}>`,
      to: process.env.EMAIL_USER,
      subject: '✅ JobHunt Pro — Email Alerts Active!',
      html: `
        <div style="font-family:sans-serif;background:#09090b;padding:32px;border-radius:12px;max-width:500px">
          <h2 style="color:#4f46e5">JobHunt Pro</h2>
          <h3 style="color:#fafafa">Hey Lakshya, your email alerts are working!</h3>
          <p style="color:#a1a1aa">You'll now receive job alerts at <strong style="color:#fafafa">connect2lakshya00@gmail.com</strong> whenever new internships or jobs are found matching your profile.</p>
          <p style="color:#a1a1aa">Platforms monitored: Internshala, LinkedIn, Indeed, Glassdoor, Wellfound</p>
        </div>`
    }, (err, info) => {
      if (err) console.log('❌ Send failed:', err.message);
      else console.log('📧 Test email sent! Check your inbox.');
    });
  }
});
