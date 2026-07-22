// ===================== SEED DATA =====================
const SEED_CLIENTS = [
  { id: 'c1', name: 'Northgate Retail Park', site: '14 Northgate Ave, Midrand', contact: 'S. Naidoo', phone: '011 555 0142', contract: 'Static Guarding', status: 'Active' },
  { id: 'c2', name: 'Riverside Business Estate', site: '7 Riverside Rd, Sandton', contact: 'T. Mokoena', phone: '011 555 0198', contract: 'Patrol', status: 'Active' },
  { id: 'c3', name: 'Alwyn Logistics Depot', site: '22 Alwyn St, Kempton Park', contact: 'R. van Wyk', phone: '011 555 0231', contract: 'Static Guarding', status: 'Pending' },
  { id: 'c4', name: 'Cedar Corporate Park', site: '5 Cedar Close, Centurion', contact: 'L. Dlamini', phone: '012 555 0176', contract: 'Special Operations', status: 'On Hold' },
];

const SEED_INCIDENTS = [
  { id: 'i1', site: 'c1', type: 'Suspicious Activity', severity: 'Medium', guard: 'M. Khumalo', description: 'Individual observed loitering near loading bay after hours. Approached and identified; no further action required. Site manager notified.', time: '2026-07-18 22:14' },
  { id: 'i2', site: 'c2', type: 'Unauthorised Access', severity: 'High', guard: 'P. Botha', description: 'Side gate found unlocked at start of shift. Perimeter checked, no signs of entry. Gate secured and maintenance flagged for faulty lock.', time: '2026-07-19 06:02' },
  { id: 'i3', site: 'c3', type: 'Equipment Fault', severity: 'Low', guard: 'S. Mahlangu', description: 'CCTV camera 4 (east wall) offline since approx. 03:00. Logged with control room, technician requested for next business day.', time: '2026-07-19 03:20' },
  { id: 'i4', site: 'c1', type: 'Medical', severity: 'Critical', guard: 'M. Khumalo', description: 'Contractor on site reported chest pains. First aid administered, ambulance called and attended. Incident reported to site manager and client contact immediately.', time: '2026-07-20 11:47' },
];

// ===================== STORAGE =====================
function loadData(key, seed){
  try{
    const raw = localStorage.getItem(key);
    if(raw) return JSON.parse(raw);
  }catch(e){}
  localStorage.setItem(key, JSON.stringify(seed));
  return seed;
}
function saveData(key, data){
  try{ localStorage.setItem(key, JSON.stringify(data)); }catch(e){}
}

let clients = loadData('sentinel_clients', SEED_CLIENTS);
let incidents = loadData('sentinel_incidents', SEED_INCIDENTS);

// ===================== HELPERS =====================
function clientById(id){ return clients.find(c => c.id === id); }
function statusPillClass(status){
  if(status === 'Active') return 'pill-active';
  if(status === 'Pending') return 'pill-pending';
  return 'pill-hold';
}
function severityPillClass(sev){
  return 'pill-' + sev.toLowerCase();
}
function uid(prefix){ return prefix + Date.now().toString(36) + Math.floor(Math.random()*1000); }
function escapeHtml(str){
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

// ===================== TABS =====================
document.getElementById('tabs').addEventListener('click', (e) => {
  const btn = e.target.closest('.tab');
  if(!btn) return;
  document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
  btn.classList.add('active');
  const view = btn.dataset.view;
  document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
  document.getElementById('view-' + view).classList.add('active');
  document.getElementById('roleLabel').textContent = view === 'crm' ? 'Office View' : 'Guard View';
});

// ===================== MODALS =====================
document.querySelectorAll('[data-close]').forEach(btn => {
  btn.addEventListener('click', () => {
    document.getElementById(btn.dataset.close).classList.remove('open');
  });
});
document.querySelectorAll('.modal-backdrop').forEach(bd => {
  bd.addEventListener('click', (e) => { if(e.target === bd) bd.classList.remove('open'); });
});

document.getElementById('btnNewClient').addEventListener('click', () => {
  document.getElementById('clientForm').reset();
  document.getElementById('clientModalBackdrop').classList.add('open');
});
document.getElementById('btnNewIncident').addEventListener('click', () => {
  document.getElementById('incidentForm').reset();
  populateSiteSelect();
  document.getElementById('incidentModalBackdrop').classList.add('open');
});

function populateSiteSelect(){
  const sel = document.getElementById('incidentSiteSelect');
  sel.innerHTML = clients.map(c => `<option value="${c.id}">${escapeHtml(c.name)}</option>`).join('');
}

// ===================== CRM RENDER =====================
function renderCrmStats(){
  const active = clients.filter(c => c.status === 'Active').length;
  const pending = clients.filter(c => c.status === 'Pending').length;
  const hold = clients.filter(c => c.status === 'On Hold').length;
  document.getElementById('crmStats').innerHTML = `
    <div class="stat"><div class="num">${clients.length}</div><div class="label">Total Clients</div></div>
    <div class="stat"><div class="num">${active}</div><div class="label">Active</div></div>
    <div class="stat"><div class="num">${pending}</div><div class="label">Pending</div></div>
    <div class="stat"><div class="num">${hold}</div><div class="label">On Hold</div></div>
  `;
}

function renderClientTable(){
  const search = document.getElementById('clientSearch').value.toLowerCase();
  const statusFilter = document.getElementById('clientStatusFilter').value;
  const rows = clients.filter(c => {
    const matchesSearch = !search || c.name.toLowerCase().includes(search) || c.site.toLowerCase().includes(search);
    const matchesStatus = !statusFilter || c.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  document.getElementById('clientTableBody').innerHTML = rows.map(c => `
    <tr>
      <td class="client-name">${escapeHtml(c.name)}</td>
      <td>${escapeHtml(c.site)}</td>
      <td>${escapeHtml(c.contact)}<br><span class="muted">${escapeHtml(c.phone || '')}</span></td>
      <td>${escapeHtml(c.contract)}</td>
      <td><span class="pill ${statusPillClass(c.status)}">${c.status}</span></td>
      <td><button class="icon-btn" data-remove-client="${c.id}">Remove</button></td>
    </tr>
  `).join('') || `<tr><td colspan="6" class="muted" style="padding:24px;">No clients match your search.</td></tr>`;
}

document.getElementById('clientSearch').addEventListener('input', renderClientTable);
document.getElementById('clientStatusFilter').addEventListener('change', renderClientTable);

document.getElementById('clientTableBody').addEventListener('click', (e) => {
  const btn = e.target.closest('[data-remove-client]');
  if(!btn) return;
  const id = btn.dataset.removeClient;
  clients = clients.filter(c => c.id !== id);
  saveData('sentinel_clients', clients);
  renderCrmStats();
  renderClientTable();
});

document.getElementById('clientForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const fd = new FormData(e.target);
  const newClient = {
    id: uid('c'),
    name: fd.get('name'),
    site: fd.get('site'),
    contact: fd.get('contact'),
    phone: fd.get('phone'),
    contract: fd.get('contract'),
    status: fd.get('status'),
  };
  clients.unshift(newClient);
  saveData('sentinel_clients', clients);
  document.getElementById('clientModalBackdrop').classList.remove('open');
  renderCrmStats();
  renderClientTable();
});

// ===================== IRP RENDER =====================
function renderIrpStats(){
  const critical = incidents.filter(i => i.severity === 'Critical').length;
  const high = incidents.filter(i => i.severity === 'High').length;
  const last7 = incidents.length; // demo dataset is small; showing total as "recent"
  document.getElementById('irpStats').innerHTML = `
    <div class="stat"><div class="num">${incidents.length}</div><div class="label">Total Reports</div></div>
    <div class="stat"><div class="num">${critical}</div><div class="label">Critical</div></div>
    <div class="stat"><div class="num">${high}</div><div class="label">High Severity</div></div>
    <div class="stat"><div class="num">${clients.length}</div><div class="label">Sites Covered</div></div>
  `;
}

function renderIncidentList(){
  const search = document.getElementById('incidentSearch').value.toLowerCase();
  const sevFilter = document.getElementById('incidentSeverityFilter').value;
  const sorted = [...incidents].sort((a,b) => b.time.localeCompare(a.time));
  const rows = sorted.filter(i => {
    const c = clientById(i.site);
    const haystack = (i.type + ' ' + i.description + ' ' + (c ? c.name : '')).toLowerCase();
    const matchesSearch = !search || haystack.includes(search);
    const matchesSev = !sevFilter || i.severity === sevFilter;
    return matchesSearch && matchesSev;
  });

  document.getElementById('incidentList').innerHTML = rows.map(i => {
    const c = clientById(i.site);
    return `
      <div class="incident-row" data-incident-id="${i.id}">
        <div class="incident-main">
          <span class="incident-title">${escapeHtml(i.type)} — ${escapeHtml(c ? c.name : 'Unknown site')}</span>
          <span class="incident-meta">${escapeHtml(i.time)} · Reported by ${escapeHtml(i.guard)}</span>
        </div>
        <div class="incident-right">
          <span class="pill ${severityPillClass(i.severity)}">${i.severity}</span>
        </div>
      </div>
    `;
  }).join('') || `<div class="muted" style="padding:24px;">No incident reports match your search.</div>`;
}

document.getElementById('incidentSearch').addEventListener('input', renderIncidentList);
document.getElementById('incidentSeverityFilter').addEventListener('change', renderIncidentList);

document.getElementById('incidentList').addEventListener('click', (e) => {
  const row = e.target.closest('[data-incident-id]');
  if(!row) return;
  const incident = incidents.find(i => i.id === row.dataset.incidentId);
  if(!incident) return;
  const c = clientById(incident.site);
  document.getElementById('incidentDetailBody').innerHTML = `
    <div class="detail-row"><span class="detail-label">SITE</span><span>${escapeHtml(c ? c.name : 'Unknown')}</span></div>
    <div class="detail-row"><span class="detail-label">TYPE</span><span>${escapeHtml(incident.type)}</span></div>
    <div class="detail-row"><span class="detail-label">SEVERITY</span><span class="pill ${severityPillClass(incident.severity)}">${incident.severity}</span></div>
    <div class="detail-row"><span class="detail-label">REPORTED BY</span><span>${escapeHtml(incident.guard)}</span></div>
    <div class="detail-row"><span class="detail-label">TIME</span><span>${escapeHtml(incident.time)}</span></div>
    <div class="detail-desc">${escapeHtml(incident.description)}</div>
  `;
  document.getElementById('detailModalBackdrop').classList.add('open');
});

document.getElementById('incidentForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const fd = new FormData(e.target);
  const now = new Date();
  const pad = n => String(n).padStart(2,'0');
  const timeStr = `${now.getFullYear()}-${pad(now.getMonth()+1)}-${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}`;
  const newIncident = {
    id: uid('i'),
    site: fd.get('site'),
    type: fd.get('type'),
    severity: fd.get('severity'),
    guard: fd.get('guard'),
    description: fd.get('description'),
    time: timeStr,
  };
  incidents.unshift(newIncident);
  saveData('sentinel_incidents', incidents);
  document.getElementById('incidentModalBackdrop').classList.remove('open');
  renderIrpStats();
  renderIncidentList();
});

// ===================== INIT =====================
renderCrmStats();
renderClientTable();
renderIrpStats();
renderIncidentList();
