// Auto-detect API URL: use current origin in production, localhost in dev
const API = window.location.hostname === 'localhost'
  ? 'http://localhost:5000'
  : window.location.origin;

// ── State ──────────────────────────────────────────────────────────────────────
let selectedSkills = [];
let currentToken = localStorage.getItem('token') || null;
let currentUser = JSON.parse(localStorage.getItem('user') || 'null');
let currentView = 'grid';
let allJobs = [];

// ── Init ───────────────────────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  updateAuthUI();
  loadJobs();

  // Live search on Enter key
  document.getElementById('search-input').addEventListener('keydown', e => {
    if (e.key === 'Enter') applyFilters();
  });
});

// ── Section Navigation ─────────────────────────────────────────────────────────
function showSection(name, btn) {
  ['jobs', 'saved', 'applied'].forEach(s => {
    document.getElementById(`section-${s}`).style.display = s === name ? 'block' : 'none';
  });

  document.querySelectorAll('.nav-item').forEach(b => b.classList.remove('active'));
  if (btn) btn.classList.add('active');

  const titles = {
    jobs: ['Browse Jobs', 'Discover opportunities from top platforms'],
    saved: ['Saved Jobs', 'Your bookmarked opportunities'],
    applied: ['Applications', 'Track your job applications']
  };
  document.getElementById('page-title').textContent = titles[name][0];
  document.getElementById('page-subtitle').textContent = titles[name][1];

  if (name === 'saved') loadSavedJobs();
  if (name === 'applied') loadAppliedJobs();
}

// ── Load Jobs ──────────────────────────────────────────────────────────────────
async function loadJobs() {
  try {
    const res = await fetch(`${API}/jobs`);
    const data = await res.json();
    allJobs = data.jobs || [];
    renderJobs(allJobs);
    updateStats(allJobs);
  } catch {
    document.getElementById('jobs-grid').innerHTML = `
      <div class="empty-state">
        <div class="empty-icon">⚠️</div>
        <h3>Could not connect to server</h3>
        <p>Make sure the backend is running on port 5000</p>
      </div>`;
  }
}

// ── Filters ────────────────────────────────────────────────────────────────────
async function applyFilters() {
  const role = document.getElementById('filter-role').value;
  const location = document.getElementById('filter-location').value;
  const source = document.getElementById('filter-source').value;
  const search = document.getElementById('search-input').value;
  const remoteOnly = document.getElementById('filter-remote').checked;

  try {
    const res = await fetch(`${API}/jobs/filter`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ role, skills: selectedSkills, location, search, source, remoteOnly })
    });
    const data = await res.json();
    renderJobs(data.jobs || []);
  } catch {
    showToast('Filter request failed', 'error');
  }
}

function resetFilters() {
  document.getElementById('filter-role').value = 'All';
  document.getElementById('filter-location').value = '';
  document.getElementById('filter-source').value = '';
  document.getElementById('search-input').value = '';
  document.getElementById('filter-remote').checked = true; // keep remote-first as default
  selectedSkills = [];
  document.querySelectorAll('.chip').forEach(c => c.classList.remove('active'));
  loadJobs();
}

function toggleSkill(el) {
  const skill = el.dataset.skill;
  if (selectedSkills.includes(skill)) {
    selectedSkills = selectedSkills.filter(s => s !== skill);
    el.classList.remove('active');
  } else {
    selectedSkills.push(skill);
    el.classList.add('active');
  }
}

// ── View Toggle ────────────────────────────────────────────────────────────────
function setView(v) {
  currentView = v;
  const grid = document.getElementById('jobs-grid');
  grid.classList.toggle('list-view', v === 'list');
  document.getElementById('view-grid').classList.toggle('active', v === 'grid');
  document.getElementById('view-list').classList.toggle('active', v === 'list');
}

// ── Render Jobs ────────────────────────────────────────────────────────────────
function renderJobs(jobs) {
  const grid = document.getElementById('jobs-grid');
  const count = jobs.length;

  document.getElementById('job-count').textContent =
    `${count} ${count === 1 ? 'job' : 'jobs'} found`;
  document.getElementById('nav-count').textContent = count;

  if (count === 0) {
    grid.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon">🔍</div>
        <h3>No jobs match your filters</h3>
        <p>Try adjusting your search criteria</p>
      </div>`;
    return;
  }

  grid.innerHTML = jobs.map(job => {
    const initials = (job.company || 'J').substring(0, 2).toUpperCase();
    const skills = (job.skills || []).slice(0, 4);
    const title = job.title || '';
    const isFresher = /intern|fresher|entry.level|junior|trainee/i.test(title);

    return `
    <div class="job-card">
      <div class="job-card-top">
        <div class="job-company-logo">${escHtml(initials)}</div>
        <div class="job-card-title-wrap">
          <div class="job-title">${escHtml(title)}</div>
          <div class="job-company">${escHtml(job.company)}</div>
        </div>
        <div style="display:flex;flex-direction:column;gap:4px;align-items:flex-end;flex-shrink:0">
          ${job.isRemote ? '<span class="remote-badge">🌐 Remote</span>' : ''}
          ${isFresher ? '<span class="fresher-badge">🎓 Fresher</span>' : ''}
          ${job.isNew && !job.isRemote && !isFresher ? '<span class="new-tag">NEW</span>' : ''}
        </div>
      </div>

      <div class="job-meta">
        <span class="job-meta-item">
          <svg viewBox="0 0 24 24"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"/><circle cx="12" cy="10" r="3"/></svg>
          ${escHtml(job.location || 'Remote')}
        </span>
        <span class="job-meta-item">
          <svg viewBox="0 0 24 24"><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 7V5a2 2 0 00-2-2h-4a2 2 0 00-2 2v2"/></svg>
          ${escHtml(job.role || 'Other')}
        </span>
        <span class="job-meta-item">
          <svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
          ${timeAgo(job.createdAt)}
        </span>
        ${job.stipend ? `<span class="job-meta-item" style="color:var(--success)">💰 ${escHtml(job.stipend)}</span>` : ''}
      </div>

      ${skills.length ? `<div class="job-skills">${skills.map(s => `<span class="skill-tag">${escHtml(s)}</span>`).join('')}</div>` : ''}

      <div class="job-footer">
        <span class="source-pill">${escHtml(job.source || 'Unknown')}</span>
        <div class="job-actions">
          <button class="btn btn-icon" title="Save job" onclick="saveJob('${job._id}', this)">
            <svg viewBox="0 0 24 24"><path d="M19 21l-7-5-7 5V5a2 2 0 012-2h10a2 2 0 012 2z"/></svg>
          </button>
          <a href="${job.applyLink}" target="_blank" rel="noopener" class="btn btn-ghost">Apply</a>
          <button class="btn btn-success" onclick="autoApply('${job._id}', this)">⚡ Auto</button>
        </div>
      </div>
    </div>`;
  }).join('');
}

// ── Stats ──────────────────────────────────────────────────────────────────────
function updateStats(jobs) {
  document.getElementById('stat-total').textContent = jobs.length;
  document.getElementById('stat-new').textContent = jobs.filter(j => j.isNew).length;
  const companies = new Set(jobs.map(j => j.company)).size;
  document.getElementById('stat-companies').textContent = companies;
}

// ── Save Job ───────────────────────────────────────────────────────────────────
async function saveJob(jobId, btn) {
  if (!currentToken) { openModal('login'); return; }
  try {
    const res = await fetch(`${API}/jobs/save`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${currentToken}` },
      body: JSON.stringify({ jobId })
    });
    const data = await res.json();
    if (data.success) btn.classList.add('saved');
    showToast(data.message, data.success ? 'success' : 'info');
  } catch {
    showToast('Failed to save job', 'error');
  }
}

// ── Auto Apply ─────────────────────────────────────────────────────────────────
async function autoApply(jobId, btn) {
  btn.disabled = true;
  btn.textContent = '⏳';
  try {
    const headers = { 'Content-Type': 'application/json' };
    if (currentToken) headers['Authorization'] = `Bearer ${currentToken}`;
    const res = await fetch(`${API}/apply`, {
      method: 'POST', headers,
      body: JSON.stringify({ jobId })
    });
    const data = await res.json();
    btn.textContent = data.success ? '✅' : '❌';
    showToast(data.message, data.success ? 'success' : 'error');
  } catch {
    btn.textContent = '⚡ Auto';
    btn.disabled = false;
    showToast('Auto-apply failed', 'error');
  }
}

// ── Saved Jobs ─────────────────────────────────────────────────────────────────
async function loadSavedJobs() {
  const grid = document.getElementById('saved-grid');
  if (!currentToken) {
    grid.innerHTML = `<div class="empty-state"><div class="empty-icon">🔒</div><h3>Sign in required</h3><p>Login to see your saved jobs</p></div>`;
    return;
  }
  try {
    const res = await fetch(`${API}/jobs/saved`, { headers: { 'Authorization': `Bearer ${currentToken}` } });
    const data = await res.json();
    const jobs = data.jobs || [];
    if (!jobs.length) {
      grid.innerHTML = `<div class="empty-state"><div class="empty-icon">🔖</div><h3>No saved jobs yet</h3><p>Bookmark jobs while browsing</p></div>`;
      return;
    }
    grid.innerHTML = jobs.map(job => `
      <div class="job-card">
        <div class="job-card-top">
          <div class="job-company-logo">${escHtml((job.company||'J').substring(0,2).toUpperCase())}</div>
          <div class="job-card-title-wrap">
            <div class="job-title">${escHtml(job.title)}</div>
            <div class="job-company">${escHtml(job.company)}</div>
          </div>
        </div>
        <div class="job-meta">
          <span class="job-meta-item">${escHtml(job.location||'Remote')}</span>
        </div>
        <div class="job-footer">
          <span class="source-pill">${escHtml(job.source||'')}</span>
          <a href="${job.applyLink}" target="_blank" class="btn btn-primary">Apply Now</a>
        </div>
      </div>`).join('');
  } catch {
    grid.innerHTML = `<div class="empty-state"><div class="empty-icon">⚠️</div><h3>Failed to load</h3></div>`;
  }
}

// ── Applied Jobs ───────────────────────────────────────────────────────────────
async function loadAppliedJobs() {
  const list = document.getElementById('applied-list');
  if (!currentToken) {
    list.innerHTML = `<div class="empty-state"><div class="empty-icon">🔒</div><h3>Sign in required</h3><p>Login to track your applications</p></div>`;
    return;
  }
  try {
    const res = await fetch(`${API}/jobs/applied`, { headers: { 'Authorization': `Bearer ${currentToken}` } });
    const data = await res.json();
    const applied = data.appliedJobs || [];
    if (!applied.length) {
      list.innerHTML = `<div class="empty-state"><div class="empty-icon">📋</div><h3>No applications yet</h3><p>Use Auto Apply on any job to start tracking</p></div>`;
      return;
    }
    list.innerHTML = `
      <div class="applied-table-wrap">
        <table class="applied-table">
          <thead><tr><th>Position</th><th>Company</th><th>Source</th><th>Applied</th><th>Status</th></tr></thead>
          <tbody>
            ${applied.map(a => `
              <tr>
                <td style="color:var(--text);font-weight:500">${escHtml(a.job?.title||'N/A')}</td>
                <td>${escHtml(a.job?.company||'N/A')}</td>
                <td>${escHtml(a.job?.source||'N/A')}</td>
                <td>${timeAgo(a.appliedAt)}</td>
                <td><span class="status-badge status-${a.status}">${a.status}</span></td>
              </tr>`).join('')}
          </tbody>
        </table>
      </div>`;
  } catch {
    list.innerHTML = `<div class="empty-state"><div class="empty-icon">⚠️</div><h3>Failed to load</h3></div>`;
  }
}

// ── Auth ───────────────────────────────────────────────────────────────────────
async function login() {
  const email = document.getElementById('login-email').value.trim();
  const password = document.getElementById('login-password').value;
  document.getElementById('login-error').textContent = '';
  if (!email || !password) { document.getElementById('login-error').textContent = 'Please fill all fields'; return; }
  try {
    const res = await fetch(`${API}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    const data = await res.json();
    if (data.success) { setAuth(data.token, data.user); closeModal(); showToast(`Welcome back, ${data.user.name}`, 'success'); }
    else document.getElementById('login-error').textContent = data.message;
  } catch { document.getElementById('login-error').textContent = 'Connection error'; }
}

async function signup() {
  const name = document.getElementById('signup-name').value.trim();
  const email = document.getElementById('signup-email').value.trim();
  const password = document.getElementById('signup-password').value;
  document.getElementById('signup-error').textContent = '';
  if (!name || !email || !password) { document.getElementById('signup-error').textContent = 'Please fill all fields'; return; }
  if (password.length < 6) { document.getElementById('signup-error').textContent = 'Password must be at least 6 characters'; return; }
  try {
    const res = await fetch(`${API}/auth/signup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, password })
    });
    const data = await res.json();
    if (data.success) { setAuth(data.token, data.user); closeModal(); showToast(`Welcome, ${data.user.name}!`, 'success'); }
    else document.getElementById('signup-error').textContent = data.message;
  } catch { document.getElementById('signup-error').textContent = 'Connection error'; }
}

function logout() {
  currentToken = null; currentUser = null;
  localStorage.removeItem('token'); localStorage.removeItem('user');
  updateAuthUI();
  showToast('Signed out successfully', 'info');
}

function setAuth(token, user) {
  currentToken = token; currentUser = user;
  localStorage.setItem('token', token);
  localStorage.setItem('user', JSON.stringify(user));
  updateAuthUI();
}

function updateAuthUI() {
  const isLoggedIn = !!currentUser;
  document.getElementById('sidebar-auth').style.display = isLoggedIn ? 'none' : 'block';
  document.getElementById('sidebar-user').style.display = isLoggedIn ? 'block' : 'none';
  if (isLoggedIn) {
    document.getElementById('sidebar-name').textContent = currentUser.name;
    document.getElementById('sidebar-email').textContent = currentUser.email;
    document.getElementById('user-avatar').textContent = currentUser.name.charAt(0).toUpperCase();
  }
}

// ── Modal ──────────────────────────────────────────────────────────────────────
function openModal(type) {
  document.getElementById('modal-overlay').classList.add('open');
  document.getElementById('modal-login').style.display = type === 'login' ? 'block' : 'none';
  document.getElementById('modal-signup').style.display = type === 'signup' ? 'block' : 'none';
}

function closeModal() {
  document.getElementById('modal-overlay').classList.remove('open');
}

// ── Toast ──────────────────────────────────────────────────────────────────────
let toastTimer;
function showToast(msg, type = 'success') {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.className = `toast show ${type}`;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 3500);
}

// ── Helpers ────────────────────────────────────────────────────────────────────
function escHtml(s) {
  return String(s||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

function timeAgo(d) {
  if (!d) return '';
  const m = Math.floor((Date.now() - new Date(d)) / 60000);
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  return `${Math.floor(h/24)}d ago`;
}
