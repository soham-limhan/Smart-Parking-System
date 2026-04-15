/* ═══════════════════════════════════════════════════════════════════
   SmartPark — app.js
   All interactivity: navigation, parking grid, charts, bookings, live sim
   ═══════════════════════════════════════════════════════════════════ */

'use strict';

/* ─── STATE ─────────────────────────────────────────────────────────── */
const state = {
  currentPage: 'dashboard',
  currentLot: 'A',
  filter: 'all',
  selectedSlot: null,

  lots: {
    A: generateLot('A', 52, { available: 32, occupied: 18, reserved: 2 }),
    B: generateLot('B', 48, { available: 20, occupied: 21, reserved: 4 }),
    C: generateLot('C', 40, { available: 14, occupied: 22, reserved: 2 }),
  },

  bookings: generateBookings(12),
  vehicles: generateVehicles(16),
  activities: generateActivities(),
};

/* ─── PARKING DATA GENERATORS ───────────────────────────────────────── */
function generateLot(zone, total, counts) {
  const slots = [];
  let avail = counts.available;
  let res   = counts.reserved;
  const disabledIdxs = new Set([3, 13, total - 1, total - 2]);

  for (let i = 1; i <= total; i++) {
    let status;
    if (disabledIdxs.has(i)) {
      status = 'disabled';
    } else if (avail > 0 && Math.random() > 0.55) {
      status = 'available'; avail--;
    } else if (res > 0 && Math.random() > 0.7) {
      status = 'reserved'; res--;
    } else {
      status = 'occupied';
    }
    slots.push({
      id: `${zone}-${String(i).padStart(2, '0')}`,
      status,
      vehicle: status === 'occupied' ? randomPlate() : (status === 'reserved' ? randomPlate() : null),
      since: status === 'occupied' ? randomTime(1, 5) : null,
      type: randomVehicleType(),
    });
  }
  return slots;
}

function generateBookings(n) {
  const statuses = ['active','active','completed','completed','reserved','overdue'];
  const zones  = ['A','B','C'];
  return Array.from({ length: n }, (_, i) => {
    const entry = randomTime(0.5, 8);
    const dur   = Math.floor(Math.random() * 180 + 30);
    return {
      id: `BK-${1000 + i}`,
      plate: randomPlate(),
      slot: `${zones[i % 3]}-${String(Math.floor(Math.random() * 20) + 1).padStart(2, '0')}`,
      entry,
      exit: randomTimeAfter(entry, dur),
      duration: `${Math.floor(dur / 60)}h ${dur % 60}m`,
      amount: `₹${(dur / 60 * 40).toFixed(0)}`,
      status: statuses[i % statuses.length],
    };
  });
}

function generateVehicles(n) {
  const types = ['Car', 'SUV', 'Motorcycle', 'EV'];
  const statuses = ['Parked', 'Exited', 'Reserved'];
  return Array.from({ length: n }, (_, i) => ({
    plate: randomPlate(),
    owner: randomName(),
    type: types[i % types.length],
    contact: `+91 ${Math.floor(7000000000 + Math.random() * 2999999999)}`,
    status: statuses[i % statuses.length],
    last: randomTime(0.5, 48),
  }));
}

function generateActivities() {
  return [
    { type: 'enter',  title: 'Vehicle Entered',    desc: `${randomPlate()} → Slot A-07`,  time: '2 min ago' },
    { type: 'pay',    title: 'Payment Received',   desc: `₹160 from ${randomPlate()}`,     time: '5 min ago' },
    { type: 'exit',   title: 'Vehicle Exited',     desc: `${randomPlate()} from B-14`,     time: '8 min ago' },
    { type: 'book',   title: 'Slot Reserved',      desc: `${randomPlate()} → Slot C-03`,  time: '12 min ago' },
    { type: 'enter',  title: 'Vehicle Entered',    desc: `${randomPlate()} → Slot A-11`,  time: '18 min ago' },
    { type: 'exit',   title: 'Vehicle Exited',     desc: `${randomPlate()} from A-02`,    time: '25 min ago' },
    { type: 'pay',    title: 'Payment Received',   desc: `₹280 from ${randomPlate()}`,     time: '31 min ago' },
  ];
}

/* ─── HELPERS ────────────────────────────────────────────────────────── */
function randomPlate() {
  const s = 'MHKADLUP';
  const n = Math.floor(10 + Math.random() * 89);
  const l1 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const l = l1[Math.floor(Math.random() * 26)] + l1[Math.floor(Math.random() * 26)];
  const d = Math.floor(1000 + Math.random() * 8999);
  return `${s[Math.floor(Math.random() * s.length)]}H${n}${l}${d}`;
}

function randomTime(minH, maxH) {
  const now  = new Date();
  const hAgo = Math.random() * (maxH - minH) + minH;
  const t    = new Date(now - hAgo * 3600000);
  return t.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function randomTimeAfter(base, minM) {
  return `${Math.floor(Math.random() * 3 + parseInt(base) + Math.floor(minM / 60))}:${String(Math.floor(Math.random() * 59)).padStart(2, '0')}`;
}

function randomName() {
  const first = ['Rahul', 'Priya', 'Arjun', 'Sneha', 'Vikram', 'Neha', 'Amit', 'Pooja', 'Ravi', 'Divya'];
  const last  = ['Sharma', 'Verma', 'Patel', 'Singh', 'Gupta', 'Mehta', 'Joshi', 'Kumar'];
  return `${first[Math.floor(Math.random() * first.length)]} ${last[Math.floor(Math.random() * last.length)]}`;
}

function randomVehicleType() {
  const t = ['Car', 'SUV', 'Motorcycle', 'EV'];
  return t[Math.floor(Math.random() * t.length)];
}

const hourlyData = {
  today: [12, 18, 22, 30, 45, 60, 72, 85, 78, 65, 70, 80, 76, 68, 74, 82, 90, 88, 72, 55, 40, 28, 18, 10],
  week:  [65, 72, 68, 80, 88, 92, 76],
};

const hourLabels = {
  today: ['12a','1a','2a','3a','4a','5a','6a','7a','8a','9a','10a','11a','12p','1p','2p','3p','4p','5p','6p','7p','8p','9p','10p','11p'],
  week:  ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'],
};

/* ─── NAVIGATION ─────────────────────────────────────────────────────── */
function initNavigation() {
  const navItems = document.querySelectorAll('.nav-item[data-page]');
  navItems.forEach(item => {
    item.addEventListener('click', e => {
      e.preventDefault();
      const page = item.dataset.page;
      switchPage(page);
    });
  });
}

function switchPage(page) {
  // Update nav
  document.querySelectorAll('.nav-item').forEach(i => i.classList.remove('active'));
  const target = document.querySelector(`[data-page="${page}"]`);
  if (target) target.classList.add('active');

  // Update pages
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  const pageEl = document.getElementById(`page-${page}`);
  if (pageEl) pageEl.classList.add('active');

  // Update topbar
  const titles = {
    dashboard: 'Dashboard Overview',
    parking:   'Parking Lots',
    bookings:  'Bookings',
    vehicles:  'Vehicles',
    reports:   'Reports',
    revenue:   'Revenue',
    settings:  'Settings',
  };
  document.getElementById('pageTitle').textContent = titles[page] || page;
  document.getElementById('breadcrumbCurrent').textContent = titles[page] || page;

  state.currentPage = page;

  // Page-specific init
  if (page === 'parking')  initParkingPage();
  if (page === 'bookings') renderBookings();
  if (page === 'vehicles') renderVehicles();
}

/* ─── DONUT CHART ───────────────────────────────────────────────────── */
function initDonut() {
  const circumference = 2 * Math.PI * 48; // ≈ 301.6
  const total    = 120;
  const occupied = 76;
  const reserved = 6;

  const occRatio = occupied / total;
  const resRatio = reserved / total;

  const occOffset = circumference * (1 - occRatio);
  const resOffset = circumference * (1 - resRatio);

  const occArc = document.getElementById('occupiedArc');
  const resArc = document.getElementById('reservedArc');

  // Stagger with slight delay for animation
  setTimeout(() => {
    occArc.style.strokeDashoffset = occOffset;
    occArc.style.strokeDasharray  = circumference;
  }, 200);

  // Reserved arc — offset it past the occupied arc
  resArc.style.strokeDasharray  = `${circumference * resRatio} ${circumference * (1 - resRatio)}`;
  resArc.style.strokeDashoffset = -(circumference * occRatio);
  setTimeout(() => {
    resArc.style.strokeDasharray  = `${circumference * resRatio} ${circumference * (1 - resRatio)}`;
    resArc.style.strokeDashoffset = -(circumference * occRatio - circumference);
  }, 300);

  const pct = Math.round((occupied / total) * 100);
  document.getElementById('occupancyPct').textContent = `${pct}%`;
}

/* ─── BAR CHART ─────────────────────────────────────────────────────── */
let currentRange = 'today';

function renderBarChart(range) {
  currentRange = range;
  const data   = hourlyData[range];
  const labels = hourLabels[range];
  const max    = Math.max(...data);

  const chart  = document.getElementById('barChart');
  const lblBar = document.getElementById('barLabels');
  chart.innerHTML  = '';
  lblBar.innerHTML = '';

  // Show every Nth label to avoid crowding
  const step = range === 'today' ? 3 : 1;

  data.forEach((val, i) => {
    const col = document.createElement('div');
    col.className = 'bar-col';

    const bar = document.createElement('div');
    bar.className = 'bar';
    bar.style.height = '0%';
    bar.title = `${labels[i]}: ${val} vehicles`;

    const valLbl = document.createElement('span');
    valLbl.className = 'bar-val';
    valLbl.textContent = val;
    bar.appendChild(valLbl);

    col.appendChild(bar);
    chart.appendChild(col);

    // Animate in
    setTimeout(() => {
      bar.style.height = `${(val / max) * 100}%`;
    }, 50 + i * 20);

    // Label
    const lbl = document.createElement('div');
    lbl.className = 'bar-lbl';
    lbl.textContent = i % step === 0 ? labels[i] : '';
    lblBar.appendChild(lbl);
  });

  // Chart tab states
  document.querySelectorAll('.chart-tab').forEach(t => {
    t.classList.toggle('active', t.dataset.range === range);
  });
}

function initChartTabs() {
  document.querySelectorAll('.chart-tab').forEach(tab => {
    tab.addEventListener('click', () => renderBarChart(tab.dataset.range));
  });
}

/* ─── ACTIVITY LIST ──────────────────────────────────────────────────── */
function renderActivityList() {
  const icons = {
    enter: {
      cls: 'act-enter',
      svg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M16 3H1v13h15V3z"/><path d="M16 8h4l3 3v5h-7V8z"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/></svg>`
    },
    exit: {
      cls: 'act-exit',
      svg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>`
    },
    book: {
      cls: 'act-book',
      svg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2"/><rect x="9" y="3" width="6" height="4" rx="1"/></svg>`
    },
    pay: {
      cls: 'act-pay',
      svg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6"/></svg>`
    },
  };

  const list = document.getElementById('activityList');
  list.innerHTML = '';
  state.activities.forEach(act => {
    const ic = icons[act.type];
    const li = document.createElement('li');
    li.className = 'activity-item';
    li.innerHTML = `
      <div class="activity-dot ${ic.cls}">${ic.svg}</div>
      <div class="activity-body">
        <div class="activity-title">${act.title}</div>
        <div class="activity-desc">${act.desc}</div>
      </div>
      <span class="activity-time">${act.time}</span>
    `;
    list.appendChild(li);
  });
}

/* ─── ALERT DISMISS ──────────────────────────────────────────────────── */
function initAlertDismiss() {
  document.querySelectorAll('.alert-dismiss').forEach(btn => {
    btn.addEventListener('click', () => {
      const item = btn.closest('.alert-item');
      item.style.transition = 'opacity 0.3s, transform 0.3s';
      item.style.opacity = '0';
      item.style.transform = 'translateX(20px)';
      setTimeout(() => item.remove(), 300);
    });
  });
}

/* ─── PARKING GRID ───────────────────────────────────────────────────── */
function initParkingPage() {
  // Lot tabs
  document.querySelectorAll('.lot-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.lot-tab').forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      state.currentLot = tab.dataset.lot;
      renderParkingGrid();
    });
  });

  // Filter buttons
  document.querySelectorAll('.filter-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      state.filter = btn.dataset.filter;
      renderParkingGrid();
    });
  });

  renderParkingGrid();
}

function renderParkingGrid() {
  const slots = state.lots[state.currentLot];
  const grid  = document.getElementById('parkingGrid');
  grid.innerHTML = '';

  const counts = { available: 0, occupied: 0, reserved: 0, disabled: 0 };

  const filtered = state.filter === 'all'
    ? slots
    : slots.filter(s => s.status === state.filter || s.status === 'disabled');

  slots.forEach(s => s.status !== 'disabled' && counts[s.status]++);
  counts.disabled = slots.filter(s => s.status === 'disabled').length;

  // Lot header stats
  document.getElementById('lotName').textContent  = `Zone ${state.currentLot} — Level 1`;
  document.getElementById('lotStats').textContent =
    `${counts.available} Available · ${counts.occupied} Occupied · ${counts.reserved} Reserved`;

  // Adjust columns for lot size
  const cols = state.currentLot === 'C' ? 8 : 10;
  grid.style.gridTemplateColumns = `repeat(${cols}, 1fr)`;

  (state.filter === 'all' ? slots : filtered).forEach((slot, i) => {
    const el = document.createElement('div');
    el.className = `slot slot-${slot.status}`;
    el.dataset.id = slot.id;
    if (state.selectedSlot === slot.id) el.classList.add('slot-selected');

    const carIcon = slot.status === 'occupied'
      ? `<span class="slot-car-icon">🚗</span>`
      : slot.status === 'reserved'
        ? `<span class="slot-car-icon">🔒</span>`
        : slot.status === 'disabled'
          ? `<span class="slot-car-icon">♿</span>`
          : `<span class="slot-car-icon">✓</span>`;

    el.innerHTML = `<span class="slot-num">${slot.id}</span>${carIcon}`;

    if (slot.status !== 'disabled') {
      el.addEventListener('click', () => openSlotDetail(slot));
    }

    // Stagger animation
    el.style.opacity = '0';
    el.style.transform = 'scale(0.85)';
    grid.appendChild(el);
    setTimeout(() => {
      el.style.transition = 'opacity 0.25s ease, transform 0.25s ease';
      el.style.opacity = '1';
      el.style.transform = 'scale(1)';
    }, i * 18);
  });
}

function openSlotDetail(slot) {
  state.selectedSlot = slot.id;
  renderParkingGrid(); // Re-render to show selection

  const overlay = document.getElementById('slotDetailOverlay');
  document.getElementById('detailSlotId').textContent = slot.id;

  const badge = document.getElementById('detailStatus');
  badge.textContent = slot.status.charAt(0).toUpperCase() + slot.status.slice(1);
  badge.className   = `slot-status-badge badge-${slot.status}`;

  const infoGrid = document.getElementById('slotInfoGrid');
  const infoData = [
    { key: 'Zone',        val: `Zone ${state.currentLot}` },
    { key: 'Type',        val: slot.type || 'Standard' },
    { key: 'Status',      val: slot.status.charAt(0).toUpperCase() + slot.status.slice(1) },
    { key: 'Since',       val: slot.since || '—' },
    { key: 'Vehicle',     val: slot.vehicle || '—' },
    { key: 'Floor',       val: 'Level 1' },
  ];
  infoGrid.innerHTML = infoData.map(d => `
    <div class="slot-info-item">
      <span class="slot-info-key">${d.key}</span>
      <span class="slot-info-val">${d.val}</span>
    </div>
  `).join('');

  const actions = document.getElementById('slotActions');
  if (slot.status === 'available') {
    actions.innerHTML = `
      <button class="btn-primary" id="bookSlotBtn">📅 Book This Slot</button>
      <button class="btn-ghost" id="detailClose2">Cancel</button>
    `;
    document.getElementById('bookSlotBtn').onclick = () => {
      closeSlotDetail();
      showToast(`Slot ${slot.id} selected for booking!`, 'success');
    };
    document.getElementById('detailClose2').onclick = closeSlotDetail;
  } else if (slot.status === 'occupied') {
    actions.innerHTML = `
      <button class="btn-danger" id="releaseBtn">🚫 Force Release</button>
      <button class="btn-ghost" id="detailClose2">Close</button>
    `;
    document.getElementById('releaseBtn').onclick = () => {
      slot.status   = 'available';
      slot.vehicle  = null;
      slot.since    = null;
      closeSlotDetail();
      renderParkingGrid();
      showToast(`Slot ${slot.id} released!`, 'info');
    };
    document.getElementById('detailClose2').onclick = closeSlotDetail;
  } else if (slot.status === 'reserved') {
    actions.innerHTML = `
      <button class="btn-success" id="checkInBtn">✅ Check In</button>
      <button class="btn-danger"  id="cancelResBtn">❌ Cancel Reservation</button>
    `;
    document.getElementById('checkInBtn').onclick = () => {
      slot.status  = 'occupied';
      slot.since   = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      closeSlotDetail();
      renderParkingGrid();
      showToast(`Vehicle checked in at ${slot.id}!`, 'success');
    };
    document.getElementById('cancelResBtn').onclick = () => {
      slot.status  = 'available';
      slot.vehicle = null;
      closeSlotDetail();
      renderParkingGrid();
      showToast(`Reservation for ${slot.id} cancelled.`, 'info');
    };
  }

  overlay.classList.add('open');
}

function closeSlotDetail() {
  document.getElementById('slotDetailOverlay').classList.remove('open');
  state.selectedSlot = null;
}

/* ─── BOOKINGS TABLE ─────────────────────────────────────────────────── */
function renderBookings(filter = '') {
  const tbody = document.getElementById('bookingsTbody');
  const data  = filter
    ? state.bookings.filter(b =>
        b.plate.toLowerCase().includes(filter) ||
        b.slot.toLowerCase().includes(filter) ||
        b.id.toLowerCase().includes(filter))
    : state.bookings;

  const pillClass = { active: 'pill-active', completed: 'pill-completed', overdue: 'pill-overdue', reserved: 'pill-reserved' };

  tbody.innerHTML = data.map(b => `
    <tr>
      <td style="color:var(--purple-l);font-weight:600">${b.id}</td>
      <td><strong style="color:var(--text-primary)">${b.plate}</strong></td>
      <td>${b.slot}</td>
      <td>${b.entry}</td>
      <td>${b.exit || '—'}</td>
      <td>${b.duration}</td>
      <td style="color:var(--green-l);font-weight:600">${b.amount}</td>
      <td><span class="status-pill ${pillClass[b.status]}">${b.status}</span></td>
      <td>
        <button class="action-btn" onclick="handleBookingAction('${b.id}','${b.status}')">
          ${b.status === 'active' ? 'Check out' : b.status === 'reserved' ? 'Check in' : 'Details'}
        </button>
      </td>
    </tr>
  `).join('');
}

window.handleBookingAction = function(id, status) {
  const booking = state.bookings.find(b => b.id === id);
  if (!booking) return;
  if (status === 'active') {
    booking.status = 'completed';
    booking.exit   = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    showToast(`${id} checked out successfully!`, 'success');
  } else if (status === 'reserved') {
    booking.status = 'active';
    showToast(`${id} checked in!`, 'success');
  } else {
    showToast(`Viewing details for ${id}`, 'info');
  }
  renderBookings(document.getElementById('bookingSearch')?.value || '');
};

/* ─── VEHICLES TABLE ─────────────────────────────────────────────────── */
function renderVehicles() {
  const tbody = document.getElementById('vehiclesTbody');
  const statusPill = { Parked: 'pill-active', Exited: 'pill-completed', Reserved: 'pill-reserved' };
  tbody.innerHTML = state.vehicles.map(v => `
    <tr>
      <td><strong style="color:var(--purple-l)">${v.plate}</strong></td>
      <td style="color:var(--text-primary)">${v.owner}</td>
      <td>${v.type}</td>
      <td style="color:var(--text-muted)">${v.contact}</td>
      <td><span class="status-pill ${statusPill[v.status]}">${v.status}</span></td>
      <td>${v.last}</td>
    </tr>
  `).join('');
}

/* ─── BOOKING MODAL ──────────────────────────────────────────────────── */
function initBookingModal() {
  const modal  = document.getElementById('bookingModal');
  const openBtn= document.getElementById('newBookingBtn');
  const close  = document.getElementById('modalClose');
  const cancel = document.getElementById('modalCancel');
  const confirm= document.getElementById('modalConfirm');

  const open = () => {
    // Pre-fill entry time
    const now = new Date();
    now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
    document.getElementById('entryTime').value = now.toISOString().slice(0,16);
    modal.classList.add('open');
  };
  const closeModal = () => modal.classList.remove('open');

  openBtn.addEventListener('click', open);
  close.addEventListener('click', closeModal);
  cancel.addEventListener('click', closeModal);
  modal.addEventListener('click', e => { if (e.target === modal) closeModal(); });

  confirm.addEventListener('click', () => {
    const plate = document.getElementById('vehiclePlate').value.trim();
    const zone  = document.getElementById('zoneSelect').value;
    const slot  = document.getElementById('slotSelect').value;
    if (!plate) { showToast('Please enter a vehicle plate number.', 'error'); return; }

    const newBooking = {
      id: `BK-${1000 + state.bookings.length}`,
      plate: plate.toUpperCase(),
      slot: slot === 'Auto-assign' ? `${zone}-${String(Math.floor(Math.random() * 20) + 1).padStart(2, '0')}` : slot,
      entry: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      exit: null,
      duration: 'In progress',
      amount: '₹0',
      status: 'active',
    };
    state.bookings.unshift(newBooking);
    closeModal();
    renderBookings();
    showToast(`Booking ${newBooking.id} confirmed for ${plate.toUpperCase()}!`, 'success');
  });
}

/* ─── SEARCH ─────────────────────────────────────────────────────────── */
function initSearch() {
  document.getElementById('bookingSearch')?.addEventListener('input', e => {
    renderBookings(e.target.value.toLowerCase());
  });
  document.getElementById('globalSearch')?.addEventListener('input', e => {
    const q = e.target.value.trim();
    if (q.length > 1 && state.currentPage !== 'bookings') {
      showToast(`Searching for "${q}"…`, 'info');
    }
  });
}

/* ─── TOAST SYSTEM ───────────────────────────────────────────────────── */
let toastContainer;
function initToasts() {
  toastContainer = document.createElement('div');
  toastContainer.className = 'toast-container';
  document.body.appendChild(toastContainer);
}

function showToast(msg, type = 'info') {
  const icons = { success: '✅', error: '❌', info: 'ℹ️' };
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = `<span class="toast-icon">${icons[type]}</span><span>${msg}</span>`;
  toastContainer.appendChild(toast);
  setTimeout(() => {
    toast.style.animation = 'toastOut 0.3s forwards';
    setTimeout(() => toast.remove(), 300);
  }, 3000);
}

/* ─── LIVE SIMULATION ────────────────────────────────────────────────── */
function startLiveSimulation() {
  setInterval(() => {
    // Randomly flip a slot status in the current lot
    const slots = state.lots[state.currentLot];
    const candidates = slots.filter(s => s.status !== 'disabled');
    if (!candidates.length) return;

    const slot   = candidates[Math.floor(Math.random() * candidates.length)];
    const prev   = slot.status;

    if (slot.status === 'available') {
      slot.status  = Math.random() > 0.5 ? 'occupied' : 'reserved';
      slot.vehicle = randomPlate();
      slot.since   = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } else if (slot.status === 'occupied') {
      if (Math.random() > 0.6) {
        slot.status  = 'available';
        slot.vehicle = null;
        slot.since   = null;
      }
    } else if (slot.status === 'reserved') {
      if (Math.random() > 0.5) slot.status = 'occupied';
    }

    if (slot.status !== prev && state.currentPage === 'parking') {
      renderParkingGrid();
    }

    // Update dashboard counters
    updateDashboardCounters();
  }, 5000);

  // Add new activity entries periodically
  setInterval(() => {
    const types = ['enter', 'exit', 'pay', 'book'];
    const type  = types[Math.floor(Math.random() * types.length)];
    const plate = randomPlate();
    const acts  = {
      enter: { title: 'Vehicle Entered',  desc: `${plate} → Slot ${['A','B','C'][Math.floor(Math.random()*3)]}-${String(Math.floor(Math.random()*20+1)).padStart(2,'0')}` },
      exit:  { title: 'Vehicle Exited',   desc: `${plate} exited` },
      pay:   { title: 'Payment Received', desc: `₹${Math.floor(Math.random()*300+40)} from ${plate}` },
      book:  { title: 'Slot Reserved',    desc: `${plate} reserved a slot` },
    };
    state.activities.unshift({ type, ...acts[type], time: 'Just now' });
    state.activities = state.activities.slice(0, 7);
    if (state.currentPage === 'dashboard') renderActivityList();
  }, 8000);
}

function updateDashboardCounters() {
  let avail = 0, occ = 0;
  Object.values(state.lots).forEach(slots => {
    slots.forEach(s => {
      if (s.status === 'available') avail++;
      else if (s.status === 'occupied') occ++;
    });
  });
  const totalEl = document.getElementById('availableSlots');
  const occEl   = document.getElementById('occupiedSlots');
  if (totalEl) totalEl.textContent = avail;
  if (occEl)   occEl.textContent   = occ;
}

/* ─── SIDEBAR TOGGLE ─────────────────────────────────────────────────── */
function initSidebarToggle() {
  const toggle = document.getElementById('sidebarToggle');
  const sidebar= document.getElementById('sidebar');
  const main   = document.getElementById('main');

  toggle.addEventListener('click', () => {
    const collapsed = sidebar.classList.toggle('collapsed');
    sidebar.style.width = collapsed ? '60px' : 'var(--sidebar-w)';
    main.style.marginLeft = collapsed ? '60px' : 'var(--sidebar-w)';
  });
}

/* ─── SLOT PANEL CLOSE ───────────────────────────────────────────────── */
function initSlotPanel() {
  document.getElementById('closePanel').addEventListener('click', closeSlotDetail);
  document.getElementById('slotDetailOverlay').addEventListener('click', e => {
    if (e.target === document.getElementById('slotDetailOverlay')) closeSlotDetail();
  });
}

/* ─── SETTINGS ───────────────────────────────────────────────────────── */
function initSettings() {
  const themeToggle = document.getElementById('themeToggle');
  if (themeToggle) {
    themeToggle.addEventListener('change', () => {
      if (!themeToggle.checked) {
        document.documentElement.style.setProperty('--bg', '#f8fafc');
        document.documentElement.style.setProperty('--bg-card', '#ffffff');
        document.documentElement.style.setProperty('--bg-card2', '#f1f5f9');
        document.documentElement.style.setProperty('--bg-sidebar', '#f8fafc');
        document.documentElement.style.setProperty('--text-primary', '#0f172a');
        document.documentElement.style.setProperty('--text-secondary', '#475569');
        document.documentElement.style.setProperty('--border', 'rgba(0,0,0,0.08)');
        showToast('Light mode activated', 'info');
      } else {
        document.documentElement.style.removeProperty('--bg');
        document.documentElement.style.removeProperty('--bg-card');
        document.documentElement.style.removeProperty('--bg-card2');
        document.documentElement.style.removeProperty('--bg-sidebar');
        document.documentElement.style.removeProperty('--text-primary');
        document.documentElement.style.removeProperty('--text-secondary');
        document.documentElement.style.removeProperty('--border');
        showToast('Dark mode activated', 'info');
      }
    });
  }
}

/* ─── NOTIFICATION BELL ──────────────────────────────────────────────── */
function initNotifBell() {
  document.getElementById('notifBtn')?.addEventListener('click', () => {
    showToast('3 new alerts — check the dashboard!', 'info');
  });
}

/* ─── BOOT ───────────────────────────────────────────────────────────── */
document.addEventListener('DOMContentLoaded', () => {
  initToasts();
  initNavigation();
  initDonut();
  renderBarChart('today');
  initChartTabs();
  renderActivityList();
  initAlertDismiss();
  initBookingModal();
  initSearch();
  initSidebarToggle();
  initSlotPanel();
  initSettings();
  initNotifBell();
  startLiveSimulation();

  // Animate stat values on load
  animateCounters();

  // Welcome toast
  setTimeout(() => showToast('Welcome back! System is live. 🚗', 'success'), 600);
});

function animateCounters() {
  const targets = [
    { el: 'totalSlots',     target: 120 },
    { el: 'availableSlots', target: 38  },
    { el: 'occupiedSlots',  target: 76  },
  ];
  targets.forEach(({ el, target }) => {
    const elem = document.getElementById(el);
    if (!elem) return;
    let current = 0;
    const step  = Math.ceil(target / 40);
    const timer = setInterval(() => {
      current = Math.min(current + step, target);
      elem.textContent = current;
      if (current >= target) clearInterval(timer);
    }, 30);
  });
}
