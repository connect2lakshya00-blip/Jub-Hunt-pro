const puppeteer = require('puppeteer');
require('dotenv').config();

// ── Lakshya's Profile ──────────────────────────────────────────────────────────
const PROFILE = {
  name:        process.env.APPLICANT_NAME  || 'Lakshya',
  email:       process.env.APPLICANT_EMAIL || 'connect2lakshya00@gmail.com',
  phone:       process.env.APPLICANT_PHONE || '8448744798',
  resumePath:  process.env.RESUME_PATH     || './resume/Lakshya_Resume.pdf',
  college:     'Raj Kumar Goel Institute of Technology',
  degree:      'B.Tech in Computer Science',
  cgpa:        '7.81',
  gradYear:    '2027',
  skills:      'JavaScript, Python, C++, React, Node.js, MongoDB, MySQL, REST APIs, Docker, Git, OpenAI API, Speech Recognition',
  coverLetter: `I am Lakshya, a Computer Science student at Raj Kumar Goel Institute of Technology (B.Tech, 2027) with hands-on experience in full-stack and AI-based application development. I have completed an AI & Web Development internship at Star App Solutions Inc. and built real-world projects including a Voice Transcription Web App and a College Voice Assistant. I am skilled in JavaScript, Python, React, Node.js, MongoDB, and REST APIs. I have solved 100+ problems on LeetCode and hold a Deloitte Data Analytics certification. I am eager to contribute to your team and grow as a developer.`
};

// ── Platform Credentials ───────────────────────────────────────────────────────
const CREDS = {
  internshala: { email: process.env.INTERNSHALA_EMAIL, password: process.env.INTERNSHALA_PASSWORD },
  linkedin:    { email: process.env.LINKEDIN_EMAIL,    password: process.env.LINKEDIN_PASSWORD },
  indeed:      { email: process.env.INDEED_EMAIL,      password: process.env.INDEED_PASSWORD },
  wellfound:   { email: process.env.WELLFOUND_EMAIL,   password: process.env.WELLFOUND_PASSWORD },
};

// ── Launch Browser ─────────────────────────────────────────────────────────────
async function launchBrowser(headless = true) {
  return puppeteer.launch({
    headless,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-blink-features=AutomationControlled'],
    defaultViewport: { width: 1280, height: 800 }
  });
}

// ── Helper: type into a field safely ──────────────────────────────────────────
async function typeInto(page, selector, value) {
  try {
    await page.waitForSelector(selector, { timeout: 5000 });
    await page.click(selector, { clickCount: 3 });
    await page.type(selector, value, { delay: 40 });
    return true;
  } catch { return false; }
}

// ── Helper: click a button safely ─────────────────────────────────────────────
async function clickBtn(page, selector) {
  try {
    await page.waitForSelector(selector, { timeout: 5000 });
    await page.click(selector);
    return true;
  } catch { return false; }
}

// ── 1. Internshala Login + Apply ───────────────────────────────────────────────
async function applyInternshala(applyLink) {
  const browser = await launchBrowser();
  const page = await browser.newPage();

  try {
    // Step 1: Login
    console.log('[AutoApply] Logging into Internshala...');
    await page.goto('https://internshala.com/login/user', { waitUntil: 'networkidle2', timeout: 30000 });

    await typeInto(page, '#email', CREDS.internshala.email);
    await typeInto(page, '#password', CREDS.internshala.password);
    await clickBtn(page, '#login_submit');
    await page.waitForTimeout(3000);

    // Step 2: Go to job page
    console.log('[AutoApply] Navigating to job...');
    await page.goto(applyLink, { waitUntil: 'networkidle2', timeout: 30000 });
    await page.waitForTimeout(2000);

    // Step 3: Click Apply Now
    const applied = await clickBtn(page, '#apply_button, .apply_button, [data-apply]');
    if (applied) await page.waitForTimeout(2000);

    // Step 4: Fill cover letter / why should we hire you
    await typeInto(page, '#cover_letter_holder, textarea[name="cover_letter"], textarea[placeholder*="cover" i]', PROFILE.coverLetter);

    // Step 5: Fill availability if asked
    await typeInto(page, 'input[name="availability"], input[placeholder*="availab" i]', 'Immediately');

    // Step 6: Submit
    const submitted = await clickBtn(page, '#submit, button[type="submit"], .submit_button');
    await page.waitForTimeout(3000);

    await browser.close();
    return { success: submitted, message: submitted ? 'Applied on Internshala' : 'Internshala: submit button not found' };

  } catch (err) {
    await browser.close();
    return { success: false, message: `Internshala error: ${err.message}` };
  }
}

// ── 2. LinkedIn Easy Apply ─────────────────────────────────────────────────────
async function applyLinkedIn(applyLink) {
  const browser = await launchBrowser();
  const page = await browser.newPage();

  try {
    // Step 1: Login
    console.log('[AutoApply] Logging into LinkedIn...');
    await page.goto('https://www.linkedin.com/login', { waitUntil: 'networkidle2', timeout: 30000 });

    await typeInto(page, '#username', CREDS.linkedin.email);
    await typeInto(page, '#password', CREDS.linkedin.password);
    await clickBtn(page, '[data-litms-control-urn="login-submit"], button[type="submit"]');
    await page.waitForTimeout(4000);

    // Step 2: Go to job
    await page.goto(applyLink, { waitUntil: 'networkidle2', timeout: 30000 });
    await page.waitForTimeout(2000);

    // Step 3: Click Easy Apply button
    const easyApply = await clickBtn(page, '.jobs-apply-button, [data-control-name="jobdetails_topcard_inapply"]');
    if (!easyApply) {
      await browser.close();
      return { success: false, message: 'LinkedIn: No Easy Apply button found' };
    }
    await page.waitForTimeout(2000);

    // Step 4: Fill phone if asked
    await typeInto(page, 'input[id*="phoneNumber"], input[aria-label*="Phone" i]', PROFILE.phone);

    // Step 5: Handle multi-step form — click Next/Submit up to 5 times
    for (let i = 0; i < 5; i++) {
      const nextBtn = await page.$('button[aria-label="Continue to next step"], button[aria-label="Submit application"], button[aria-label="Review your application"]');
      if (!nextBtn) break;
      const label = await nextBtn.evaluate(el => el.getAttribute('aria-label') || el.textContent);
      await nextBtn.click();
      await page.waitForTimeout(2000);
      if (label && label.toLowerCase().includes('submit')) break;
    }

    await browser.close();
    return { success: true, message: 'Applied via LinkedIn Easy Apply' };

  } catch (err) {
    await browser.close();
    return { success: false, message: `LinkedIn error: ${err.message}` };
  }
}

// ── 3. Indeed Apply ────────────────────────────────────────────────────────────
async function applyIndeed(applyLink) {
  const browser = await launchBrowser();
  const page = await browser.newPage();

  try {
    console.log('[AutoApply] Logging into Indeed...');
    await page.goto('https://secure.indeed.com/auth', { waitUntil: 'networkidle2', timeout: 30000 });

    await typeInto(page, 'input[name="__email"], input[type="email"]', CREDS.indeed.email);
    await clickBtn(page, 'button[type="submit"]');
    await page.waitForTimeout(2000);
    await typeInto(page, 'input[name="__password"], input[type="password"]', CREDS.indeed.password);
    await clickBtn(page, 'button[type="submit"]');
    await page.waitForTimeout(4000);

    await page.goto(applyLink, { waitUntil: 'networkidle2', timeout: 30000 });
    await page.waitForTimeout(2000);

    // Click Apply / Easily Apply
    await clickBtn(page, '#indeedApplyButton, .ia-IndeedApplyButton, [data-testid="indeedApplyButton"]');
    await page.waitForTimeout(3000);

    // Fill fields in the apply iframe if present
    const frames = page.frames();
    for (const frame of frames) {
      await typeInto(frame, 'input[name="applicant.name"]', PROFILE.name).catch(() => {});
      await typeInto(frame, 'input[name="applicant.phoneNumber"]', PROFILE.phone).catch(() => {});
      await clickBtn(frame, 'button[type="submit"]').catch(() => {});
    }

    await page.waitForTimeout(3000);
    await browser.close();
    return { success: true, message: 'Applied on Indeed' };

  } catch (err) {
    await browser.close();
    return { success: false, message: `Indeed error: ${err.message}` };
  }
}

// ── 4. Wellfound Apply ─────────────────────────────────────────────────────────
async function applyWellfound(applyLink) {
  const browser = await launchBrowser();
  const page = await browser.newPage();

  try {
    console.log('[AutoApply] Logging into Wellfound...');
    await page.goto('https://wellfound.com/login', { waitUntil: 'networkidle2', timeout: 30000 });

    await typeInto(page, 'input[name="user[email]"], input[type="email"]', CREDS.wellfound.email);
    await typeInto(page, 'input[name="user[password]"], input[type="password"]', CREDS.wellfound.password);
    await clickBtn(page, 'input[type="submit"], button[type="submit"]');
    await page.waitForTimeout(4000);

    await page.goto(applyLink, { waitUntil: 'networkidle2', timeout: 30000 });
    await page.waitForTimeout(2000);

    // Click Apply
    await clickBtn(page, '[data-test="apply-button"], .apply-button, button[class*="apply" i]');
    await page.waitForTimeout(2000);

    // Fill intro / cover letter
    await typeInto(page, 'textarea[placeholder*="intro" i], textarea[placeholder*="cover" i], textarea[name*="note" i]', PROFILE.coverLetter);

    // Upload resume if file input present
    const fileInput = await page.$('input[type="file"]');
    if (fileInput) await fileInput.uploadFile(PROFILE.resumePath);
    await page.waitForTimeout(1000);

    await clickBtn(page, 'button[type="submit"], [data-test="submit-application"]');
    await page.waitForTimeout(3000);

    await browser.close();
    return { success: true, message: 'Applied on Wellfound' };

  } catch (err) {
    await browser.close();
    return { success: false, message: `Wellfound error: ${err.message}` };
  }
}

// ── 5. Generic Fallback ────────────────────────────────────────────────────────
async function applyGeneric(applyLink) {
  const browser = await launchBrowser();
  const page = await browser.newPage();

  try {
    await page.goto(applyLink, { waitUntil: 'networkidle2', timeout: 30000 });
    await page.waitForTimeout(2000);

    // Try to fill common fields
    const fieldMap = [
      { selectors: ['input[name*="name" i]', 'input[placeholder*="name" i]', 'input[id*="name" i]'], value: PROFILE.name },
      { selectors: ['input[type="email"]', 'input[name*="email" i]'], value: PROFILE.email },
      { selectors: ['input[type="tel"]', 'input[name*="phone" i]', 'input[placeholder*="phone" i]'], value: PROFILE.phone },
      { selectors: ['textarea[name*="cover" i]', 'textarea[placeholder*="cover" i]', 'textarea[placeholder*="why" i]'], value: PROFILE.coverLetter },
    ];

    for (const { selectors, value } of fieldMap) {
      for (const sel of selectors) {
        if (await typeInto(page, sel, value)) break;
      }
    }

    // Upload resume
    const fileInput = await page.$('input[type="file"]');
    if (fileInput) await fileInput.uploadFile(PROFILE.resumePath);

    await clickBtn(page, 'button[type="submit"], input[type="submit"]');
    await page.waitForTimeout(3000);

    await browser.close();
    return { success: true, message: 'Applied (generic form fill)' };

  } catch (err) {
    await browser.close();
    return { success: false, message: `Generic apply error: ${err.message}` };
  }
}

// ── Main Router ────────────────────────────────────────────────────────────────
async function applyToJob(job) {
  const source = (job.source || '').toLowerCase();
  const cred = CREDS[source];

  // Check if credentials are configured for this platform
  if (cred && (!cred.password || cred.password.startsWith('your_'))) {
    return { success: false, message: `${job.source} password not set in .env — please add it` };
  }

  console.log(`[AutoApply] Applying to "${job.title}" at ${job.company} via ${job.source}`);

  if (source === 'internshala') return await applyInternshala(job.applyLink);
  if (source === 'linkedin')    return await applyLinkedIn(job.applyLink);
  if (source === 'indeed')      return await applyIndeed(job.applyLink);
  if (source === 'wellfound')   return await applyWellfound(job.applyLink);
  return await applyGeneric(job.applyLink);
}

module.exports = { applyToJob, PROFILE };
