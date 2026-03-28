const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');

// ── Lakshya's Resume Data (from actual resume) ─────────────────────────────────
const RESUME = {
  name: 'Lakshya',
  phone: '+91 8448744798',
  email: 'connect2lakshya00@gmail.com',
  linkedin: 'linkedin.com/in/lakshya',
  github: 'github.com/lakshya',
  leetcode: 'leetcode.com/lakshya',

  summary: 'Computer Science student with hands-on experience in full-stack and AI-based application development. Skilled in JavaScript, Python, C++, and modern web technologies with practical knowledge of REST APIs, cloud platforms, and voice-based AI systems. Strong problem-solver seeking an entry-level Software Developer role to build scalable and impactful solutions.',

  experience: [
    {
      company: 'Star App Solutions Inc.',
      role: 'AI & Web Development Intern',
      duration: 'Dec 2025 – Mar 2026',
      location: 'Remote',
      points: [
        'Completed a 3-month internship in AI and Web Development using Python.',
        'Demonstrated dedication, technical growth, and a strong willingness to learn throughout the program.'
      ]
    }
  ],

  projects: [
    {
      name: 'Voicy Pro | Voice Transcription Web App',
      points: [
        'Created a voice-activated web application providing real-time, precise speech-to-text transcription, enhancing note-taking and documentation efficiency.',
        'Integrated low-latency microphone-based speech recognition to ensure a seamless and uninterrupted user experience.'
      ]
    },
    {
      name: 'College Voice Assistant',
      points: [
        'Developed a College Voice Assistant web application enabling users to interact through voice commands.',
        'Implemented speech-to-text and text-to-speech for real-time query processing and responses.',
        'Improved accessibility by providing voice-based access to college-related information.'
      ]
    }
  ],

  education: [
    { institution: 'Raj Kumar Goel Institute of Technology', degree: 'B.Tech in Computer Science', year: '2023 – 2027', location: 'Ghaziabad, UP', grade: 'CGPA: 7.81/10' },
    { institution: 'A.K. Children Academy, Rajnagar Extension', degree: 'XII (Senior Secondary)', year: '', location: '', grade: '81%' },
    { institution: 'A.K. Children Academy, Rajnagar Extension', degree: 'X (Secondary)', year: '', location: '', grade: '79%' }
  ],

  achievements: [
    { title: 'Deloitte – Data Analytics Job Simulation (via Forage)', date: 'Jan 2026', detail: 'Built Tableau dashboards and performed Excel-based analysis on real-world datasets.' },
    { title: 'AI Hackathon – Participant (Certified)', date: '', detail: 'Gained hands-on experience in problem-solving, teamwork, and rapid prototyping in an AI-focused environment.' },
    { title: 'LeetCode – 100+ Problems Solved', date: '', detail: 'Strengthened algorithmic and problem-solving skills through consistent competitive programming practice.' }
  ],

  positions: [
    { title: 'Core Member, Nebula Society', duration: '2023 – Present', detail: 'Actively involved in soft skills development; organized sessions to enhance communication, leadership, and collaborative skills among peers.' }
  ],

  skills: {
    'Programming & CS Fundamentals': 'Java, C++, Python, JavaScript, OOP, DSA, Problem Solving, Complexity Analysis',
    'Web & Backend': 'HTML, CSS, REST APIs, React, Authentication, SQL, Node.js',
    'AI & ML': 'OpenAI API Integration, Speech Recognition, Machine Learning, TensorFlow (Basics), NLP Basics',
    'Databases & Cloud': 'MySQL, MongoDB, Firebase, Google Cloud Platform',
    'DevOps & Tools': 'Docker, Jenkins, Git, GitHub, CI/CD, Postman'
  }
};

// ── Colors & Fonts ─────────────────────────────────────────────────────────────
const C = {
  primary: '#1a1a2e',
  accent: '#4f46e5',
  text: '#1f1f1f',
  muted: '#555555',
  light: '#888888',
  line: '#e0e0e0',
  white: '#ffffff',
  bg: '#f8f8fc'
};

function generateResume() {
  const doc = new PDFDocument({ margin: 0, size: 'A4' });
  const outPath = path.join(__dirname, 'Lakshya_Resume.pdf');
  doc.pipe(fs.createWriteStream(outPath));

  const W = doc.page.width;   // 595
  const H = doc.page.height;  // 842
  const sideW = 185;
  const mainX = sideW + 24;
  const mainW = W - mainX - 24;

  // ── Left Sidebar Background ──
  doc.rect(0, 0, sideW, H).fill('#1a1a2e');

  // ── Main Background ──
  doc.rect(sideW, 0, W - sideW, H).fill('#ffffff');

  // ── Name Header (sidebar top) ──
  doc.fontSize(22).font('Helvetica-Bold').fillColor('#ffffff')
    .text('LAKSHYA', 16, 28, { width: sideW - 20, align: 'center' });

  doc.fontSize(9).font('Helvetica').fillColor('#a78bfa')
    .text('Software Developer', 16, 54, { width: sideW - 20, align: 'center' });

  // Divider
  doc.moveTo(16, 72).lineTo(sideW - 16, 72).strokeColor('#4f46e5').lineWidth(1).stroke();

  // ── Contact (sidebar) ──
  let sy = 84;
  sideSection(doc, 'CONTACT', sy); sy += 18;
  sideItem(doc, '📞', RESUME.phone, sy); sy += 16;
  sideItem(doc, '✉', RESUME.email, sy); sy += 16;
  sideItem(doc, '🔗', 'LinkedIn', sy); sy += 16;
  sideItem(doc, '💻', 'GitHub', sy); sy += 16;
  sideItem(doc, '🏆', 'LeetCode', sy); sy += 22;

  // ── Skills (sidebar) ──
  sideSection(doc, 'SKILLS', sy); sy += 18;
  for (const [cat, vals] of Object.entries(RESUME.skills)) {
    doc.fontSize(7.5).font('Helvetica-Bold').fillColor('#a78bfa')
      .text(cat, 12, sy, { width: sideW - 16 });
    sy += 11;
    doc.fontSize(7).font('Helvetica').fillColor('#cbd5e1')
      .text(vals, 12, sy, { width: sideW - 16 });
    sy += doc.heightOfString(vals, { width: sideW - 16, fontSize: 7 }) + 6;
  }

  // ── Education (sidebar) ──
  sy += 4;
  sideSection(doc, 'EDUCATION', sy); sy += 18;
  for (const e of RESUME.education) {
    doc.fontSize(7.5).font('Helvetica-Bold').fillColor('#ffffff')
      .text(e.institution, 12, sy, { width: sideW - 16 });
    sy += doc.heightOfString(e.institution, { width: sideW - 16, fontSize: 7.5 }) + 2;
    doc.fontSize(7).font('Helvetica').fillColor('#94a3b8')
      .text(`${e.degree}  ${e.grade}`, 12, sy, { width: sideW - 16 });
    sy += 14;
  }

  // ── Main Content ──────────────────────────────────────────────────────────────
  let my = 28;

  // Summary
  mainSection(doc, 'SUMMARY', mainX, my, mainW); my += 18;
  doc.fontSize(8.5).font('Helvetica').fillColor(C.text)
    .text(RESUME.summary, mainX, my, { width: mainW, align: 'justify' });
  my += doc.heightOfString(RESUME.summary, { width: mainW }) + 14;

  divider(doc, mainX, my, mainW); my += 10;

  // Experience
  mainSection(doc, 'EXPERIENCE', mainX, my, mainW); my += 18;
  for (const exp of RESUME.experience) {
    doc.fontSize(10).font('Helvetica-Bold').fillColor(C.text)
      .text(exp.company, mainX, my);
    doc.fontSize(8.5).font('Helvetica').fillColor(C.accent)
      .text(`${exp.duration}  ·  ${exp.location}`, mainX + 160, my);
    my += 14;
    doc.fontSize(9).font('Helvetica-Oblique').fillColor(C.muted)
      .text(exp.role, mainX, my);
    my += 13;
    for (const pt of exp.points) {
      bullet(doc, pt, mainX, my, mainW); my += doc.heightOfString(pt, { width: mainW - 12 }) + 4;
    }
    my += 6;
  }

  divider(doc, mainX, my, mainW); my += 10;

  // Projects
  mainSection(doc, 'PROJECTS', mainX, my, mainW); my += 18;
  for (const proj of RESUME.projects) {
    doc.fontSize(9.5).font('Helvetica-Bold').fillColor(C.accent)
      .text(proj.name, mainX, my);
    my += 13;
    for (const pt of proj.points) {
      bullet(doc, pt, mainX, my, mainW); my += doc.heightOfString(pt, { width: mainW - 12 }) + 4;
    }
    my += 6;
  }

  divider(doc, mainX, my, mainW); my += 10;

  // Achievements
  mainSection(doc, 'ACHIEVEMENTS & CERTIFICATIONS', mainX, my, mainW); my += 18;
  for (const a of RESUME.achievements) {
    doc.fontSize(9).font('Helvetica-Bold').fillColor(C.text)
      .text(a.title + (a.date ? `  —  ${a.date}` : ''), mainX, my, { width: mainW });
    my += 13;
    bullet(doc, a.detail, mainX, my, mainW);
    my += doc.heightOfString(a.detail, { width: mainW - 12 }) + 8;
  }

  divider(doc, mainX, my, mainW); my += 10;

  // Positions
  mainSection(doc, 'POSITIONS OF RESPONSIBILITY', mainX, my, mainW); my += 18;
  for (const p of RESUME.positions) {
    doc.fontSize(9.5).font('Helvetica-Bold').fillColor(C.text).text(p.title, mainX, my);
    doc.fontSize(8.5).font('Helvetica').fillColor(C.light).text(p.duration, mainX + 200, my);
    my += 13;
    bullet(doc, p.detail, mainX, my, mainW);
    my += doc.heightOfString(p.detail, { width: mainW - 12 }) + 6;
  }

  doc.end();
  console.log('✅ Resume generated:', outPath);
  return outPath;
}

// ── Helpers ────────────────────────────────────────────────────────────────────
function sideSection(doc, title, y) {
  doc.fontSize(8).font('Helvetica-Bold').fillColor('#4f46e5')
    .text(title, 12, y, { width: 161 });
}

function sideItem(doc, icon, text, y) {
  doc.fontSize(7.5).font('Helvetica').fillColor('#cbd5e1')
    .text(`${icon}  ${text}`, 12, y, { width: 161, ellipsis: true });
}

function mainSection(doc, title, x, y, w) {
  doc.fontSize(10).font('Helvetica-Bold').fillColor('#4f46e5')
    .text(title, x, y, { width: w });
}

function divider(doc, x, y, w) {
  doc.moveTo(x, y).lineTo(x + w, y).strokeColor('#e5e7eb').lineWidth(0.5).stroke();
}

function bullet(doc, text, x, y, w) {
  doc.fontSize(8).font('Helvetica').fillColor('#374151')
    .text('•', x, y)
    .text(text, x + 10, y, { width: w - 12 });
}

generateResume();
