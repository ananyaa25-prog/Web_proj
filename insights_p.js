const MEALS = [
  { id:'breakfast', label:'Breakfast', icon:'🌅', time:'7:00 AM – 9:00 AM', cls:'breakfast', items:[
    {id:'b1', name:'Idli',            tag:'veg',    score:12},
    {id:'b2', name:'Pongal',          tag:'veg',    score:9 },
    {id:'b3', name:'Aloo parantha',   tag:'veg',    score:49},
  ]},
  { id:'lunch', label:'Lunch', icon:'☀️', time:'12:00 PM – 2:00 PM', cls:'lunch', items:[
    {id:'l3', name:'Chicken Curry',   tag:'nonveg', score:32},
    {id:'l4', name:'Mixed Veg Sabzi', tag:'veg',    score:4 },
    {id:'l7', name:'Kesari / Sweet',  tag:'sweet',  score:14},
  ]},
  { id:'snacks', label:'Snacks', icon:'🌤️', time:'4:30 PM – 5:30 PM', cls:'snacks', items:[
    {id:'s1', name:'Bonda',      tag:'veg', score:18},
    {id:'s3', name:'Murukku',    tag:'veg', score:10},
  ]},
  { id:'dinner', label:'Dinner', icon:'🌙', time:'7:30 PM – 9:00 PM', cls:'dinner', items:[
    {id:'d2', name:'Paneer Butter Masala',tag:'veg',    score:28},
    {id:'d3', name:'Egg Curry',           tag:'nonveg', score:22},
  ]},
];

// Flat item state map
const state = {};
MEALS.forEach(m => m.items.forEach(it => {
  state[it.id] = {
    name: it.name, tag: it.tag,
    meal: m.id, mealLabel: m.label,
    ups:   it.score + 3,
    downs: 3,
    userVote: null   // null | 'up' | 'down'
  };
}));

// ── HOME RENDER ───────────────────────────────
function renderHome() {
  document.getElementById('mealGrid').innerHTML = MEALS.map(m => {
    const preview = m.items.map(i => i.name).join(', ');
    const rows = m.items.map(it => {
      const d = state[it.id];
      const score = d.ups - d.downs;
      const sCls  = score > 0 ? ' positive' : score < 0 ? ' negative' : '';
      return `
        <div class="item-row">
          <span class="item-name">${it.name}
            <span class="item-tag tag-${it.tag}">${it.tag==='nonveg'?'non-veg':it.tag}</span>
          </span>
          <div class="vote-group">
            <button class="vote-btn${d.userVote==='up'?' up-active':''}" onclick="vote('${it.id}','up',this)">▲</button>
            <span class="vote-score${sCls}" id="score-${it.id}">${score}</span>
            <button class="vote-btn${d.userVote==='down'?' down-active':''}" onclick="vote('${it.id}','down',this)">▼</button>
          </div>
        </div>`;
    }).join('');
    return `
      <div class="meal-card ${m.cls}" id="card-${m.id}">
        <div class="meal-header" onclick="toggleCard('${m.id}')">
          <div class="meal-left">
            <div class="meal-icon">${m.icon}</div>
            <div><div class="meal-title">${m.label}</div><div class="meal-time">${m.time}</div></div>
          </div>
          <span class="item-count">${m.items.length} items</span>
          <div class="chevron"><svg viewBox="0 0 24 24"><polyline points="6 9 12 15 18 9"/></svg></div>
        </div>
        <div class="meal-preview"><div class="preview-text">${preview}</div></div>
        <div class="dropdown"><div class="item-list">${rows}</div></div>
      </div>`;
  }).join('');
}

// ── INSIGHTS RENDER ───────────────────────────
let activeFilter = 'breakfast';

function renderInsights() {
  renderStats();
  renderFilters();
  renderBars();
  renderTable();
}

function renderStats() {
  const all    = Object.values(state);
  const totUp  = all.reduce((s,i) => s+i.ups,   0);
  const totDn  = all.reduce((s,i) => s+i.downs,  0);
  const sorted = [...all].sort((a,b) => (b.ups-b.downs)-(a.ups-a.downs));
  const best   = sorted[0];
  const worst  = sorted[sorted.length-1];
  document.getElementById('statsGrid').innerHTML = `
    <div class="stat-card">
      <div class="stat-label">Total Upvotes</div>
      <div class="stat-value green">▲ ${totUp}</div>
      <div class="stat-sub">across all items today</div>
    </div>
    <div class="stat-card">
      <div class="stat-label">Total Downvotes</div>
      <div class="stat-value red">▼ ${totDn}</div>
      <div class="stat-sub">across all items today</div>
    </div>
    <div class="stat-card">
      <div class="stat-label">🏆 Most Loved</div>
      <div class="stat-value" style="font-size:16px;color:var(--accent-b);line-height:1.3">${best.name}</div>
      <div class="stat-sub">Score: ${best.ups-best.downs} · ${best.mealLabel}</div>
    </div>
    <div class="stat-card">
      <div class="stat-label">💔 Least Loved</div>
      <div class="stat-value" style="font-size:16px;color:var(--down);line-height:1.3">${worst.name}</div>
      <div class="stat-sub">Score: ${worst.ups-worst.downs} · ${worst.mealLabel}</div>
    </div>`;
}

function renderFilters() {
  const filters = [, ...MEALS.map(m=>({id:m.id,label:m.label}))];
  document.getElementById('filterRow').innerHTML = filters.map(f =>
    `<div class="filter-pill${f.id===activeFilter?' active':''}" onclick="setFilter('${f.id}')">${f.label}</div>`
  ).join('');
}

function setFilter(id) { activeFilter = id; renderFilters(); renderBars(); }

function renderBars() {
  let items = Object.values(state);
  if (activeFilter !== 'all') items = items.filter(i => i.meal === activeFilter);
  const sorted = [...items].sort((a,b) => (b.ups-b.downs)-(a.ups-a.downs));
  const max = Math.max(...sorted.map(i => Math.abs(i.ups-i.downs)), 1);
  document.getElementById('barList').innerHTML = sorted.map(item => {
    const score = item.ups - item.downs;
    const pct   = Math.round(Math.abs(score)/max*100);
    const color = score >= 0 ? 'var(--up)' : 'var(--down)';
    const sCls  = score > 0 ? 'pos' : score < 0 ? 'neg' : 'zero';
    return `
      <div class="bar-row">
        <div class="bar-label" title="${item.name}">${item.name}</div>
        <div class="bar-track"><div class="bar-fill" style="width:${pct}%;background:${color}"></div></div>
        <div class="bar-score ${sCls}">${score>0?'+':''}${score}</div>
      </div>`;
  }).join('');
}

function renderTable() {
  const sorted = Object.values(state).sort((a,b) => (b.ups-b.downs)-(a.ups-a.downs));
  document.getElementById('insightsTable').innerHTML = sorted.map((item, idx) => {
    const score  = item.ups - item.downs;
    const sCls   = score > 0 ? 'pos' : score < 0 ? 'neg' : 'zero';
    const rankEl = idx < 3
      ? `<span class="rank-badge rank-${idx+1}">${idx+1}</span>`
      : `<span class="rank-n">${idx+1}</span>`;
    return `
      <div class="table-row">
        <div class="table-item-name">${rankEl}${item.name}</div>
        <div class="table-meal">${item.mealLabel}</div>
        <div class="table-up">▲ ${item.ups}</div>
        <div class="table-down">▼ ${item.downs}</div>
        <div class="table-score ${sCls}">${score>0?'+':''}${score}</div>
      </div>`;
  }).join('');
}

// ── VOTING ─────────────────────────────────────
function vote(itemId, dir, btn) {
  const d    = state[itemId];
  const prev = d.userVote;

  if (prev === dir) {
    if (dir === 'up') d.ups--; else d.downs--;
    d.userVote = null;
  } else {
    if (prev === 'up')   d.ups--;
    if (prev === 'down') d.downs--;
    if (dir === 'up')   d.ups++;   else d.downs++;
    d.userVote = dir;
  }

  // update score badge in home
  const score   = d.ups - d.downs;
  const scoreEl = document.getElementById('score-' + itemId);
  if (scoreEl) {
    scoreEl.textContent = score;
    scoreEl.className   = 'vote-score' + (score>0?' positive':score<0?' negative':'');
  }

  // update button states
  const group = btn.closest('.vote-group');
  group.querySelector('.vote-btn:first-child').className = 'vote-btn' + (d.userVote==='up'  ?' up-active'  :'');
  group.querySelector('.vote-btn:last-child').className  = 'vote-btn' + (d.userVote==='down'?' down-active':'');

  // live-refresh insights if visible
  if (document.getElementById('pageInsights').classList.contains('active')) renderInsights();
}

// ── NAVIGATION ─────────────────────────────────
function showPage(page, el) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
  document.getElementById('page' + page.charAt(0).toUpperCase() + page.slice(1)).classList.add('active');
  el.classList.add('active');
  if (page === 'insights') renderInsights();
  const root = document.getElementById("root");

if (root) {
  if (page === "insights") {
    root.style.display = "block";
  } else {
    root.style.display = "none";
  }
}
}

function toggleCard(id) { document.getElementById('card-' + id).classList.toggle('open'); }

// ── AUTH ───────────────────────────────────────
let currentUser = null;
const getInitials = n => n.trim().split(/\s+/).map(w=>w[0].toUpperCase()).slice(0,2).join('');
const formatName  = n => n.trim().split(/\s+/).map(w=>w[0].toUpperCase()+w.slice(1).toLowerCase()).join(' ');

function openModal() { document.getElementById('modalOverlay').classList.add('open'); setTimeout(()=>document.getElementById('nameInput').focus(), 220); }
function closeModal() {
  document.getElementById('modalOverlay').classList.remove('open');
  document.getElementById('modalError').textContent = '';
  ['emailInput','nameInput'].forEach(id => document.getElementById(id).classList.remove('error'));
}
function handleOverlayClick(e) { if (e.target===document.getElementById('modalOverlay')) closeModal(); }

function handleLogin() {
  const nr = document.getElementById('nameInput').value.trim();
  const er = document.getElementById('emailInput').value.trim().toLowerCase();
  const errEl = document.getElementById('modalError');

  errEl.textContent='';
  document.getElementById('emailInput').classList.remove('error');
  document.getElementById('nameInput').classList.remove('error');

  if (!nr) {
    document.getElementById('nameInput').classList.add('error');
    errEl.textContent='⚠ Please enter your full name.';
    return;
  }
  if (!er) {
    document.getElementById('emailInput').classList.add('error');
    errEl.textContent='⚠ Please enter your email address.';
    return;
  }
  if (!er.endsWith('@vitstudent.ac.in')) {
    document.getElementById('emailInput').classList.add('error');
    errEl.textContent='⚠ Only @vitstudent.ac.in emails are allowed.';
    return;
  }

  const name = formatName(nr);
  currentUser = { name, email: er, initials: getInitials(name) };


  localStorage.setItem('user', JSON.stringify(currentUser));

  updateUIAfterLogin();
  closeModal();
}

function signOut() {
  currentUser = null;


  localStorage.removeItem('user');

  document.getElementById('navLoginBtn').style.display = '';
  document.getElementById('navAvatar').style.display = 'none';
  document.getElementById('avatarMenu').classList.remove('open');
  document.getElementById('nameInput').value = '';
  document.getElementById('emailInput').value = '';
}

function toggleAvatarMenu(e) { e.stopPropagation(); document.getElementById('avatarMenu').classList.toggle('open'); }
document.addEventListener('click', () => document.getElementById('avatarMenu').classList.remove('open'));
document.addEventListener('keydown', e => {
  if (!document.getElementById('modalOverlay').classList.contains('open')) return;
  if (e.key==='Enter')  handleLogin();
  if (e.key==='Escape') closeModal();
});

function updateUIAfterLogin() {
  document.getElementById('navLoginBtn').style.display = 'none';
  document.getElementById('navAvatar').style.display = 'block';
  document.getElementById('avatarBtn').textContent = currentUser.initials;
  document.getElementById('menuName').textContent = currentUser.name;
  document.getElementById('menuEmail').textContent = currentUser.email;
}

// ── INIT ───────────────────────────────────────
const days = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
document.getElementById('dayBadge').textContent = days[new Date().getDay()];
renderHome();
// Load user from localStorage
const savedUser = localStorage.getItem('user');
if (savedUser) {
  currentUser = JSON.parse(savedUser);
  updateUIAfterLogin();
}