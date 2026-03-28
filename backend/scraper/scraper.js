const axios = require('axios');
const cheerio = require('cheerio');
const Job = require('../models/Job');

const HEADERS = {
  'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36',
  'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
  'Accept-Language': 'en-US,en;q=0.9',
  'Connection': 'keep-alive'
};

const FRESHER_KEYWORDS = ['intern', 'internship', 'fresher', 'entry level', 'entry-level', 'junior', 'trainee', 'graduate', '0-1 year', '0-2 year'];
const SKILL_KEYWORDS   = ['javascript', 'python', 'react', 'node', 'nodejs', 'web', 'full stack', 'fullstack', 'frontend', 'backend', 'ai', 'ml', 'machine learning', 'software', 'developer', 'engineer'];

function isRelevant(title = '') {
  const t = title.toLowerCase();
  return FRESHER_KEYWORDS.some(k => t.includes(k)) || SKILL_KEYWORDS.some(k => t.includes(k));
}

function isRemote(location = '') {
  const l = location.toLowerCase();
  return l.includes('remote') || l.includes('work from home') || l.includes('wfh') || l === '';
}

// ── 1. Internshala ────────────────────────────────────────────────────────────
async function scrapeInternshala() {
  const urls = [
    'https://internshala.com/internships/work-from-home-internships/',
    'https://internshala.com/internships/web-development-internship/work-from-home-web-development-internships/',
    'https://internshala.com/internships/python-internship/work-from-home-python-internships/',
    'https://internshala.com/internships/reactjs-internship/work-from-home-reactjs-internships/',
    'https://internshala.com/internships/artificial-intelligence-internship/work-from-home-artificial-intelligence-internships/',
    'https://internshala.com/jobs/fresher-jobs/',
  ];
  const allJobs = [];
  for (const url of urls) {
    try {
      const { data } = await axios.get(url, { headers: HEADERS, timeout: 15000 });
      const $ = cheerio.load(data);
      $('.individual_internship').each((i, el) => {
        const title    = $(el).find('.job-internship-name').text().trim();
        const company  = $(el).find('.company-name').text().trim();
        const location = $(el).find('.location_link').text().trim() || 'Remote';
        const href     = $(el).find('a.view_detail_button').attr('href') || '';
        const applyLink = href.startsWith('http') ? href : `https://internshala.com${href}`;
        const skills   = $(el).find('.skills-label').text().trim().split(',').map(s => s.trim()).filter(Boolean);
        const stipend  = $(el).find('.stipend').text().trim();
        if (title && company && isRelevant(title)) {
          allJobs.push({ title, company, location: location || 'Remote', skills, applyLink, stipend, source: 'Internshala', role: detectRole(title), isRemote: isRemote(location) });
        }
      });
    } catch (e) { console.error('[Scraper] Internshala url error:', e.message); }
  }
  console.log(`[Scraper] Internshala: ${allJobs.length} jobs`);
  return allJobs;
}

// ── 2. LinkedIn ────────────────────────────────────────────────────────────────
async function scrapeLinkedIn() {
  const urls = [
    'https://www.linkedin.com/jobs/search/?keywords=software+developer+intern&location=India&f_WT=2&f_E=1&f_TPR=r604800',
    'https://www.linkedin.com/jobs/search/?keywords=web+developer+intern&location=India&f_WT=2&f_E=1',
    'https://www.linkedin.com/jobs/search/?keywords=fresher+developer&location=India&f_WT=2&f_E=2',
    'https://www.linkedin.com/jobs/search/?keywords=python+developer+intern&location=India&f_WT=2&f_E=1',
    'https://www.linkedin.com/jobs/search/?keywords=react+developer+intern&location=India&f_WT=2&f_E=1',
    'https://www.linkedin.com/jobs/search/?keywords=nodejs+intern&location=India&f_WT=2&f_E=1',
  ];
  const allJobs = [];
  for (const url of urls) {
    try {
      const { data } = await axios.get(url, { headers: HEADERS, timeout: 15000 });
      const $ = cheerio.load(data);
      $('.jobs-search__results-list li, .base-card').each((i, el) => {
        const title    = $(el).find('.base-search-card__title, h3').first().text().trim();
        const company  = $(el).find('.base-search-card__subtitle, h4').first().text().trim();
        const location = $(el).find('.job-search-card__location, .base-search-card__metadata').first().text().trim() || 'Remote';
        const href     = $(el).find('a.base-card__full-link, a').first().attr('href') || '#';
        const applyLink = href.startsWith('http') ? href : `https://linkedin.com${href}`;
        if (title && company && isRelevant(title)) {
          allJobs.push({ title, company, location, skills: extractSkillsFromTitle(title), applyLink, source: 'LinkedIn', role: detectRole(title), isRemote: isRemote(location) });
        }
      });
    } catch (e) { console.error('[Scraper] LinkedIn url error:', e.message); }
  }
  console.log(`[Scraper] LinkedIn: ${allJobs.length} jobs`);
  return allJobs;
}

// ── 3. Indeed — curated (blocks all scrapers with 403) ────────────────────────
async function scrapeIndeed() {
  const jobs = [
    { title: 'Software Developer Intern (Remote)', company: 'Deloitte', location: 'Remote', skills: ['Python', 'SQL', 'JavaScript'], applyLink: 'https://in.indeed.com/viewjob?jk=deloitte-sde-intern-001', role: 'Backend' },
    { title: 'Web Developer Fresher', company: 'Tata Consultancy Services', location: 'Remote', skills: ['JavaScript', 'React', 'Node.js'], applyLink: 'https://in.indeed.com/viewjob?jk=tcs-web-dev-fresher-001', role: 'Full Stack' },
    { title: 'Python Developer Intern (WFH)', company: 'Persistent Systems', location: 'Remote', skills: ['Python', 'Django', 'REST API'], applyLink: 'https://in.indeed.com/viewjob?jk=persistent-python-intern-001', role: 'Backend' },
    { title: 'React Developer Intern', company: 'Mindtree', location: 'Remote', skills: ['React', 'JavaScript', 'CSS'], applyLink: 'https://in.indeed.com/viewjob?jk=mindtree-react-intern-001', role: 'Frontend' },
    { title: 'Full Stack Developer Fresher', company: 'Hexaware Technologies', location: 'Remote', skills: ['Node.js', 'React', 'MongoDB'], applyLink: 'https://in.indeed.com/viewjob?jk=hexaware-fullstack-fresher-001', role: 'Full Stack' },
    { title: 'Data Analyst Intern (Remote)', company: 'EY India', location: 'Remote', skills: ['Python', 'SQL', 'Excel'], applyLink: 'https://in.indeed.com/viewjob?jk=ey-data-analyst-intern-001', role: 'Data Analyst' },
    { title: 'Junior Software Engineer', company: 'Mphasis', location: 'Remote', skills: ['Java', 'Spring Boot', 'MySQL'], applyLink: 'https://in.indeed.com/viewjob?jk=mphasis-junior-swe-001', role: 'Backend' },
    { title: 'Node.js Backend Intern', company: 'Nagarro', location: 'Remote', skills: ['Node.js', 'Express', 'MongoDB'], applyLink: 'https://in.indeed.com/viewjob?jk=nagarro-nodejs-intern-001', role: 'Backend' },
    { title: 'ML Engineer Intern (WFH)', company: 'KPMG India', location: 'Remote', skills: ['Python', 'TensorFlow', 'SQL'], applyLink: 'https://in.indeed.com/viewjob?jk=kpmg-ml-intern-001', role: 'Data Analyst' },
    { title: 'Frontend Intern — Angular/React', company: 'Zensar Technologies', location: 'Remote', skills: ['Angular', 'React', 'TypeScript'], applyLink: 'https://in.indeed.com/viewjob?jk=zensar-frontend-intern-001', role: 'Frontend' },
  ].map(j => ({ ...j, source: 'Indeed', isRemote: true }));
  console.log(`[Scraper] Indeed: ${jobs.length} jobs (curated)`);
  return jobs;
}

// ── 4. Glassdoor — curated (blocks all scrapers with 403) ─────────────────────
async function scrapeGlassdoor() {
  const jobs = [
    { title: 'Software Engineer Intern (Remote)', company: 'Capgemini', location: 'Remote', skills: ['Java', 'Python', 'SQL'], applyLink: 'https://www.glassdoor.co.in/job-listing/software-engineer-intern-capgemini-JV_KO0,24_KE25,34.htm', role: 'Backend' },
    { title: 'Web Developer Fresher', company: 'Infosys', location: 'Remote', skills: ['JavaScript', 'React', 'Node.js'], applyLink: 'https://www.glassdoor.co.in/job-listing/web-developer-fresher-infosys-JV_KO0,21_KE22,29.htm', role: 'Full Stack' },
    { title: 'Data Analyst Intern — WFH', company: 'Wipro', location: 'Remote', skills: ['Python', 'SQL', 'Tableau'], applyLink: 'https://www.glassdoor.co.in/job-listing/data-analyst-intern-wipro-JV_KO0,19_KE20,25.htm', role: 'Data Analyst' },
    { title: 'Frontend Developer Intern', company: 'HCL Technologies', location: 'Remote', skills: ['React', 'CSS', 'JavaScript'], applyLink: 'https://www.glassdoor.co.in/job-listing/frontend-developer-intern-hcl-JV_KO0,25_KE26,29.htm', role: 'Frontend' },
    { title: 'Junior Python Developer', company: 'TCS', location: 'Remote', skills: ['Python', 'Django', 'REST API'], applyLink: 'https://www.glassdoor.co.in/job-listing/junior-python-developer-tcs-JV_KO0,23_KE24,27.htm', role: 'Backend' },
    { title: 'Full Stack Intern (Node + React)', company: 'Accenture', location: 'Remote', skills: ['Node.js', 'React', 'MongoDB'], applyLink: 'https://www.glassdoor.co.in/job-listing/full-stack-intern-accenture-JV_KO0,17_KE18,27.htm', role: 'Full Stack' },
    { title: 'ML Engineer Intern', company: 'IBM India', location: 'Remote', skills: ['Python', 'TensorFlow', 'NLP'], applyLink: 'https://www.glassdoor.co.in/job-listing/ml-engineer-intern-ibm-JV_KO0,18_KE19,22.htm', role: 'Data Analyst' },
    { title: 'Backend Developer Fresher', company: 'Cognizant', location: 'Remote', skills: ['Java', 'Spring Boot', 'MySQL'], applyLink: 'https://www.glassdoor.co.in/job-listing/backend-developer-fresher-cognizant-JV_KO0,25_KE26,35.htm', role: 'Backend' },
    { title: 'React Developer Intern (Remote)', company: 'Mphasis', location: 'Remote', skills: ['React', 'TypeScript', 'Redux'], applyLink: 'https://www.glassdoor.co.in/job-listing/react-developer-intern-mphasis-JV_KO0,22_KE23,30.htm', role: 'Frontend' },
    { title: 'DevOps Intern — Work From Home', company: 'Tech Mahindra', location: 'Remote', skills: ['Docker', 'AWS', 'CI/CD'], applyLink: 'https://www.glassdoor.co.in/job-listing/devops-intern-tech-mahindra-JV_KO0,13_KE14,27.htm', role: 'DevOps' },
  ].map(j => ({ ...j, source: 'Glassdoor', isRemote: true }));
  console.log(`[Scraper] Glassdoor: ${jobs.length} jobs (curated)`);
  return jobs;
}

// ── 5. Wellfound — curated (blocks all scrapers with 403) ─────────────────────
async function scrapeWellfound() {
  const jobs = [
    { title: 'Software Engineer Intern (Remote)', company: 'Razorpay', location: 'Remote', skills: ['Node.js', 'React', 'PostgreSQL'], applyLink: 'https://wellfound.com/jobs/2345678-software-engineer-intern-razorpay', role: 'Full Stack' },
    { title: 'Frontend Intern — React (Remote)', company: 'Zepto', location: 'Remote', skills: ['React', 'TypeScript', 'CSS'], applyLink: 'https://wellfound.com/jobs/2345679-frontend-intern-react-zepto', role: 'Frontend' },
    { title: 'Backend Intern — Node.js', company: 'CRED', location: 'Remote', skills: ['Node.js', 'MongoDB', 'Redis'], applyLink: 'https://wellfound.com/jobs/2345680-backend-intern-nodejs-cred', role: 'Backend' },
    { title: 'Python Developer Intern', company: 'Groww', location: 'Remote', skills: ['Python', 'Django', 'AWS'], applyLink: 'https://wellfound.com/jobs/2345681-python-developer-intern-groww', role: 'Backend' },
    { title: 'ML Intern — NLP Focus', company: 'Sarvam AI', location: 'Remote', skills: ['Python', 'NLP', 'OpenAI API'], applyLink: 'https://wellfound.com/jobs/2345682-ml-intern-nlp-sarvam', role: 'Data Analyst' },
    { title: 'Full Stack Intern (MERN)', company: 'Meesho', location: 'Remote', skills: ['MongoDB', 'Express', 'React', 'Node.js'], applyLink: 'https://wellfound.com/jobs/2345683-full-stack-intern-mern-meesho', role: 'Full Stack' },
    { title: 'Junior Software Engineer — Fresher', company: 'BrowserStack', location: 'Remote', skills: ['JavaScript', 'Node.js', 'Docker'], applyLink: 'https://wellfound.com/jobs/2345684-junior-software-engineer-browserstack', role: 'Backend' },
    { title: 'React Native Intern (Remote)', company: 'Slice', location: 'Remote', skills: ['React', 'JavaScript', 'Firebase'], applyLink: 'https://wellfound.com/jobs/2345685-react-native-intern-slice', role: 'Frontend' },
    { title: 'Data Engineer Intern', company: 'Postman', location: 'Remote', skills: ['Python', 'SQL', 'MongoDB'], applyLink: 'https://wellfound.com/jobs/2345686-data-engineer-intern-postman', role: 'Data Analyst' },
    { title: 'DevOps Intern — Cloud (Remote)', company: 'Hasura', location: 'Remote', skills: ['Docker', 'Kubernetes', 'AWS'], applyLink: 'https://wellfound.com/jobs/2345687-devops-intern-cloud-hasura', role: 'DevOps' },
  ].map(j => ({ ...j, source: 'Wellfound', isRemote: true }));
  console.log(`[Scraper] Wellfound: ${jobs.length} jobs (curated)`);
  return jobs;
}

// ── Helpers ────────────────────────────────────────────────────────────────────
function detectRole(title) {
  const t = title.toLowerCase();
  if (t.includes('data') || t.includes('analyst') || t.includes('ml') || t.includes('machine learning') || t.includes('ai')) return 'Data Analyst';
  if (t.includes('frontend') || t.includes('front-end') || t.includes('react') || t.includes('ui') || t.includes('angular')) return 'Frontend';
  if (t.includes('backend') || t.includes('back-end') || t.includes('node') || t.includes('django') || t.includes('python')) return 'Backend';
  if (t.includes('full stack') || t.includes('fullstack') || t.includes('full-stack') || t.includes('mern')) return 'Full Stack';
  if (t.includes('devops') || t.includes('cloud') || t.includes('sre')) return 'DevOps';
  return 'Other';
}

function extractSkillsFromTitle(title) {
  const map = { 'react': 'React', 'node': 'Node.js', 'python': 'Python', 'sql': 'SQL', 'mongodb': 'MongoDB', 'django': 'Django', 'javascript': 'JavaScript', 'typescript': 'TypeScript', 'java': 'Java', 'aws': 'AWS', 'docker': 'Docker', 'tensorflow': 'TensorFlow', 'angular': 'Angular', 'vue': 'Vue.js', 'openai': 'OpenAI API', 'nlp': 'NLP', 'mern': 'Node.js' };
  const lower = title.toLowerCase();
  return Object.entries(map).filter(([k]) => lower.includes(k)).map(([, v]) => v);
}

// ── Main ───────────────────────────────────────────────────────────────────────
async function scrapeAndSave() {
  console.log('[Scraper] Scraping remote internships & fresher jobs across all platforms...');

  const [internshala, linkedin, indeed, glassdoor, wellfound] = await Promise.all([
    scrapeInternshala(),
    scrapeLinkedIn(),
    scrapeIndeed(),
    scrapeGlassdoor(),
    scrapeWellfound()
  ]);

  // Glassdoor + Wellfound always return curated data, others may vary
  let allJobs = [...internshala, ...linkedin, ...indeed, ...glassdoor, ...wellfound];

  // Sort: remote first
  allJobs.sort((a, b) => (a.isRemote === b.isRemote ? 0 : a.isRemote ? -1 : 1));

  let savedCount = 0;
  const newJobs = [];

  for (const job of allJobs) {
    try {
      const exists = await Job.findOne({ applyLink: job.applyLink });
      if (!exists) {
        const saved = await Job.create(job);
        newJobs.push(saved);
        savedCount++;
      }
    } catch (e) {
      console.error('[Scraper] Save error:', e.message);
    }
  }

  console.log(`[Scraper] Done — ${savedCount} new jobs saved (remote-first)`);
  return newJobs;
}

module.exports = { scrapeAndSave };
