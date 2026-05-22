//  AttendX — Attendance Management System 


// CONSTANTS & INITIAL STATE
const AVATAR_COLORS = ['#6c63ff','#34d399','#f87171','#fbbf24','#f472b6','#38bdf8','#a78bfa','#fb923c'];
const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];
const DAYS   = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];

const PAGE_TITLES = {
  dashboard:  'Dashboard',
  attendance: 'Mark Attendance',
  calendar:   'Attendance Calendar',
  employees:  'Employees',
  leaves:     'Leave Management',
  reports:    'Reports & Analytics',
  profile:    'My Profile',
  settings:   'Settings'
};

let state = {
  currentUser:   null,
  users:         JSON.parse(localStorage.getItem('ax_users')      || '[]'),
  employees:     JSON.parse(localStorage.getItem('ax_employees')  || '[]'),
  attendance:    JSON.parse(localStorage.getItem('ax_attendance') || '{}'),
  leaves:        JSON.parse(localStorage.getItem('ax_leaves')     || '[]'),
  holidays:      JSON.parse(localStorage.getItem('ax_holidays')   || '[]'),
  settings:      JSON.parse(localStorage.getItem('ax_settings')   || '{"workStart":"09:00","workEnd":"18:00","lateThreshold":15}'),
  editingEmpId:  null,
  calYear:       new Date().getFullYear(),
  calMonth:      new Date().getMonth(),
  leaveFilter:   'all',
  notifications: []
};


//  HELPERS

function fmtDate(d)      { return d.toISOString().split('T')[0]; }
function getInitials(n)  { return n.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2); }

function avatar(emp, size = 34) {
  const r = Math.round(size * 0.26);
  return `<div class="td-av" style="background:${emp.color||'var(--accent)'};width:${size}px;height:${size}px;border-radius:${r}px">${getInitials(emp.name)}</div>`;
}

function saveData() {
  localStorage.setItem('ax_users',      JSON.stringify(state.users));
  localStorage.setItem('ax_employees',  JSON.stringify(state.employees));
  localStorage.setItem('ax_attendance', JSON.stringify(state.attendance));
  localStorage.setItem('ax_leaves',     JSON.stringify(state.leaves));
  localStorage.setItem('ax_holidays',   JSON.stringify(state.holidays));
  localStorage.setItem('ax_settings',   JSON.stringify(state.settings));
}

function daysBetween(a, b) {
  return Math.max(1, Math.round((new Date(b) - new Date(a)) / (1000 * 86400)) + 1);
}


//  SEED DATA

function seedEmployees() {
  const names = [
    ['Priya Sharma',    'Engineering', 'Senior Engineer'],
    ['Rahul Verma',     'Design',      'UI/UX Designer'],
    ['Ananya Patel',    'Marketing',   'Marketing Lead'],
    ['Vikram Singh',    'Sales',       'Sales Manager'],
    ['Deepa Nair',      'HR',          'HR Specialist'],
    ['Arjun Mehta',     'Finance',     'Financial Analyst'],
    ['Sneha Joshi',     'Engineering', 'Backend Developer'],
    ['Karan Gupta',     'Operations',  'Ops Manager'],
    ['Neha Agarwal',    'Design',      'Product Designer'],
    ['Amit Kumar',      'Engineering', 'DevOps Engineer'],
    ['Riya Bose',       'Marketing',   'Content Writer'],
    ['Suresh Pillai',   'Sales',       'Sales Rep']
  ];
  names.forEach((d, i) => {
    state.employees.push({
      id:       'e' + (i + 1),
      name:     d[0],
      email:    d[0].split(' ')[0].toLowerCase() + '@company.com',
      dept:     d[1],
      role:     d[2],
      phone:    '+91 9' + Math.floor(Math.random() * 100000000 + 1000000000).toString().slice(1),
      joinDate: '2022-' + String(1 + i % 12).padStart(2,'0') + '-15',
      address:  'Bangalore, Karnataka',
      salary:   Math.floor(40000 + Math.random() * 80000),
      type:     'Full-time',
      color:    AVATAR_COLORS[i % AVATAR_COLORS.length],
      status:   'Active'
    });
  });
  seedAttendance();
  saveData();
}

function seedAttendance() {
  const today = new Date();
  state.employees.forEach(emp => {
    for (let d = 0; d < 60; d++) {
      const dt = new Date(today);
      dt.setDate(dt.getDate() - d);
      if (dt.getDay() === 0 || dt.getDay() === 6) continue;
      const key = fmtDate(dt);
      if (!state.attendance[key]) state.attendance[key] = {};
      const r = Math.random();
      state.attendance[key][emp.id] = r < 0.78 ? 'P' : r < 0.88 ? 'A' : r < 0.94 ? 'L' : 'H';
    }
  });
}

function seedHolidays() {
  const holidays = [
    { name: 'Republic Day',      date: '2025-01-26', type: 'National' },
    { name: 'Holi',              date: '2025-03-14', type: 'National' },
    { name: 'Good Friday',       date: '2025-04-18', type: 'National' },
    { name: 'Independence Day',  date: '2025-08-15', type: 'National' },
    { name: 'Gandhi Jayanti',    date: '2025-10-02', type: 'National' },
    { name: 'Diwali',            date: '2025-10-20', type: 'National' },
    { name: 'Christmas',         date: '2025-12-25', type: 'National' }
  ];
  holidays.forEach((h, i) => state.holidays.push({ id: 'h' + i, ...h }));
  saveData();
}


//  THEME TOGGLE (Light / Dark)

function toggleTheme() {
  const isLight = document.body.classList.toggle('light');
  localStorage.setItem('ax_theme', isLight ? 'light' : 'dark');
  updateThemeIcon(isLight);
  toast(isLight ? '☀️ Light mode on' : '🌙 Dark mode on', 'info');
}

function updateThemeIcon(isLight) {
  const btn = document.getElementById('theme-toggle-btn');
  if (btn) btn.textContent = isLight ? '☀️' : '🌙';
}

function applyStoredTheme() {
  const saved = localStorage.getItem('ax_theme');
  const isLight = saved === 'light';
  if (isLight) document.body.classList.add('light');
  updateThemeIcon(isLight);
}


//  INITIALIZATION

function init() {
  applyStoredTheme();
  // Ensure default admin exists
  if (!state.users.find(u => u.email === 'admin@attendx.com')) {
    state.users.push({
      id:       'u1',
      name:     'Alex Johnson',
      email:    'admin@attendx.com',
      password: 'admin123',
      role:     'Administrator',
      dept:     'Management',
      phone:    '+91 98765 43210',
      joinDate: '2023-01-15',
      address:  'Mumbai, Maharashtra'
    });
    saveData();
  }
  if (state.employees.length === 0) seedEmployees();
  if (state.holidays.length  === 0) seedHolidays();

  // Restore session if exists
  const sess = sessionStorage.getItem('ax_current');
  if (sess) {
    state.currentUser = JSON.parse(sess);
    showApp();
  } else {
    showAuth();
  }
}


//  AUTH

function showAuth() {
  document.getElementById('auth-screen').style.display = 'flex';
  document.getElementById('app').style.display = 'none';
}

function showApp() {
  document.getElementById('auth-screen').style.display = 'none';
  document.getElementById('app').style.display = 'block';
  updateSidebarUser();
  navigate('dashboard');
  generateNotifications();
}

function switchAuthTab(t) {
  document.querySelectorAll('.auth-tab').forEach((b, i) => b.classList.toggle('active', i === (t === 'login' ? 0 : 1)));
  document.getElementById('login-form').style.display    = t === 'login'    ? 'block' : 'none';
  document.getElementById('register-form').style.display = t === 'register' ? 'block' : 'none';
}

function doLogin() {
  const email = document.getElementById('login-email').value.trim();
  const pass  = document.getElementById('login-pass').value;
  const user  = state.users.find(u => u.email === email && u.password === pass);
  if (!user) { toast('Invalid email or password', 'error'); return; }
  state.currentUser = user;
  sessionStorage.setItem('ax_current', JSON.stringify(user));
  toast('Welcome back, ' + user.name.split(' ')[0] + '! 👋', 'success');
  showApp();
}

function doRegister() {
  const name  = document.getElementById('reg-name').value.trim();
  const email = document.getElementById('reg-email').value.trim();
  const pass  = document.getElementById('reg-pass').value;
  if (!name || !email || !pass) { toast('Please fill all fields', 'error'); return; }
  if (pass.length < 6)          { toast('Password must be at least 6 characters', 'error'); return; }
  if (state.users.find(u => u.email === email)) { toast('Email already registered', 'error'); return; }
  const user = { id: 'u' + Date.now(), name, email, password: pass, role: 'Manager', dept: 'Management', phone: '', joinDate: fmtDate(new Date()), address: '' };
  state.users.push(user);
  saveData();
  state.currentUser = user;
  sessionStorage.setItem('ax_current', JSON.stringify(user));
  toast('Account created! Welcome, ' + name.split(' ')[0] + '! 🎉', 'success');
  showApp();
}

function doLogout() {
  sessionStorage.removeItem('ax_current');
  state.currentUser = null;
  toast('Signed out successfully', 'info');
  showAuth();
}

function updateSidebarUser() {
  const u = state.currentUser;
  if (!u) return;
  document.getElementById('sidebar-user-av').innerHTML = `<div style="width:100%;height:100%;background:linear-gradient(135deg,var(--accent),var(--pink));display:flex;align-items:center;justify-content:center;font-size:15px;font-weight:700;color:#fff">${getInitials(u.name)}</div>`;
  document.getElementById('sidebar-user-name').textContent = u.name;
  document.getElementById('sidebar-user-role').textContent = u.role;
}

//  NAVIGATION

function navigate(page) {
  // Hide all pages
  document.querySelectorAll('.page-content').forEach(p => p.classList.add('hidden'));
  // Deactivate all nav items
  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));

  // Show target page with animation
  const p = document.getElementById('page-' + page);
  if (p) {
    p.classList.remove('hidden');
    p.style.animation = 'none';
    p.offsetHeight; // force reflow
    p.style.animation = 'fadeUp .4s ease both';
  }

  // Activate matching nav item
  document.querySelectorAll('.nav-item').forEach(n => {
    if (n.getAttribute('onclick') && n.getAttribute('onclick').includes("'" + page + "'")) {
      n.classList.add('active');
    }
  });

  document.getElementById('topbar-title').textContent = PAGE_TITLES[page] || page;
  closeNotif();

  // Render the page
  const renders = {
    dashboard:  renderDashboard,
    attendance: renderAttendance,
    calendar:   renderCalendar,
    employees:  renderEmployees,
    leaves:     renderLeaves,
    reports:    renderReports,
    profile:    renderProfile,
    settings:   renderSettings
  };
  if (renders[page]) renders[page]();
}

//  DASHBOARD

function renderDashboard() {
  const today    = fmtDate(new Date());
  const todayAtt = state.attendance[today] || {};
  const total    = state.employees.length;
  const present  = Object.values(todayAtt).filter(v => v === 'P').length;
  const absent   = Object.values(todayAtt).filter(v => v === 'A').length;
  const late     = Object.values(todayAtt).filter(v => v === 'L').length;
  const onLeave  = state.leaves.filter(l => l.status === 'Approved' && l.from <= today && l.to >= today).length;

  document.getElementById('stats-grid').innerHTML = `
    <div class="stat-card green" onclick="navigate('attendance')">
      <span class="stat-icon">✅</span>
      <div class="stat-val" style="color:var(--green)">${present}</div>
      <div class="stat-label">Present Today</div>
      <div class="stat-change up">↑ ${total > 0 ? Math.round(present / total * 100) : 0}% rate</div>
    </div>
    <div class="stat-card red" onclick="navigate('attendance')">
      <span class="stat-icon">❌</span>
      <div class="stat-val" style="color:var(--red)">${absent}</div>
      <div class="stat-label">Absent Today</div>
      <div class="stat-change down">${total - present} not marked</div>
    </div>
    <div class="stat-card amber">
      <span class="stat-icon">⏰</span>
      <div class="stat-val" style="color:var(--amber)">${late}</div>
      <div class="stat-label">Late Arrivals</div>
      <div class="stat-change down">Check schedule</div>
    </div>
    <div class="stat-card purple" onclick="navigate('leaves')">
      <span class="stat-icon">📋</span>
      <div class="stat-val" style="color:var(--accent2)">${onLeave}</div>
      <div class="stat-label">On Leave</div>
      <div class="stat-change up">${state.leaves.filter(l => l.status === 'Pending').length} pending</div>
    </div>`;

  // Weekly bar chart
  const today2 = new Date();
  let barHTML = '';
  const dayLabels = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
  for (let i = 6; i >= 0; i--) {
    const d   = new Date(today2); d.setDate(d.getDate() - i);
    const key = fmtDate(d);
    const att = state.attendance[key] || {};
    const pct = total > 0 ? Math.round(Object.values(att).filter(v => v === 'P').length / total * 100) : 0;
    const isToday = key === today;
    barHTML += `<div class="bar-wrap">
      <div class="bar-val">${pct}%</div>
      <div class="bar" style="height:${Math.max(pct * 1.4, 4)}px;${isToday ? 'background:linear-gradient(180deg,var(--green),rgba(52,211,153,0.4))' : ''}"></div>
      <div class="bar-label">${dayLabels[d.getDay() === 0 ? 6 : d.getDay() - 1]}</div>
    </div>`;
  }
  document.getElementById('bar-chart').innerHTML = barHTML;

  // Donut chart
  drawDonut(present, absent, late, onLeave, total);

  // Recent activity feed
  const dates = Object.keys(state.attendance).sort().reverse().slice(0, 3);
  let acts = [];
  dates.forEach(date => {
    Object.entries(state.attendance[date] || {}).slice(0, 3).forEach(([eid, status]) => {
      const emp = state.employees.find(e => e.id === eid);
      if (emp) acts.push({ emp, status, date });
    });
  });
  acts = acts.slice(0, 8);
  const statusCls   = { P: 'present', A: 'absent', L: 'late', H: 'half' };
  const statusLabel = { P: 'Present', A: 'Absent', L: 'Late', H: 'Half Day' };
  document.getElementById('activity-list').innerHTML = acts.map(a => `
    <div class="activity-item">
      <div class="activity-av" style="background:${a.emp.color}">${getInitials(a.emp.name)}</div>
      <div class="activity-info">
        <div class="activity-name">${a.emp.name}</div>
        <div class="activity-desc">${a.emp.dept}</div>
      </div>
      <span class="status-pill status-${statusCls[a.status]}">${statusLabel[a.status]}</span>
      <div class="activity-time">${a.date}</div>
    </div>`).join('');

  // Pending leaves widget
  const pending = state.leaves.filter(l => l.status === 'Pending').slice(0, 4);
  document.getElementById('pending-badge').textContent = pending.length;
  document.getElementById('leave-badge').textContent   = pending.length;
  document.getElementById('pending-leaves-list').innerHTML = pending.length
    ? pending.map(l => {
        const emp = state.employees.find(e => e.id === l.empId) || { name: 'Unknown', color: 'var(--muted)' };
        return `<div class="activity-item">
          <div class="activity-av" style="background:${emp.color}">${getInitials(emp.name)}</div>
          <div class="activity-info">
            <div class="activity-name">${emp.name}</div>
            <div class="activity-desc">${l.type} • ${l.from} to ${l.to}</div>
          </div>
          <div style="display:flex;gap:6px">
            <button class="action-btn" onclick="quickLeave('${l.id}','Approved')" title="Approve">✓</button>
            <button class="action-btn danger" onclick="quickLeave('${l.id}','Rejected')" title="Reject">✗</button>
          </div>
        </div>`;
      }).join('')
    : `<div class="empty"><div class="empty-icon">🎉</div><div>No pending leaves</div></div>`;
}

function drawDonut(present, absent, late, onLeave, total) {
  const canvas = document.getElementById('donut-canvas');
  const ctx    = canvas.getContext('2d');
  const not    = total - present - absent - late - onLeave;
  const data   = [
    { val: present,          color: '#34d399', label: 'Present'    },
    { val: absent,           color: '#f87171', label: 'Absent'     },
    { val: late,             color: '#fbbf24', label: 'Late'       },
    { val: onLeave,          color: '#a78bfa', label: 'On Leave'   },
    { val: Math.max(not, 0), color: '#2a2a3a', label: 'Not Marked' },
  ].filter(d => d.val > 0);
  const sum = data.reduce((a, b) => a + b.val, 0) || 1;
  ctx.clearRect(0, 0, 140, 140);
  let angle = -Math.PI / 2;
  data.forEach(d => {
    const slice = (d.val / sum) * Math.PI * 2;
    ctx.beginPath(); ctx.moveTo(70, 70);
    ctx.arc(70, 70, 60, angle, angle + slice); ctx.closePath();
    ctx.fillStyle = d.color; ctx.fill();
    angle += slice;
  });
  // Centre hole
  ctx.beginPath(); ctx.arc(70, 70, 36, 0, Math.PI * 2); ctx.fillStyle = '#16161f'; ctx.fill();
  // Centre text
  ctx.fillStyle = '#f0f0ff'; ctx.font = 'bold 18px Syne,sans-serif'; ctx.textAlign = 'center';
  ctx.fillText(total > 0 ? Math.round((present / total) * 100) + '%' : '0%', 70, 75);

  document.getElementById('donut-legend').innerHTML = data
    .filter(d => d.label !== 'Not Marked')
    .map(d => `<div class="legend-item"><div class="legend-dot" style="background:${d.color}"></div><div class="legend-label">${d.label}</div><div class="legend-val">${d.val}</div></div>`)
    .join('');
}

function quickLeave(id, status) {
  const l = state.leaves.find(l => l.id === id);
  if (l) { l.status = status; saveData(); renderDashboard(); toast(`Leave ${status.toLowerCase()}!`, status === 'Approved' ? 'success' : 'error'); }
}


//  MARK ATTENDANCE

function renderAttendance() {
  const dateEl = document.getElementById('attend-date');
  if (!dateEl.value) dateEl.value = fmtDate(new Date());
  const date = dateEl.value;
  const att  = state.attendance[date] || {};
  renderAttendanceSummary(date);
  document.getElementById('attend-grid').innerHTML = state.employees.map(emp => {
    const cur = att[emp.id] || '';
    return `<div class="attend-card">
      <div class="attend-av" style="background:${emp.color}">${getInitials(emp.name)}</div>
      <div class="attend-info">
        <div class="attend-name">${emp.name}</div>
        <div class="attend-dept">${emp.dept} • ${emp.role}</div>
        <div class="attend-toggle">
          <button class="att-btn ${cur==='P'?'active-p':''}" onclick="setAtt('${emp.id}','P','${date}',this)">Present</button>
          <button class="att-btn ${cur==='A'?'active-a':''}" onclick="setAtt('${emp.id}','A','${date}',this)">Absent</button>
          <button class="att-btn ${cur==='L'?'active-l':''}" onclick="setAtt('${emp.id}','L','${date}',this)">Late</button>
          <button class="att-btn ${cur==='H'?'active-h':''}" onclick="setAtt('${emp.id}','H','${date}',this)">Half Day</button>
        </div>
      </div>
    </div>`;
  }).join('');
}

function renderAttendanceSummary(date) {
  const att = state.attendance[date] || {};
  const P = Object.values(att).filter(v => v === 'P').length;
  const A = Object.values(att).filter(v => v === 'A').length;
  const L = Object.values(att).filter(v => v === 'L').length;
  const H = Object.values(att).filter(v => v === 'H').length;
  document.getElementById('attend-summary').innerHTML = `
    <span class="status-pill status-present">✓ Present: ${P}</span>
    <span class="status-pill status-absent">✗ Absent: ${A}</span>
    <span class="status-pill status-late">⏰ Late: ${L}</span>
    <span class="status-pill status-half">½ Half: ${H}</span>`;
}

function setAtt(empId, status, date, btn) {
  if (!state.attendance[date]) state.attendance[date] = {};
  state.attendance[date][empId] = status;
  const card = btn.closest('.attend-card');
  card.querySelectorAll('.att-btn').forEach(b => { b.className = 'att-btn'; });
  const cls = { P: 'active-p', A: 'active-a', L: 'active-l', H: 'active-h' };
  btn.classList.add(cls[status]);
  renderAttendanceSummary(date);
}

function markAll(status) {
  const date = document.getElementById('attend-date').value || fmtDate(new Date());
  if (!state.attendance[date]) state.attendance[date] = {};
  state.employees.forEach(e => state.attendance[date][e.id] = status);
  renderAttendance();
  toast(`All marked as ${status === 'P' ? 'Present' : 'Absent'}!`, 'success');
}

function saveAttendance() {
  saveData();
  toast('Attendance saved successfully! ✅', 'success');
  addNotification('Attendance saved for ' + document.getElementById('attend-date').value);
}

//  CALENDAR

function renderCalendar() {
  document.getElementById('cal-month-label').textContent = MONTHS[state.calMonth] + ' ' + state.calYear;

  // Day name headers
  document.getElementById('cal-day-names').innerHTML = DAYS.map(d => `<div class="cal-day-name">${d}</div>`).join('');

  const firstDay     = new Date(state.calYear, state.calMonth, 1).getDay();
  const daysInMonth  = new Date(state.calYear, state.calMonth + 1, 0).getDate();
  const today        = fmtDate(new Date());
  const holidayDates = state.holidays.map(h => h.date);
  let html = '';

  // Empty cells before first day
  for (let i = 0; i < firstDay; i++) html += `<div class="cal-day other-month"></div>`;

  for (let d = 1; d <= daysInMonth; d++) {
    const date    = `${state.calYear}-${String(state.calMonth + 1).padStart(2,'0')}-${String(d).padStart(2,'0')}`;
    const att     = state.attendance[date] || {};
    const isToday = date === today;
    const isHol   = holidayDates.includes(date);
    const hasLeave= state.leaves.find(l => l.status === 'Approved' && l.from <= date && l.to >= date);
    const attVals = Object.values(att);
    const totalP  = attVals.filter(v => v === 'P').length;
    let cls = 'cal-day';
    if (isToday)          cls += ' today';
    else if (isHol)       cls += ' holiday';
    else if (hasLeave)    cls += ' leave';
    else if (attVals.length > 0) cls += totalP / state.employees.length >= 0.7 ? ' present' : ' absent';
    html += `<div class="${cls}" onclick="showDayDetail('${date}')">${d}</div>`;
  }
  document.getElementById('cal-days').innerHTML = html;

  // Monthly summary stats
  let totalP = 0, totalA = 0, totalL = 0, totalDays = 0;
  for (let d = 1; d <= daysInMonth; d++) {
    const date = `${state.calYear}-${String(state.calMonth + 1).padStart(2,'0')}-${String(d).padStart(2,'0')}`;
    const dt = new Date(date);
    if (dt.getDay() === 0 || dt.getDay() === 6) continue;
    if (state.holidays.find(h => h.date === date)) continue;
    totalDays++;
    const att = state.attendance[date] || {};
    state.employees.forEach(e => {
      const s = att[e.id];
      if (s === 'P') totalP++;
      else if (s === 'A') totalA++;
      else if (s === 'L') totalL++;
    });
  }
  const possible = totalDays * state.employees.length || 1;
  document.getElementById('cal-monthly-stats').innerHTML = `
    <div style="display:flex;flex-direction:column;gap:16px">
      ${[{ label:'Present', val:totalP, color:'var(--green)' },
         { label:'Absent',  val:totalA, color:'var(--red)'   },
         { label:'Late',    val:totalL, color:'var(--amber)'  }].map(s => `
        <div class="rep-card" style="padding:16px">
          <div style="display:flex;justify-content:space-between;margin-bottom:6px">
            <span style="font-size:13px;color:var(--muted)">${s.label}</span>
            <span style="font-weight:700;color:${s.color}">${s.val}</span>
          </div>
          <div class="progress-bar"><div class="progress-fill" style="width:${Math.round(s.val/possible*100)}%;background:${s.color}"></div></div>
        </div>`).join('')}
      <div class="rep-card" style="padding:16px;text-align:center">
        <div style="font-size:36px;font-weight:800;font-family:var(--font);color:var(--accent)">${Math.round(totalP/possible*100)}%</div>
        <div style="font-size:13px;color:var(--muted)">Overall Attendance Rate</div>
      </div>
    </div>`;
}

function calNav(dir) {
  state.calMonth += dir;
  if (state.calMonth < 0)  { state.calMonth = 11; state.calYear--; }
  if (state.calMonth > 11) { state.calMonth = 0;  state.calYear++; }
  renderCalendar();
}

function showDayDetail(date) {
  const count = Object.values(state.attendance[date] || {}).filter(v => v === 'P').length;
  toast(`${date} — ${count} employees present`, 'info');
}

//  EMPLOYEES

function renderEmployees() {
  const depts  = [...new Set(state.employees.map(e => e.dept))];
  const deptSel = document.getElementById('emp-dept-filter');
  deptSel.innerHTML = '<option value="">All Departments</option>' + depts.map(d => `<option>${d}</option>`).join('');
  filterEmployees();
}

function filterEmployees() {
  const search   = document.getElementById('emp-search').value.toLowerCase();
  const dept     = document.getElementById('emp-dept-filter').value;
  const filtered = state.employees.filter(e => {
    const matchSearch = e.name.toLowerCase().includes(search) || e.email.toLowerCase().includes(search) || e.role.toLowerCase().includes(search);
    const matchDept   = !dept || e.dept === dept;
    return matchSearch && matchDept;
  });
  document.getElementById('emp-count').textContent = `(${filtered.length})`;
  const today    = fmtDate(new Date());
  const allDates = Object.keys(state.attendance);
  document.getElementById('emp-table-body').innerHTML = filtered.map(emp => {
    const present = allDates.filter(d => state.attendance[d][emp.id] === 'P').length;
    const pct     = allDates.length > 0 ? Math.round(present / allDates.length * 100) : 0;
    return `<tr>
      <td><div class="td-user">${avatar(emp)}<div><div class="td-name">${emp.name}</div><div class="td-email">${emp.email}</div></div></div></td>
      <td class="td-muted">${emp.dept}</td>
      <td class="td-muted">${emp.role}</td>
      <td class="td-muted">${emp.joinDate || '—'}</td>
      <td><div style="display:flex;align-items:center;gap:8px">
        <div class="progress-bar" style="width:80px;height:6px"><div class="progress-fill" style="width:${pct}%;background:${pct>=75?'var(--green)':pct>=50?'var(--amber)':'var(--red)'}"></div></div>
        <span style="font-size:12px;font-weight:600">${pct}%</span>
      </div></td>
      <td><span class="status-pill status-present">${emp.status || 'Active'}</span></td>
      <td><div style="display:flex;gap:6px">
        <button class="action-btn" onclick="editEmployee('${emp.id}')" title="Edit">✏️</button>
        <button class="action-btn danger" onclick="deleteEmployee('${emp.id}')" title="Delete">🗑</button>
      </div></td>
    </tr>`;
  }).join('');
}

function openAddEmployee() {
  state.editingEmpId = null;
  document.getElementById('emp-modal-title').textContent = 'Add Employee';
  ['emp-name','emp-email','emp-role','emp-phone','emp-address','emp-salary'].forEach(id => document.getElementById(id).value = '');
  document.getElementById('emp-joindate').value = fmtDate(new Date());
  openModal('modal-add-emp');
}

function editEmployee(id) {
  const emp = state.employees.find(e => e.id === id);
  if (!emp) return;
  state.editingEmpId = id;
  document.getElementById('emp-modal-title').textContent = 'Edit Employee';
  document.getElementById('emp-name').value    = emp.name;
  document.getElementById('emp-email').value   = emp.email;
  document.getElementById('emp-dept').value    = emp.dept;
  document.getElementById('emp-role').value    = emp.role;
  document.getElementById('emp-phone').value   = emp.phone    || '';
  document.getElementById('emp-joindate').value= emp.joinDate || '';
  document.getElementById('emp-address').value = emp.address  || '';
  document.getElementById('emp-salary').value  = emp.salary   || '';
  openModal('modal-add-emp');
}

function saveEmployee() {
  const name  = document.getElementById('emp-name').value.trim();
  const email = document.getElementById('emp-email').value.trim();
  if (!name || !email) { toast('Name and email required', 'error'); return; }
  if (state.editingEmpId) {
    const emp = state.employees.find(e => e.id === state.editingEmpId);
    if (emp) Object.assign(emp, { name, email, dept: document.getElementById('emp-dept').value, role: document.getElementById('emp-role').value, phone: document.getElementById('emp-phone').value, joinDate: document.getElementById('emp-joindate').value, address: document.getElementById('emp-address').value, salary: document.getElementById('emp-salary').value });
    toast('Employee updated!', 'success');
  } else {
    state.employees.push({ id: 'e' + Date.now(), name, email, dept: document.getElementById('emp-dept').value, role: document.getElementById('emp-role').value, phone: document.getElementById('emp-phone').value, joinDate: document.getElementById('emp-joindate').value, address: document.getElementById('emp-address').value, salary: document.getElementById('emp-salary').value, color: AVATAR_COLORS[state.employees.length % AVATAR_COLORS.length], status: 'Active', type: document.getElementById('emp-type').value });
    toast('Employee added!', 'success');
  }
  saveData(); closeModal('modal-add-emp'); renderEmployees();
}

function deleteEmployee(id) {
  if (!confirm('Delete this employee? This cannot be undone.')) return;
  state.employees = state.employees.filter(e => e.id !== id);
  saveData(); renderEmployees(); toast('Employee removed', 'info');
}

//  LEAVES

function renderLeaves() {
  // Employee dropdown
  document.getElementById('leave-emp').innerHTML = state.employees.map(e => `<option value="${e.id}">${e.name}</option>`).join('');
  document.getElementById('leave-from').value = fmtDate(new Date());
  document.getElementById('leave-to').value   = fmtDate(new Date());

  // Balance cards
  const types  = ['Sick Leave', 'Casual Leave', 'Annual Leave', 'Other'];
  const totals = [10, 12, 15, 5];
  const colors = ['var(--red)', 'var(--amber)', 'var(--green)', 'var(--accent2)'];
  document.getElementById('leave-balance-cards').innerHTML = types.map((t, i) => {
    const used = state.leaves.filter(l => l.type === t && l.status === 'Approved').reduce((a, l) => a + daysBetween(l.from, l.to), 0);
    return `<div class="bal-card">
      <div class="bal-num" style="color:${colors[i]}">${Math.max(totals[i] - used, 0)}</div>
      <div class="bal-type">${t}</div>
      <div style="font-size:11px;color:var(--muted);margin-top:4px">${used} used / ${totals[i]} total</div>
    </div>`;
  }).join('');

  filterLeaves(state.leaveFilter);
}

function applyLeave() {
  const empId  = document.getElementById('leave-emp').value;
  const type   = document.getElementById('leave-type').value;
  const from   = document.getElementById('leave-from').value;
  const to     = document.getElementById('leave-to').value;
  const reason = document.getElementById('leave-reason').value.trim();
  if (!from || !to || !reason) { toast('Please fill all fields', 'error'); return; }
  if (from > to)               { toast('End date must be after start date', 'error'); return; }
  state.leaves.push({ id: 'l' + Date.now(), empId, type, from, to, reason, status: 'Pending', appliedOn: fmtDate(new Date()) });
  saveData(); renderLeaves();
  toast('Leave request submitted!', 'success');
  addNotification('New leave request submitted');
  document.getElementById('leave-reason').value = '';
}

function filterLeaves(filter, btn) {
  state.leaveFilter = filter;
  if (btn) {
    document.querySelectorAll('#page-leaves .chip').forEach(c => c.classList.remove('active'));
    btn.classList.add('active');
  }
  const filtered = filter === 'all' ? state.leaves : state.leaves.filter(l => l.status === filter);
  document.getElementById('leave-table-body').innerHTML = filtered.length
    ? filtered.map(l => {
        const emp  = state.employees.find(e => e.id === l.empId) || { name: 'Unknown', color: 'var(--muted)' };
        const days = daysBetween(l.from, l.to);
        return `<tr>
          <td><div class="td-user">${avatar(emp)}<div class="td-name">${emp.name}</div></div></td>
          <td class="td-muted">${l.type}</td>
          <td class="td-muted">${l.from}</td>
          <td class="td-muted">${l.to}</td>
          <td class="td-muted">${days}</td>
          <td class="td-muted" style="max-width:150px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${l.reason}</td>
          <td><span class="status-pill status-${l.status.toLowerCase()}">${l.status}</span></td>
          <td><div style="display:flex;gap:4px">
            ${l.status === 'Pending' ? `<button class="action-btn" onclick="updateLeave('${l.id}','Approved')" style="color:var(--green)">✓</button><button class="action-btn danger" onclick="updateLeave('${l.id}','Rejected')">✗</button>` : ''}
            <button class="action-btn danger" onclick="deleteLeave('${l.id}')">🗑</button>
          </div></td>
        </tr>`;
      }).join('')
    : `<tr><td colspan="8" class="empty"><div class="empty-icon">📄</div><div>No leave requests</div></td></tr>`;
}

function updateLeave(id, status) {
  const l = state.leaves.find(l => l.id === id);
  if (l) { l.status = status; saveData(); filterLeaves(state.leaveFilter); toast(`Leave ${status.toLowerCase()}!`, status === 'Approved' ? 'success' : 'error'); }
}

function deleteLeave(id) {
  state.leaves = state.leaves.filter(l => l.id !== id);
  saveData(); filterLeaves(state.leaveFilter); toast('Leave removed', 'info');
}

//  REPORTS

function renderReports() {
  document.getElementById('rep-month').selectedIndex = new Date().getMonth();
  const depts = [...new Set(state.employees.map(e => e.dept))];
  document.getElementById('rep-dept').innerHTML = '<option value="">All Departments</option>' + depts.map(d => `<option>${d}</option>`).join('');

  const dept     = document.getElementById('rep-dept').value;
  const emps     = dept ? state.employees.filter(e => e.dept === dept) : state.employees;
  const allDates = Object.keys(state.attendance);
  let grandP = 0, grandA = 0, grandL = 0;

  const rows = emps.map(emp => {
    const P      = allDates.filter(d => state.attendance[d][emp.id] === 'P').length;
    const A      = allDates.filter(d => state.attendance[d][emp.id] === 'A').length;
    const L      = allDates.filter(d => state.attendance[d][emp.id] === 'L').length;
    const leaves = state.leaves.filter(l => l.empId === emp.id && l.status === 'Approved').length;
    const total  = allDates.filter(d => state.attendance[d][emp.id]).length || 1;
    const pct    = Math.round(P / total * 100);
    grandP += P; grandA += A; grandL += L;
    return { emp, P, A, L, leaves, total, pct };
  });

  const grandTotal = rows.reduce((a, r) => a + r.total, 0) || 1;
  document.getElementById('report-cards').innerHTML = [
    { label: 'Avg Attendance', val: Math.round(grandP / grandTotal * 100) + '%', color: 'var(--green)', icon: '📈' },
    { label: 'Total Absences', val: grandA,                                       color: 'var(--red)',   icon: '❌' },
    { label: 'Late Arrivals',  val: grandL,                                       color: 'var(--amber)', icon: '⏰' }
  ].map(c => `<div class="rep-card">
    <div style="font-size:24px;margin-bottom:10px">${c.icon}</div>
    <div style="font-size:28px;font-weight:800;font-family:var(--font);color:${c.color};margin-bottom:4px">${c.val}</div>
    <div style="font-size:13px;color:var(--muted)">${c.label}</div>
    <div class="progress-bar"><div class="progress-fill" style="width:${typeof c.val==='string'?parseInt(c.val):Math.min(c.val/grandTotal*100,100)}%;background:${c.color}"></div></div>
  </div>`).join('');

  document.getElementById('report-table-body').innerHTML = rows.map(r => `<tr>
    <td><div class="td-user">${avatar(r.emp)}<div><div class="td-name">${r.emp.name}</div><div class="td-email">${r.emp.email}</div></div></div></td>
    <td class="td-muted">${r.emp.dept}</td>
    <td class="td-muted">${r.total}</td>
    <td style="color:var(--green);font-weight:600">${r.P}</td>
    <td style="color:var(--red);font-weight:600">${r.A}</td>
    <td style="color:var(--amber);font-weight:600">${r.L}</td>
    <td style="color:var(--accent2);font-weight:600">${r.leaves}</td>
    <td><div style="display:flex;align-items:center;gap:8px">
      <div class="progress-bar" style="width:80px"><div class="progress-fill" style="width:${r.pct}%;background:${r.pct>=75?'var(--green)':r.pct>=50?'var(--amber)':'var(--red)'}"></div></div>
      <span style="font-size:13px;font-weight:700;color:${r.pct>=75?'var(--green)':r.pct>=50?'var(--amber)':'var(--red)'}">${r.pct}%</span>
    </div></td>
  </tr>`).join('');
}

function exportReport() {
  const rows = [['Name','Email','Department','Role','Present','Absent','Late','Attendance%']];
  const allDates = Object.keys(state.attendance);
  state.employees.forEach(emp => {
    const P     = allDates.filter(d => state.attendance[d][emp.id] === 'P').length;
    const A     = allDates.filter(d => state.attendance[d][emp.id] === 'A').length;
    const L     = allDates.filter(d => state.attendance[d][emp.id] === 'L').length;
    const total = allDates.filter(d => state.attendance[d][emp.id]).length || 1;
    rows.push([emp.name, emp.email, emp.dept, emp.role, P, A, L, Math.round(P/total*100)+'%']);
  });
  const csv = rows.map(r => r.join(',')).join('\n');
  const a   = document.createElement('a');
  a.href     = 'data:text/csv;charset=utf-8,' + encodeURIComponent(csv);
  a.download = 'attendance-report.csv';
  a.click();
  toast('Report exported!', 'success');
}

//  PROFILE

function renderProfile() {
  const u = state.currentUser;
  if (!u) return;
  const emp  = state.employees.find(e => e.email === u.email) || {};
  const allDates = Object.keys(state.attendance);
  const P    = emp.id ? allDates.filter(d => state.attendance[d][emp.id] === 'P').length : 0;
  const total= emp.id ? allDates.filter(d => state.attendance[d][emp.id]).length || 1 : 1;
  const pct  = Math.round(P / total * 100);
  const leaves = state.leaves.filter(l => l.empId === emp.id && l.status === 'Approved').length;

  document.getElementById('profile-header').innerHTML = `
    <div class="profile-av-wrap">
      <div class="profile-av" style="background:linear-gradient(135deg,var(--accent),var(--pink))">${getInitials(u.name)}</div>
      <div class="profile-av-edit" onclick="toast('Photo upload coming soon!','info')">✏️</div>
    </div>
    <div>
      <div class="profile-name">${u.name}</div>
      <div class="profile-role">${u.role}</div>
      <div class="profile-tags">
        <span class="profile-tag">${emp.dept || u.dept || 'Management'}</span>
        <span class="profile-tag">${emp.type || 'Full-time'}</span>
        <span class="profile-tag" style="background:rgba(52,211,153,0.1);color:var(--green);border-color:rgba(52,211,153,0.2)">Active</span>
      </div>
    </div>
    <div class="profile-stats">
      <div class="profile-stat"><div class="profile-stat-num" style="color:var(--green)">${pct}%</div><div class="profile-stat-label">Attendance</div></div>
      <div class="profile-stat"><div class="profile-stat-num" style="color:var(--accent2)">${leaves}</div><div class="profile-stat-label">Leaves Used</div></div>
      <div class="profile-stat"><div class="profile-stat-num" style="color:var(--amber)">${total}</div><div class="profile-stat-label">Days Tracked</div></div>
    </div>`;

  document.getElementById('profile-info').innerHTML = [
    { label: 'Full Name',   val: u.name },
    { label: 'Email',       val: u.email },
    { label: 'Phone',       val: u.phone    || 'Not set' },
    { label: 'Department',  val: u.dept || emp.dept || 'Management' },
    { label: 'Join Date',   val: u.joinDate || emp.joinDate || '—' },
    { label: 'Address',     val: u.address  || 'Not set' },
  ].map(r => `<div class="info-row"><div class="info-label">${r.label}</div><div class="info-val">${r.val}</div></div>`).join('');

  document.getElementById('profile-attendance').innerHTML = [
    { label: 'Days Present',     val: P,     color: 'var(--green)'  },
    { label: 'Days Absent',      val: allDates.filter(d => emp.id && state.attendance[d][emp.id]==='A').length, color:'var(--red)' },
    { label: 'Late Arrivals',    val: allDates.filter(d => emp.id && state.attendance[d][emp.id]==='L').length, color:'var(--amber)' },
    { label: 'Leaves Taken',     val: leaves, color: 'var(--accent2)' },
    { label: 'Total Tracked',    val: total,  color: 'var(--text)'   },
    { label: 'Attendance Rate',  val: pct + '%', color: pct>=75?'var(--green)':pct>=50?'var(--amber)':'var(--red)' },
  ].map(r => `<div class="info-row"><div class="info-label">${r.label}</div><div class="info-val" style="color:${r.color}">${r.val}</div></div>`).join('');

  document.getElementById('edit-name').value  = u.name;
  document.getElementById('edit-email').value = u.email;
  document.getElementById('edit-phone').value = u.phone || '';
  document.getElementById('edit-dept').value  = u.dept  || emp.dept || '';
}

function saveProfile() {
  const u = state.users.find(u => u.id === state.currentUser.id);
  if (!u) return;
  u.name  = document.getElementById('edit-name').value.trim()  || u.name;
  u.email = document.getElementById('edit-email').value.trim() || u.email;
  u.phone = document.getElementById('edit-phone').value.trim();
  u.dept  = document.getElementById('edit-dept').value.trim();
  state.currentUser = u;
  sessionStorage.setItem('ax_current', JSON.stringify(u));
  saveData(); updateSidebarUser(); renderProfile();
  toast('Profile updated!', 'success');
}

function changePassword() {
  const cur = document.getElementById('cur-pass').value;
  const n   = document.getElementById('new-pass').value;
  const c   = document.getElementById('confirm-pass').value;
  const u   = state.users.find(u => u.id === state.currentUser.id);
  if (u.password !== cur) { toast('Current password incorrect', 'error'); return; }
  if (n.length < 6)        { toast('Password must be 6+ characters', 'error'); return; }
  if (n !== c)             { toast('Passwords do not match', 'error'); return; }
  u.password = n; saveData();
  ['cur-pass','new-pass','confirm-pass'].forEach(id => document.getElementById(id).value = '');
  toast('Password changed!', 'success');
}


//  SETTINGS

function renderSettings() {
  document.getElementById('work-start').value     = state.settings.workStart    || '09:00';
  document.getElementById('work-end').value       = state.settings.workEnd      || '18:00';
  document.getElementById('late-threshold').value = state.settings.lateThreshold|| 15;
  renderHolidays();
}

function saveSettings() {
  state.settings.workStart     = document.getElementById('work-start').value;
  state.settings.workEnd       = document.getElementById('work-end').value;
  state.settings.lateThreshold = parseInt(document.getElementById('late-threshold').value);
  saveData(); toast('Settings saved!', 'success');
}

function renderHolidays() {
  const typeColors = { National: 'var(--green)', State: 'var(--amber)', Optional: 'var(--accent2)' };
  document.getElementById('holiday-list').innerHTML = state.holidays
    .sort((a, b) => a.date.localeCompare(b.date))
    .map(h => `<div class="holiday-item">
      <div>
        <div class="holiday-name">${h.name}</div>
        <div class="holiday-date">${h.date} • <span style="color:${typeColors[h.type]||'var(--muted)'}">${h.type}</span></div>
      </div>
      <button class="action-btn danger" onclick="deleteHoliday('${h.id}')">🗑</button>
    </div>`).join('');
}

function openAddHoliday() {
  document.getElementById('holiday-date').value = fmtDate(new Date());
  openModal('modal-add-holiday');
}

function addHoliday() {
  const name = document.getElementById('holiday-name').value.trim();
  const date = document.getElementById('holiday-date').value;
  const type = document.getElementById('holiday-type').value;
  if (!name || !date) { toast('Please fill all fields', 'error'); return; }
  state.holidays.push({ id: 'h' + Date.now(), name, date, type });
  saveData(); closeModal('modal-add-holiday'); renderHolidays();
  toast('Holiday added!', 'success');
}

function deleteHoliday(id) {
  state.holidays = state.holidays.filter(h => h.id !== id);
  saveData(); renderHolidays(); toast('Holiday removed', 'info');
}

//  NOTIFICATIONS

function generateNotifications() {
  const pending = state.leaves.filter(l => l.status === 'Pending');
  state.notifications = [];
  if (pending.length) state.notifications.push({ text: `${pending.length} pending leave request(s)`, time: 'Just now' });
  state.notifications.push({ text: 'Attendance not marked for today yet', time: '5m ago' });
  state.notifications.push({ text: 'Monthly report ready to export', time: '1h ago' });
}

function addNotification(text) {
  state.notifications.unshift({ text, time: 'Just now' });
}

function toggleNotif() {
  const p = document.getElementById('notif-panel');
  p.classList.toggle('open');
  document.getElementById('notif-list').innerHTML = state.notifications.slice(0, 6).map(n => `
    <div class="notif-item" style="display:flex;gap:10px">
      <div class="notif-dot2" style="flex-shrink:0;margin-top:5px"></div>
      <div><div class="notif-text">${n.text}</div><div class="notif-time">${n.time}</div></div>
    </div>`).join('');
}

function closeNotif() {
  document.getElementById('notif-panel').classList.remove('open');
}

//  MODAL

function openModal(id)  { document.getElementById(id).classList.remove('hidden'); }
function closeModal(id) { document.getElementById(id).classList.add('hidden'); }

// Close modal on backdrop click; close notif panel on outside click
document.addEventListener('click', e => {
  if (e.target.classList.contains('modal-overlay')) e.target.classList.add('hidden');
  if (!e.target.closest('#notif-panel') && !e.target.closest('.icon-btn')) closeNotif();
});


//  GLOBAL SEARCH

function globalSearch(q) {
  if (!q) return;
  const found = state.employees.filter(e => e.name.toLowerCase().includes(q.toLowerCase()));
  if (found.length) {
    navigate('employees');
    setTimeout(() => { document.getElementById('emp-search').value = q; filterEmployees(); }, 200);
  }
}


//  TOAST NOTIFICATIONS

function toast(msg, type = 'info') {
  const el = document.createElement('div');
  el.className = `toast ${type}`;
  el.innerHTML = `<span>${type==='success'?'✅':type==='error'?'❌':'ℹ️'}</span><span>${msg}</span>`;
  document.getElementById('toast-container').appendChild(el);
  setTimeout(() => el.remove(), 3500);
}

//  KEYBOARD SHORTCUTS

document.addEventListener('keydown', e => {
  if (e.key === 'Escape') document.querySelectorAll('.modal-overlay').forEach(m => m.classList.add('hidden'));
});


//  START APPLICATION
init();
