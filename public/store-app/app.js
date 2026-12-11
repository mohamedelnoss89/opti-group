// ===== التصنيفات =====
const CATEGORIES = [
  { key: 'all', label: 'الكل', icon: '📦' },
  { key: 'floors', label: 'منظفات أرضيات', icon: '🧴' },
  { key: 'sanitary', label: 'منظفات صحية', icon: '🚽' },
  { key: 'laundry', label: 'منظفات غسيل', icon: '👕' },
  { key: 'dishwashing', label: 'منظفات أواني', icon: '🍽️' },
  { key: 'glass', label: 'منظفات زجاج', icon: '🪟' },
  { key: 'air', label: 'معطرات جو', icon: '🌸' },
  { key: 'tools', label: 'أدوات', icon: '🧹' },
  { key: 'other', label: 'أخرى', icon: '📦' },
];

const EMOJI_OPTIONS = ['🧴','🧼','🚽','👕','🍽️','🪟','🌸','🧹','🧽','🪣','🧯','💧','🧿','📦','⚗️','🧪'];

// ===== بيانات فارغة - المستخدم يملأها =====
let ITEMS = [];
let SUPPLIERS = [];
let PURCHASES = [];
let MOVEMENTS = [];
let nextMovementId = 1;
let REVENUES = [];
let EXPENSES = [];
let SALES = [];
let nextSaleId = 1;
const HISTORY = [];

// لا حاجة لـ seedMovements - التطبيق يبدأ فارغاً
function seedMovements() {}

// ===== الحفظ الدائم للبيانات (حتى لا تُمسح عند التحديث أو الخروج) =====
const STORAGE_KEY = 'lulu_app_data';
function saveData() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      items: ITEMS,
      suppliers: SUPPLIERS,
      purchases: PURCHASES,
      movements: MOVEMENTS,
      revenues: REVENUES,
      expenses: EXPENSES,
      sales: SALES,
      counters: { nextMovementId, nextSaleId, nextSupplierId, nextPurchaseId },
    }));
  } catch (e) { console.error('خطأ في حفظ البيانات:', e); }
}
function loadData() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    const data = JSON.parse(raw);
    if (data.items) ITEMS = data.items;
    if (data.suppliers) SUPPLIERS = data.suppliers;
    if (data.purchases) PURCHASES = data.purchases;
    if (data.movements) MOVEMENTS = data.movements;
    if (data.revenues) REVENUES = data.revenues;
    if (data.expenses) EXPENSES = data.expenses;
    if (data.sales) SALES = data.sales;
    if (data.counters) {
      nextMovementId = data.counters.nextMovementId || 1;
      nextSaleId = data.counters.nextSaleId || 1;
      nextSupplierId = data.counters.nextSupplierId || 1;
      nextPurchaseId = data.counters.nextPurchaseId || 1;
    }
  } catch (e) { console.error('خطأ في تحميل البيانات:', e); }
}

const FILTERS = [
  { key: 'all', label: 'الكل' },
  { key: 'available', label: 'متوفر' },
  { key: 'low', label: 'قرب يخلص' },
  { key: 'out', label: 'خلصان' },
  { key: 'stopped', label: 'متوقف' },
];

const MOVEMENT_TYPES = {
  addition: { label: 'إضافة بضاعة', inflow: true },
  withdrawal: { label: 'سحب بضاعة', inflow: false },
  adjustment: { label: 'تعديل رصيد', inflow: true },
  stocktaking: { label: 'تسوية جرد', inflow: true },
  purchase: { label: 'وارد - شراء', inflow: true },
  reversal: { label: 'إلغاء حركة', inflow: false },
};

let currentFilter = 'all';
let currentCategory = 'all';
let currentSearch = '';
let currentPeriod = 'day';
let currentMovement = 'active';
let currentAccountsTab = 'today';
let currentMovementFilter = 'all';
let currentReportPeriod = 'week';
let editingItemId = null;
let editingSupplierId = null;
let currentDetailItemId = null;
let modalMode = null;
let pinInput = '';
let pinEnabled = false;
let selectedEmoji = '🧴';
let stocktakeItemId = null;
let paymentSupplierId = null;
let purchaseLines = [];
let nextSupplierId = 1;
let nextPurchaseId = 1;
let itemImageData = null;
let deferredPWAInstall = null;
let debtSupplierId = null;
let navHistory = [];
let currentScreenName = null;
let suppressHistoryPush = false;
const BACK_EXCLUDED = ['auth', 'setup', 'landing', 'pin'];

// ===== بيانات المستخدم والمحل =====
let currentUser = null; // { name, image, loginTime }
let storeProfile = null; // { name, image, currency }
let userDataImage = null; // صورة المستخدم المؤقتة أثناء التسجيل
let storeImage = null; // صورة المحل المؤقتة أثناء الإعداد

// ===== أدوات =====
function fmtQty(q) { return q === Math.floor(q) ? q.toString() : q.toFixed(2); }
function fmtMoney(n) { const cur = (typeof storeProfile !== 'undefined' && storeProfile && storeProfile.currency) ? storeProfile.currency : 'ج.م'; const v = Math.abs(n); const s = n < 0 ? '-' : ''; return s + Math.floor(v) + ' ' + cur; }
function fmtNumber(n) { return Math.floor(n).toLocaleString('ar-EG'); }

function getItemState(item) {
  if (item.status === 'stopped') return 'stopped';
  if (item.balance <= 0) return 'out';
  if (item.balance <= item.minThreshold) return 'low';
  return 'available';
}

function getStatusBadge(state) {
  const map = {
    available: { label: 'متوفر', cls: 'badge-available', dot: 'var(--in-stock)' },
    low: { label: 'قرب يخلص', cls: 'badge-low', dot: 'var(--low-stock)' },
    out: { label: 'خلصان', cls: 'badge-out', dot: 'var(--out-stock)' },
    stopped: { label: 'متوقف', cls: 'badge-stopped', dot: 'var(--stopped)' },
  };
  const s = map[state];
  return `<div class="status-badge ${s.cls}"><span class="dot" style="background:${s.dot}"></span>${s.label}</div>`;
}

function getCategoryLabel(key) {
  const c = CATEGORIES.find(x => x.key === key);
  return c ? c.label : 'أخرى';
}
function getCategoryIcon(key) {
  const c = CATEGORIES.find(x => x.key === key);
  return c ? c.icon : '📦';
}

function showToast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 2200);
}

function nowDateStr() { return new Date().toISOString().slice(0,10); }
function nowTimeStr() { const d = new Date(); return d.getHours().toString().padStart(2,'0') + ':' + d.getMinutes().toString().padStart(2,'0'); }

// ===== تسجيل حركة =====
function recordMovement(itemId, type, qty, source = 'manual', notes = '') {
  const item = ITEMS.find(i => i.id === itemId);
  if (!item) return;
  const before = item.balance;
  let delta = 0;
  if (type === 'addition' || type === 'purchase') delta = qty;
  else if (type === 'withdrawal') delta = -qty;
  else if (type === 'stocktaking') delta = qty - before;
  const after = Math.max(0, before + delta);
  MOVEMENTS.unshift({
    id: nextMovementId++,
    itemId, type, qty: Math.abs(qty),
    balanceBefore: before, balanceAfter: after,
    date: nowDateStr(), time: nowTimeStr(),
    source, isReversed: false, notes,
  });
  item.balance = after;
  if (type === 'withdrawal') {
    item.withdrawalCount++;
    item.lastMovementDays = 0;
  } else if (type === 'addition' || type === 'purchase') {
    item.lastMovementDays = 0;
  } else if (type === 'stocktaking') {
    item.lastMovementDays = after > 0 ? 0 : 9999;
  }
  saveData();
}

// ===== تبديل الشاشات =====
function showScreen(name) {
  // حفظ تاريخ التنقل لزرار الرجوع
  if (!suppressHistoryPush && currentScreenName && currentScreenName !== name) navHistory.push(currentScreenName);
  if (navHistory.length > 30) navHistory.shift();
  suppressHistoryPush = false;
  currentScreenName = name;
  document.querySelectorAll('.screen').forEach(s => s.classList.add('hidden'));
  const el = document.getElementById('screen-' + name);
  if (el) el.classList.remove('hidden');
  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
  const navItem = document.querySelector(`.nav-item[data-screen="${name}"]`);
  if (navItem) navItem.classList.add('active');
  // إظهار/إخفاء زرار الرجوع
  const backBtn = document.getElementById('backBtn');
  if (backBtn) backBtn.classList.toggle('hidden', BACK_EXCLUDED.includes(name));
  // تحديث الشاشة عند عرضها
  if (name === 'dashboard') renderDashboard();
  if (name === 'inventory') renderInventory();
  if (name === 'restock') renderRestock();
  if (name === 'accounts') renderAccounts();
  if (name === 'suppliers') renderSuppliers();
  if (name === 'purchases') renderPurchases();
  if (name === 'reports') renderReports();
  if (name === 'movements') renderMovementsLog();
  if (name === 'sales') renderSales();
  if (name === 'settings') renderSettings();
}

// زرار الرجوع للخلف
function goBack() {
  while (navHistory.length) {
    const target = navHistory.pop();
    if (target !== currentScreenName && document.getElementById('screen-' + target)) {
      suppressHistoryPush = true;
      showScreen(target);
      return;
    }
  }
  showScreen('dashboard');
}

// ===== PWA - تثبيت التطبيق =====
function installPWA() {
  if (deferredPWAInstall) {
    deferredPWAInstall.prompt();
    deferredPWAInstall.userChoice.then((choice) => {
      if (choice.outcome === 'accepted') {
        showToast('تم تثبيت التطبيق بنجاح');
      }
      deferredPWAInstall = null;
      document.getElementById('pwaInstallBtn').style.display = 'none';
    });
  } else {
    showToast('للتثبيت: من قائمة المتصفح اختر "إضافة إلى الشاشة الرئيسية"');
  }
}

// تسجيل Service Worker
let swReloaded = false;
function registerSW() {
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('service-worker.js').catch(() => {});
    // لما نسخة جديدة من التطبيق تتحمل، يتم تحديث الصفحة تلقائياً
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (swReloaded) return;
      swReloaded = true;
      location.reload();
    });
  }
}

// الاستماع لحدث التثبيت
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  deferredPWAInstall = e;
  const btn = document.getElementById('pwaInstallBtn');
  if (btn) btn.style.display = 'inline-flex';
});

window.addEventListener('appinstalled', () => {
  document.getElementById('pwaInstallBtn').style.display = 'none';
  showToast('تم تثبيت التطبيق');
});

// ===== الوضع الليلي =====
function toggleTheme() {
  document.body.classList.toggle('dark-mode');
  const isDark = document.body.classList.contains('dark-mode');
  document.getElementById('themeBtn').textContent = isDark ? '☀️' : '🌙';
  const toggle = document.getElementById('darkModeToggle');
  if (toggle) toggle.checked = isDark;
  localStorage.setItem('darkMode', isDark ? '1' : '0');
}
function loadTheme() {
  if (localStorage.getItem('darkMode') === '1') {
    document.body.classList.add('dark-mode');
    document.getElementById('themeBtn').textContent = '☀️';
    const toggle = document.getElementById('darkModeToggle');
    if (toggle) toggle.checked = true;
  }
}

// ===== PIN =====
function togglePinLock() {
  const toggle = document.getElementById('pinToggle');
  pinEnabled = toggle.checked;
  if (pinEnabled) {
    showToast('تم تفعيل القفل - الرقم الافتراضي: 1234');
  } else {
    showToast('تم إلغاء القفل');
  }
}
function changePin() {
  const newPin = prompt('أدخل الرقم السري الجديد (4 أرقام):');
  if (newPin && /^\d{4}$/.test(newPin)) {
    localStorage.setItem('appPin', newPin);
    showToast('تم تغيير الرقم السري');
  } else if (newPin !== null) {
    showToast('يجب أن يكون 4 أرقام');
  }
}
function lockApp() {
  if (!pinEnabled) {
    showToast('القفل غير مفعّل - فعّله من الإعدادات');
    return;
  }
  pinInput = '';
  updatePinDots();
  document.querySelectorAll('.screen').forEach(s => s.classList.add('hidden'));
  document.getElementById('screen-pin').classList.remove('hidden');
}
function updatePinDots() {
  const dots = document.querySelectorAll('.pin-dot');
  dots.forEach((d, i) => d.classList.toggle('filled', i < pinInput.length));
}
function renderPinKeypad() {
  const keys = ['1','2','3','4','5','6','7','8','9','del','0','ok'];
  document.getElementById('pinKeypad').innerHTML = keys.map(k => {
    if (k === 'del') return `<button class="pin-key delete" onclick="pinPress('del')">⌫</button>`;
    if (k === 'ok') return `<button class="pin-key delete" onclick="pinPress('ok')">✓</button>`;
    return `<button class="pin-key" onclick="pinPress('${k}')">${k}</button>`;
  }).join('');
}
function pinPress(key) {
  if (key === 'del') {
    pinInput = pinInput.slice(0, -1);
  } else if (key === 'ok') {
    checkPin();
    return;
  } else if (pinInput.length < 4) {
    pinInput += key;
  }
  updatePinDots();
  if (pinInput.length === 4) {
    setTimeout(checkPin, 200);
  }
}
function checkPin() {
  const correct = localStorage.getItem('appPin') || '1234';
  if (pinInput === correct) {
    document.getElementById('screen-pin').classList.add('hidden');
    showScreen('dashboard');
    showToast('تم فتح التطبيق');
  } else {
    showToast('رقم سري خاطئ');
    pinInput = '';
    updatePinDots();
  }
}

// ===== Dashboard =====
function renderDashboard() {
  const lowItems = ITEMS.filter(i => i.status === 'active' && i.balance > 0 && i.balance <= i.minThreshold);
  const outItems = ITEMS.filter(i => i.status === 'active' && i.balance <= 0);
  const activeItems = ITEMS.filter(i => i.status === 'active');
  const totalQty = activeItems.reduce((s, i) => s + i.balance, 0);
  const todayRev = REVENUES.reduce((s, r) => s + r.amount, 0);
  const todayExp = EXPENSES.reduce((s, e) => s + e.amount, 0);
  const net = todayRev - todayExp;

  document.getElementById('statsGrid').innerHTML = `
    <div class="stat-card stat-low"><div class="stat-icon" style="background:rgba(249,168,37,0.2)">⚠️</div><div class="stat-value">${lowItems.length}</div><div class="stat-label">أصناف ناقصة</div></div>
    <div class="stat-card stat-active"><div class="stat-icon" style="background:rgba(33,150,243,0.2)">📦</div><div class="stat-value">${activeItems.length}</div><div class="stat-label">أصناف نشطة</div></div>
    <div class="stat-card stat-qty"><div class="stat-icon" style="background:rgba(46,125,50,0.2)">🔢</div><div class="stat-value">${fmtNumber(totalQty)}</div><div class="stat-label">إجمالي الكميات</div></div>
    <div class="stat-card stat-out"><div class="stat-icon" style="background:rgba(198,40,40,0.2)">❌</div><div class="stat-value">${outItems.length}</div><div class="stat-label">خلصان</div></div>
    <div class="stat-card stat-revenue"><div class="stat-icon" style="background:rgba(46,125,50,0.2)">📈</div><div class="stat-value">${fmtNumber(todayRev)}</div><div class="stat-label">إيرادات اليوم</div></div>
    <div class="stat-card stat-expense"><div class="stat-icon" style="background:rgba(198,40,40,0.2)">📉</div><div class="stat-value">${fmtNumber(todayExp)}</div><div class="stat-label">مصروفات اليوم</div></div>
  `;

  const netCard = document.getElementById('netCard');
  netCard.classList.toggle('negative', net < 0);
  document.getElementById('netValue').textContent = fmtMoney(net);

  let alertsHtml = '';
  if (outItems.length === 0 && lowItems.length === 0) {
    alertsHtml = `<div class="alert-card" style="background:var(--in-stock-bg);border-color:rgba(46,125,50,0.3)"><div class="alert-header" style="color:var(--in-stock)">✅ كل الأصناف في حالة جيدة</div></div>`;
  } else {
    if (outItems.length > 0) {
      alertsHtml += `<div class="alert-card alert-out"><div class="alert-header">❌ أصناف نفدت (${outItems.length})</div><div class="alert-chips">${outItems.slice(0,8).map(i => `<span class="alert-chip" style="border-color:var(--out-stock)">${i.emoji} ${i.name} (0)</span>`).join('')}</div></div>`;
    }
    if (lowItems.length > 0) {
      alertsHtml += `<div class="alert-card alert-low"><div class="alert-header">⚠️ تحتاج إعادة طلب (${lowItems.length})</div><div class="alert-chips">${lowItems.slice(0,8).map(i => `<span class="alert-chip" style="border-color:var(--low-stock)">${i.emoji} ${i.name} (${fmtQty(i.balance)})</span>`).join('')}</div></div>`;
    }
  }
  document.getElementById('alertsSection').innerHTML = alertsHtml;

  renderSummary();
  renderMovement();
}

function setPeriod(p, btn) { currentPeriod = p; btn.parentElement.querySelectorAll('.chip').forEach(c => c.classList.remove('active')); btn.classList.add('active'); renderSummary(); }
function renderSummary() {
  let rev, exp;
  if (currentPeriod === 'day') { rev = REVENUES.reduce((s,r)=>s+r.amount,0); exp = EXPENSES.reduce((s,e)=>s+e.amount,0); }
  else if (currentPeriod === 'week') { rev = HISTORY.reduce((s,h)=>s+h.rev,0)+REVENUES.reduce((s,r)=>s+r.amount,0); exp = HISTORY.reduce((s,h)=>s+h.exp,0)+EXPENSES.reduce((s,e)=>s+e.amount,0); }
  else { rev = HISTORY.reduce((s,h)=>s+h.rev,0)*4+REVENUES.reduce((s,r)=>s+r.amount,0); exp = HISTORY.reduce((s,h)=>s+h.exp,0)*4+EXPENSES.reduce((s,e)=>s+e.amount,0); }
  const net = rev - exp;
  document.getElementById('summaryCard').innerHTML = `
    <div class="summary-row"><span>الإيرادات</span><span class="value" style="color:var(--revenue)">${fmtMoney(rev)}</span></div>
    <div class="summary-row"><span>المصروفات</span><span class="value" style="color:var(--expense)">${fmtMoney(exp)}</span></div>
    <div class="summary-row"><span>الصافي</span><span class="value" style="color:${net>=0?'var(--primary)':'var(--expense)'}">${fmtMoney(net)}</span></div>
  `;
}
function setMovement(m, btn) { currentMovement = m; btn.parentElement.querySelectorAll('.chip').forEach(c => c.classList.remove('active')); btn.classList.add('active'); renderMovement(); }
function renderMovement() {
  let items;
  if (currentMovement === 'active') {
    items = ITEMS.filter(i => i.status === 'active').sort((a,b) => b.withdrawalCount - a.withdrawalCount).slice(0, 5);
  } else {
    items = ITEMS.filter(i => i.status === 'active' && i.lastMovementDays >= 30).sort((a,b) => a.lastMovementDays - b.lastMovementDays).slice(0, 10);
  }
  let html = '';
  if (items.length === 0) {
    html = '<div class="alert-card" style="background:var(--surface)"><div style="font-size:13px;color:var(--text-secondary)">لا توجد بيانات</div></div>';
  } else {
    items.forEach(i => {
      const icon = currentMovement === 'active' ? '🔥' : '⏸️';
      const color = currentMovement === 'active' ? 'var(--low-stock)' : 'var(--stopped)';
      const sub = currentMovement === 'active' ? `عدد مرات السحب: ${i.withdrawalCount}` : `راكد منذ: ${i.lastMovementDays >= 9999 ? 'بدون حركة' : i.lastMovementDays + ' يوم'}`;
      const badgeCls = currentMovement === 'active' ? 'badge-available' : 'badge-low';
      const badgeText = currentMovement === 'active' ? 'متوفر' : 'قرب يخلص';
      html += `<div class="movement-item"><div class="movement-icon" style="background:${color}22;color:${color}">${icon}</div><div class="movement-info"><div class="movement-name">${i.emoji} ${i.name}</div><div class="movement-sub">${sub}</div></div><div class="movement-badge ${badgeCls}">${badgeText}</div></div>`;
    });
  }
  document.getElementById('movementSection').innerHTML = html;
}

// ===== المخزن =====
function renderFilters() {
  document.getElementById('filterChips').innerHTML = FILTERS.map(f => `<button class="chip ${f.key===currentFilter?'active':''}" onclick="setFilter('${f.key}')">${f.label}</button>`).join('');
  document.getElementById('categoryChips').innerHTML = CATEGORIES.map(c => `<button class="chip ${c.key===currentCategory?'active':''}" onclick="setCategory('${c.key}')">${c.icon} ${c.label}</button>`).join('');
}
function setFilter(f) { currentFilter = f; renderFilters(); renderInventory(); }
function setCategory(c) { currentCategory = c; renderFilters(); renderInventory(); }

function renderInventory() {
  let items = ITEMS.slice();
  if (currentSearch) items = items.filter(i => i.name.toLowerCase().includes(currentSearch.toLowerCase()));
  if (currentCategory !== 'all') items = items.filter(i => i.category === currentCategory);
  if (currentFilter !== 'all') {
    items = items.filter(i => {
      const state = getItemState(i);
      if (currentFilter === 'available') return state === 'available';
      if (currentFilter === 'low') return state === 'low';
      if (currentFilter === 'out') return state === 'out';
      if (currentFilter === 'stopped') return state === 'stopped';
    });
  }
  const sortBy = document.getElementById('sortSelect').value;
  items.sort((a, b) => {
    if (sortBy === 'name') return a.name.localeCompare(b.name, 'ar');
    if (sortBy === 'balance-desc') return b.balance - a.balance;
    if (sortBy === 'balance-asc') return a.balance - b.balance;
    if (sortBy === 'movement') return b.withdrawalCount - a.withdrawalCount;
    if (sortBy === 'recent') return a.lastMovementDays - b.lastMovementDays;
    return 0;
  });

  let html = '';
  if (items.length === 0) {
    html = '<div style="text-align:center;padding:40px;color:var(--text-hint)"><div style="font-size:48px;margin-bottom:12px">📭</div>لا توجد أصناف</div>';
  } else {
    items.forEach(i => {
      const state = getItemState(i);
      const cls = 'item-' + state;
      const canSub = i.status === 'active' && i.balance > 0;
      const canAdd = i.status === 'active';
      html += `<div class="item-card ${cls}">
        <div class="item-header">
          <div class="item-name">${i.name}</div>
          <div style="display:flex;align-items:center">${getStatusBadge(state)}<button class="edit-icon-btn" onclick="openEditItem(${i.id})">✎</button></div>
        </div>
        <div class="item-img-row">
          ${i.image ? `<img class="item-img-preview" src="${i.image}" alt="">` : `<div class="item-emoji">${i.emoji}</div>`}
          <div class="item-main-info">
            <div class="item-balance-row"><span class="item-balance">${fmtQty(i.balance)}</span><span class="item-unit">${i.unit}</span></div>
            <div class="item-min">الحد الأدنى: ${fmtQty(i.minThreshold)} ${i.unit}${i.costPrice>0?' | تكلفة: '+i.costPrice+' ج.م':''} | ${getCategoryIcon(i.category)} ${getCategoryLabel(i.category)}</div>
          </div>
        </div>
        <div class="item-actions">
          <button class="action-btn sub" ${canSub?'':'disabled'} onclick="adjustItem(${i.id},-1)">➖ سحب</button>
          <button class="action-btn qty" ${canAdd?'':'disabled'} onclick="adjustItemCustom(${i.id})">🔢 كمية</button>
          <button class="action-btn add" ${canAdd?'':'disabled'} onclick="adjustItem(${i.id},1)">➕ إضافة</button>
        </div>
        <div style="display:flex;gap:6px;margin-top:6px">
          <button class="supplier-btn" onclick="openItemDetail(${i.id})">📜 سجل الحركة</button>
          <button class="supplier-btn" onclick="openStocktake(${i.id})">⚖️ تسوية جرد</button>
        </div>
      </div>`;
    });
  }
  document.getElementById('inventoryList').innerHTML = html;
}

function adjustItem(id, delta) {
  const item = ITEMS.find(i => i.id === id);
  if (!item) return;
  const newBalance = item.balance + delta;
  if (newBalance < 0) { showToast('لا يمكن خصم كمية أكبر من المتاح'); return; }
  recordMovement(id, delta > 0 ? 'addition' : 'withdrawal', Math.abs(delta), 'manual');
  showToast(`${delta > 0 ? 'تمت الإضافة' : 'تم السحب'}: ${item.name}`);
  renderInventory(); renderDashboard(); renderRestock();
}
function adjustItemCustom(id) {
  const item = ITEMS.find(i => i.id === id);
  if (!item) return;
  const qty = prompt(`كمية لـ ${item.name}\n(موجب للإضافة، سالب للسحب):`, '5');
  if (qty === null) return;
  const n = parseFloat(qty);
  if (isNaN(n) || n === 0) { showToast('قيمة غير صحيحة'); return; }
  adjustItem(id, n > 0 ? n : n);
}

// ===== تفاصيل الصنف =====
function openItemDetail(id) {
  currentDetailItemId = id;
  const item = ITEMS.find(i => i.id === id);
  if (!item) return;
  const state = getItemState(item);
  const itemMovements = MOVEMENTS.filter(m => m.itemId === id);
  let html = `
    <div class="detail-header">
      <div class="detail-emoji">${item.emoji}</div>
      <div class="detail-name">${item.name}</div>
      <div style="text-align:center;margin-top:8px">${getStatusBadge(state)}</div>
      <div class="detail-balance-row">
        <span class="detail-balance" style="color:var(--${state==='available'?'in-stock':state==='low'?'low-stock':state==='out'?'out-stock':'stopped'})">${fmtQty(item.balance)}</span>
        <span class="detail-unit">${item.unit}</span>
      </div>
      ${item.isLowStock || item.isOutOfStock ? '' : ''}
    </div>
    <div class="detail-grid">
      <div class="detail-cell"><div class="detail-cell-label">التصنيف</div><div class="detail-cell-value">${getCategoryIcon(item.category)} ${getCategoryLabel(item.category)}</div></div>
      <div class="detail-cell"><div class="detail-cell-label">الوحدة</div><div class="detail-cell-value">${item.unit}</div></div>
      <div class="detail-cell"><div class="detail-cell-label">الحد الأدنى</div><div class="detail-cell-value">${fmtQty(item.minThreshold)} ${item.unit}</div></div>
      <div class="detail-cell"><div class="detail-cell-label">الكمية المستهدفة</div><div class="detail-cell-value">${fmtQty(item.targetQty)} ${item.unit}</div></div>
      <div class="detail-cell"><div class="detail-cell-label">سعر التكلفة</div><div class="detail-cell-value">${fmtMoney(item.costPrice)}</div></div>
      <div class="detail-cell"><div class="detail-cell-label">عدد مرات السحب</div><div class="detail-cell-value">${item.withdrawalCount}</div></div>
    </div>
    <div class="detail-actions">
      <button class="action-btn add" ${item.status==='active'?'':'disabled'} onclick="adjustItem(${item.id},1);openItemDetail(${item.id})">➕ إضافة</button>
      <button class="action-btn sub" ${item.status==='active'&&item.balance>0?'':'disabled'} onclick="adjustItem(${item.id},-1);openItemDetail(${item.id})">➖ سحب</button>
      <button class="action-btn qty" onclick="openStocktake(${item.id})">⚖️ تسوية</button>
    </div>
    <div class="section-title">سجل حركة هذا الصنف (${itemMovements.length})</div>
    <div id="itemMovementsList">${itemMovements.length === 0 ? '<div class="alert-card" style="background:var(--surface)">لا توجد حركات بعد</div>' : itemMovements.slice(0,20).map(m => renderMovementLogItem(m)).join('')}</div>
  `;
  document.getElementById('itemDetailBody').innerHTML = html;
  showScreen('itemdetail');
}

// ===== Modal الصنف =====
function renderEmojiPicker() {
  document.getElementById('emojiPicker').innerHTML = EMOJI_OPTIONS.map(e => `<button class="emoji-option ${e===selectedEmoji?'selected':''}" onclick="selectEmoji('${e}')">${e}</button>`).join('');
}
function selectEmoji(e) { selectedEmoji = e; renderEmojiPicker(); }

// ===== رفع صورة المنتج =====
function handleItemImageUpload(event) {
  const file = event.target.files[0];
  if (!file) return;
  if (!file.type.startsWith('image/')) { showToast('اختر ملف صورة'); return; }
  if (file.size > 2 * 1024 * 1024) { showToast('الصورة كبيرة - حد أقصى 2 ميجا'); return; }
  const reader = new FileReader();
  reader.onload = (e) => {
    itemImageData = e.target.result;
    const img = document.getElementById('itemImageImg');
    img.src = itemImageData;
    img.style.display = 'block';
    document.getElementById('itemImagePlaceholder').style.display = 'none';
    document.getElementById('removeImageBtn').style.display = 'block';
  };
  reader.readAsDataURL(file);
}

function removeItemImage() {
  itemImageData = null;
  const img = document.getElementById('itemImageImg');
  img.src = '';
  img.style.display = 'none';
  document.getElementById('itemImagePlaceholder').style.display = 'block';
  document.getElementById('removeImageBtn').style.display = 'none';
  // إعادة تعيين حقل الملف
  document.getElementById('itemImageInput').value = '';
}

function resetItemImageUI() {
  itemImageData = null;
  const img = document.getElementById('itemImageImg');
  if (img) { img.src = ''; img.style.display = 'none'; }
  const ph = document.getElementById('itemImagePlaceholder');
  if (ph) ph.style.display = 'block';
  const rmBtn = document.getElementById('removeImageBtn');
  if (rmBtn) rmBtn.style.display = 'none';
  const input = document.getElementById('itemImageInput');
  if (input) input.value = '';
}

function renderCategorySelect() {
  const select = document.getElementById('itemCategory');
  if (!select) return;
  select.innerHTML = CATEGORIES.filter(c => c.key !== 'all').map(c => `<option value="${c.key}">${c.icon} ${c.label}</option>`).join('');
}

function openAddItem() {
  editingItemId = null;
  selectedEmoji = '🧴';
  document.getElementById('itemModalTitle').textContent = 'إضافة صنف جديد';
  document.getElementById('itemName').value = '';
  document.getElementById('itemBalance').value = '0';
  document.getElementById('itemMin').value = '2';
  document.getElementById('itemTarget').value = '10';
  document.getElementById('itemCost').value = '0';
  document.getElementById('itemStatus').value = 'active';
  document.getElementById('itemNotes').value = '';
  resetItemImageUI();
  renderEmojiPicker(); renderCategorySelect();
  document.getElementById('itemCategory').value = 'other';
  document.getElementById('itemModalOverlay').classList.remove('hidden');
  setTimeout(() => document.getElementById('itemName').focus(), 100);
}

function openEditItem(id) {
  const item = ITEMS.find(i => i.id === id);
  if (!item) return;
  editingItemId = id;
  selectedEmoji = item.emoji;
  document.getElementById('itemModalTitle').textContent = 'تعديل صنف: ' + item.name;
  document.getElementById('itemName').value = item.name;
  document.getElementById('itemBalance').value = item.balance;
  document.getElementById('itemMin').value = item.minThreshold;
  document.getElementById('itemTarget').value = item.targetQty;
  document.getElementById('itemCost').value = item.costPrice;
  document.getElementById('itemStatus').value = item.status;
  document.getElementById('itemNotes').value = item.notes || '';
  renderEmojiPicker(); renderCategorySelect();
  document.getElementById('itemCategory').value = item.category;
  // عرض الصورة إن وجدت
  if (item.image) {
    itemImageData = item.image;
    const img = document.getElementById('itemImageImg');
    img.src = item.image;
    img.style.display = 'block';
    document.getElementById('itemImagePlaceholder').style.display = 'none';
    document.getElementById('removeImageBtn').style.display = 'block';
  } else {
    resetItemImageUI();
  }
  document.getElementById('itemModalOverlay').classList.remove('hidden');
}

function closeItemModal() { document.getElementById('itemModalOverlay').classList.add('hidden'); editingItemId = null; }

function saveItemFromModal() {
  const name = document.getElementById('itemName').value.trim();
  const category = document.getElementById('itemCategory').value;
  const unit = document.getElementById('itemUnit').value;
  const balance = parseFloat(document.getElementById('itemBalance').value) || 0;
  const minThreshold = parseFloat(document.getElementById('itemMin').value) || 0;
  const targetQty = parseFloat(document.getElementById('itemTarget').value) || 0;
  const costPrice = parseFloat(document.getElementById('itemCost').value) || 0;
  const status = document.getElementById('itemStatus').value;
  const notes = document.getElementById('itemNotes').value.trim();
  if (!name) { showToast('أدخل اسم الصنف'); return; }

  if (editingItemId === null) {
    const newId = Math.max(0, ...ITEMS.map(i => i.id)) + 1;
    ITEMS.push({ id: newId, name, emoji: selectedEmoji, image: itemImageData, category, unit, balance, minThreshold, targetQty, status, withdrawalCount: 0, lastMovementDays: balance > 0 ? 0 : 9999, costPrice, notes });
    if (balance > 0) recordMovement(newId, 'stocktaking', balance, 'manual', 'رصيد افتتاحي');
    showToast('تمت إضافة الصنف: ' + name);
  } else {
    const item = ITEMS.find(i => i.id === editingItemId);
    if (item) {
      const oldName = item.name;
      item.name = name; item.emoji = selectedEmoji; item.category = category;
      item.unit = unit; item.minThreshold = minThreshold; item.targetQty = targetQty;
      item.costPrice = costPrice; item.status = status; item.notes = notes;
      item.image = itemImageData;
      if (item.balance !== balance) {
        recordMovement(item.id, 'stocktaking', balance, 'adjustment', 'تعديل من شاشة الصنف');
      }
      showToast('تم تحديث الصنف: ' + oldName + ' → ' + name);
    }
  }
  saveData();
  closeItemModal();
  renderInventory(); renderDashboard(); renderRestock();
}

// ===== تسوية جرد =====
function openStocktake(id) {
  const item = ITEMS.find(i => i.id === id);
  if (!item) return;
  stocktakeItemId = id;
  document.getElementById('stocktakeTitle').textContent = 'تسوية جرد: ' + item.name;
  document.getElementById('stocktakeInfo').textContent = `الرصيد الحالي المسجّل: ${fmtQty(item.balance)} ${item.unit}`;
  document.getElementById('stocktakeQty').value = item.balance;
  document.getElementById('stocktakeReason').value = '';
  document.getElementById('stocktakeModalOverlay').classList.remove('hidden');
}
function closeStocktakeModal() { document.getElementById('stocktakeModalOverlay').classList.add('hidden'); stocktakeItemId = null; }
function confirmStocktake() {
  const item = ITEMS.find(i => i.id === stocktakeItemId);
  if (!item) return;
  const newQty = parseFloat(document.getElementById('stocktakeQty').value);
  const reason = document.getElementById('stocktakeReason').value.trim();
  if (isNaN(newQty) || newQty < 0) { showToast('قيمة غير صحيحة'); return; }
  if (newQty === item.balance) { showToast('الرصيد لم يتغير'); closeStocktakeModal(); return; }
  recordMovement(item.id, 'stocktaking', newQty, 'stocktaking', reason || 'تسوية جرد');
  showToast('تمت التسوية: ' + fmtQty(item.balance) + ' ' + item.unit);
  closeStocktakeModal();
  renderInventory(); renderDashboard(); renderRestock();
  if (currentDetailItemId === item.id) openItemDetail(item.id);
}

// ===== المطلوب =====
function renderRestock() {
  const items = ITEMS.filter(i => i.status === 'active' && i.balance <= i.minThreshold);
  // عرض اسم المحل الديناميكي
  const storeNameEl = document.getElementById('restockStoreName');
  if (storeNameEl) {
    const name = storeProfile ? storeProfile.name : 'إدارة وتوجيه المحل';
    storeNameEl.textContent = '🏪 ' + name;
  }
  let html = '';
  if (items.length === 0) {
    html = '<div style="text-align:center;padding:40px"><div style="font-size:48px;margin-bottom:12px">✅</div><div style="font-size:18px;color:var(--in-stock);font-weight:700">كل الأصناف متوفرة</div></div>';
  } else {
    items.forEach((i, idx) => {
      const suggested = Math.max(0, i.targetQty - i.balance);
      const numColor = i.balance <= 0 ? 'var(--out-stock)' : 'var(--low-stock)';
      const itemCls = i.balance <= 0 ? 'alert-out' : 'alert-low';
      html += `<div class="restock-item ${itemCls}"><div class="restock-num" style="background:${numColor}">${idx+1}</div><div class="restock-info"><div class="restock-name">${i.emoji} ${i.name}</div><div class="restock-avail" style="color:${numColor}">المتاح: ${fmtQty(i.balance)} ${i.unit}</div><div class="restock-min">الحد الأدنى: ${fmtQty(i.minThreshold)} ${i.unit}</div></div><input type="number" class="restock-qty" value="${suggested}" min="0" data-id="${i.id}"><span class="restock-unit">${i.unit}</span></div>`;
    });
  }
  document.getElementById('restockList').innerHTML = html;
}

function sendWhatsApp() {
  const items = ITEMS.filter(i => i.status === 'active' && i.balance <= i.minThreshold);
  if (items.length === 0) { showToast('لا توجد أصناف مطلوبة'); return; }
  const inputs = document.querySelectorAll('.restock-qty');
  const customQty = {};
  inputs.forEach(inp => { customQty[inp.dataset.id] = parseFloat(inp.value) || 0; });
  const today = new Date().toLocaleDateString('ar-EG', { weekday:'long', year:'numeric', month:'long', day:'numeric' });
  let msg = '━━━━━━━━━━━━━━━━━━━━\n📋 كشف المطلوب\n🏪 ' + (storeProfile ? storeProfile.name : 'إدارة وتوجيه المحل') + '\n📅 ' + today + '\n━━━━━━━━━━━━━━━━━━━━\n\n';
  let idx = 1;
  items.forEach(i => {
    const qty = customQty[i.id] || Math.max(0, i.targetQty - i.balance);
    if (qty <= 0) return;
    msg += `${idx}. ${i.name}\n   الكمية: ${fmtQty(qty)} ${i.unit}\n   المتاح: ${fmtQty(i.balance)} ${i.unit}\n\n`;
    idx++;
  });
  msg += '━━━━━━━━━━━━━━━━━━━━\nعدد الأصناف: ' + (idx-1) + '\n\nتم إنشاء الكشف بواسطة تطبيق إدارة وتوجيه المحل';
  showToast('تم تجهيز الكشف');
  setTimeout(() => alert('معاينة رسالة واتساب:\n\n' + msg + '\n\n---\nفي التطبيق الفعلي، تُفتح قائمة مشاركة واتساب مباشرة.'), 200);
}

// ===== الحسابات =====
function setAccountsTab(tab, btn) {
  currentAccountsTab = tab;
  btn.parentElement.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  document.getElementById('accountsToday').classList.toggle('hidden', tab !== 'today');
  document.getElementById('accountsHistory').classList.toggle('hidden', tab !== 'history');
}
function renderAccounts() {
  const today = new Date().toLocaleDateString('ar-EG', { weekday:'long', year:'numeric', month:'long', day:'numeric' });
  document.getElementById('todayDate').textContent = today;
  document.getElementById('restockDate').textContent = '📅 ' + today;
  const rev = REVENUES.reduce((s,r)=>s+r.amount,0);
  const exp = EXPENSES.reduce((s,e)=>s+e.amount,0);
  const net = rev - exp;
  document.getElementById('accountsSummary').innerHTML = `
    <div class="summary-row"><span>إجمالي الإيرادات</span><span class="value" style="color:var(--revenue)">${fmtMoney(rev)}</span></div>
    <div class="summary-row"><span>إجمالي المصروفات</span><span class="value" style="color:var(--expense)">${fmtMoney(exp)}</span></div>
    <div class="summary-row"><span>صافي الدرج</span><span class="value" style="color:${net>=0?'var(--primary)':'var(--expense)'}">${fmtMoney(net)}</span></div>
  `;
  document.getElementById('revenuesList').innerHTML = REVENUES.length === 0 ? '<div class="alert-card" style="background:var(--surface)">لا توجد إيرادات</div>' : REVENUES.map(r => `<div class="txn-item txn-rev"><div class="txn-info"><div class="txn-desc">${r.desc}</div><div class="txn-sub">${r.time}</div></div><span class="txn-amount">${fmtMoney(r.amount)}</span></div>`).join('');
  const catLabels = { purchase:'شراء بضاعة', utilities:'كهرباء ومياه', rent:'إيجار', wages:'أجور', transport:'نقل ومواصلات', other:'مصروفات أخرى' };
  document.getElementById('expensesList').innerHTML = EXPENSES.length === 0 ? '<div class="alert-card" style="background:var(--surface)">لا توجد مصروفات</div>' : EXPENSES.map(e => `<div class="txn-item txn-exp"><div class="txn-info"><div class="txn-desc">${e.desc || catLabels[e.category]}</div><div class="txn-sub">${catLabels[e.category]} - ${e.time}</div></div><span class="txn-amount">${fmtMoney(e.amount)}</span></div>`).join('');
  document.getElementById('historyList').innerHTML = HISTORY.map(h => {
    const d = new Date(h.date).toLocaleDateString('ar-EG', { weekday:'long', day:'numeric', month:'long' });
    return `<div class="history-item"><div><div class="history-date">${d}</div><div class="history-sub">إيراد: ${fmtNumber(h.rev)} | مصروف: ${fmtNumber(h.exp)}</div></div><div class="history-net" style="color:${h.net>=0?'var(--primary)':'var(--expense)'}">${fmtMoney(h.net)}</div></div>`;
  }).join('');
}

function addRevenue() {
  modalMode = 'revenue';
  document.getElementById('modalTitle').textContent = 'إضافة إيراد';
  document.getElementById('modalAmount').value = '';
  document.getElementById('modalDesc').value = '';
  document.getElementById('modalCategoryWrap').classList.add('hidden');
  document.getElementById('modalOverlay').classList.remove('hidden');
}
function addExpense() {
  modalMode = 'expense';
  document.getElementById('modalTitle').textContent = 'إضافة مصروف';
  document.getElementById('modalAmount').value = '';
  document.getElementById('modalDesc').value = '';
  document.getElementById('modalCategoryWrap').classList.remove('hidden');
  document.getElementById('modalOverlay').classList.remove('hidden');
}
function closeModal() { document.getElementById('modalOverlay').classList.add('hidden'); modalMode = null; }
function confirmModal() {
  const amount = parseFloat(document.getElementById('modalAmount').value);
  const desc = document.getElementById('modalDesc').value.trim();
  if (isNaN(amount) || amount <= 0) { showToast('أدخل مبلغاً صحيحاً'); return; }
  if (modalMode === 'revenue') {
    REVENUES.push({ id: Date.now(), amount, desc: desc || 'إيراد', time: nowTimeStr() });
    showToast('تمت إضافة الإيراد');
  } else if (modalMode === 'expense') {
    const cat = document.getElementById('modalCategory').value;
    EXPENSES.push({ id: Date.now(), amount, category: cat, desc, time: nowTimeStr() });
    showToast('تمت إضافة المصروف');
  }
  saveData();
  closeModal(); renderAccounts(); renderDashboard();
}

// ===== الموردون =====
function renderSuppliers() {
  const totalDebt = SUPPLIERS.reduce((s, x) => s + x.balance, 0);
  const debtEl = document.getElementById('debtSummary');
  debtEl.className = 'debt-summary' + (totalDebt === 0 ? ' zero' : '');
  debtEl.innerHTML = `<div class="debt-label">إجمالي الديون المستحقة</div><div class="debt-value">${fmtMoney(totalDebt)}</div>`;
  document.getElementById('suppliersList').innerHTML = SUPPLIERS.map(s => `
    <div class="supplier-card">
      <div class="supplier-header">
        <div><div class="supplier-name">${s.name}</div><div class="supplier-phone">📞 ${s.phone || 'بدون'}</div></div>
        <div class="status-badge ${s.balance > 0 ? 'badge-out' : 'badge-available'}"><span class="dot" style="background:${s.balance > 0 ? 'var(--out-stock)' : 'var(--in-stock)'}"></span>${s.balance > 0 ? 'مستحق' : 'خالص'}</div>
      </div>
      <div class="supplier-stats">
        <div class="supplier-stat"><div class="supplier-stat-label">مستحق</div><div class="supplier-stat-value" style="color:var(--expense)">${fmtMoney(s.totalDue)}</div></div>
        <div class="supplier-stat"><div class="supplier-stat-label">مدفوع</div><div class="supplier-stat-value" style="color:var(--revenue)">${fmtMoney(s.totalPaid)}</div></div>
        <div class="supplier-stat"><div class="supplier-stat-label">الرصيد</div><div class="supplier-stat-value" style="color:${s.balance > 0 ? 'var(--expense)' : 'var(--in-stock)'}">${fmtMoney(s.balance)}</div></div>
      </div>
      <div class="supplier-actions">
        <button class="supplier-btn" onclick="openDebtModal(${s.id})">➕ إضافة دين</button>
        <button class="supplier-btn" onclick="openPaymentModal(${s.id})">💵 تسجيل دفعة</button>
        <button class="supplier-btn" onclick="viewSupplierStatement(${s.id})">📋 كشف حساب</button>
        <button class="supplier-btn" onclick="editSupplier(${s.id})">✎ تعديل</button>
      </div>
    </div>
  `).join('');
}

function openAddSupplier() {
  editingSupplierId = null;
  document.getElementById('supplierModalTitle').textContent = 'إضافة مورد';
  ['supplierName','supplierPhone','supplierAddress','supplierNotes'].forEach(id => document.getElementById(id).value = '');
  document.getElementById('supplierModalOverlay').classList.remove('hidden');
}
function editSupplier(id) {
  const s = SUPPLIERS.find(x => x.id === id);
  if (!s) return;
  editingSupplierId = id;
  document.getElementById('supplierModalTitle').textContent = 'تعديل مورد: ' + s.name;
  document.getElementById('supplierName').value = s.name;
  document.getElementById('supplierPhone').value = s.phone || '';
  document.getElementById('supplierAddress').value = s.address || '';
  document.getElementById('supplierNotes').value = s.notes || '';
  document.getElementById('supplierModalOverlay').classList.remove('hidden');
}
function closeSupplierModal() { document.getElementById('supplierModalOverlay').classList.add('hidden'); editingSupplierId = null; }
function saveSupplierFromModal() {
  const name = document.getElementById('supplierName').value.trim();
  if (!name) { showToast('أدخل اسم المورد'); return; }
  const phone = document.getElementById('supplierPhone').value.trim();
  const address = document.getElementById('supplierAddress').value.trim();
  const notes = document.getElementById('supplierNotes').value.trim();
  if (editingSupplierId === null) {
    SUPPLIERS.push({ id: nextSupplierId++, name, phone, address, totalDue: 0, totalPaid: 0, balance: 0, notes });
    showToast('تمت إضافة المورد');
  } else {
    const s = SUPPLIERS.find(x => x.id === editingSupplierId);
    if (s) { s.name = name; s.phone = phone; s.address = address; s.notes = notes; }
    showToast('تم تحديث المورد');
  }
  saveData();
  closeSupplierModal(); renderSuppliers();
}

function openPaymentModal(id) {
  const s = SUPPLIERS.find(x => x.id === id);
  if (!s) return;
  paymentSupplierId = id;
  document.getElementById('paymentSupplierName').textContent = s.name + ' (مستحق: ' + fmtMoney(s.balance) + ')';
  document.getElementById('paymentAmount').value = '';
  document.getElementById('paymentNotes').value = '';
  document.getElementById('paymentModalOverlay').classList.remove('hidden');
}
function closePaymentModal() { document.getElementById('paymentModalOverlay').classList.add('hidden'); paymentSupplierId = null; }
function confirmPayment() {
  const s = SUPPLIERS.find(x => x.id === paymentSupplierId);
  if (!s) return;
  const amount = parseFloat(document.getElementById('paymentAmount').value);
  if (isNaN(amount) || amount <= 0) { showToast('أدخل مبلغاً صحيحاً'); return; }
  if (amount > s.balance) { showToast('المبلغ أكبر من الدين المتبقي (' + fmtMoney(s.balance) + ')'); return; }
  s.totalPaid += amount;
  s.balance = s.totalDue - s.totalPaid;
  saveData();
  showToast('تم تسجيل الدفعة: ' + fmtMoney(amount) + ' - المتبقي: ' + fmtMoney(s.balance));
  closePaymentModal(); renderSuppliers();
}

// ===== إضافة دين للمورد (اللي بنتعامل معاه أجل) =====
function openDebtModal(id) {
  const s = SUPPLIERS.find(x => x.id === id);
  if (!s) return;
  debtSupplierId = id;
  document.getElementById('debtSupplierName').textContent = s.name + ' (الدين الحالي: ' + fmtMoney(s.balance) + ')';
  document.getElementById('debtAmount').value = '';
  document.getElementById('debtNotes').value = '';
  document.getElementById('debtModalOverlay').classList.remove('hidden');
}
function closeDebtModal() { document.getElementById('debtModalOverlay').classList.add('hidden'); debtSupplierId = null; }
function confirmDebt() {
  const s = SUPPLIERS.find(x => x.id === debtSupplierId);
  if (!s) return;
  const amount = parseFloat(document.getElementById('debtAmount').value);
  if (isNaN(amount) || amount <= 0) { showToast('أدخل مبلغاً صحيحاً'); return; }
  s.totalDue += amount;
  s.balance = s.totalDue - s.totalPaid;
  saveData();
  showToast('تم تسجيل الدين: ' + fmtMoney(amount) + ' - الإجمالي: ' + fmtMoney(s.balance));
  closeDebtModal(); renderSuppliers();
}

function viewSupplierStatement(id) {
  const s = SUPPLIERS.find(x => x.id === id);
  if (!s) return;
  const purchases = PURCHASES.filter(p => p.supplierId === id);
  let msg = '━━━━━━━━━━━━━━━━━━━━\n📋 كشف حساب مورد\n🏪 ' + (storeProfile ? storeProfile.name : 'إدارة وتوجيه المحل') + '\n👤 المورد: ' + s.name + '\n📅 ' + new Date().toLocaleDateString('ar-EG') + '\n━━━━━━━━━━━━━━━━━━━━\n\nإجمالي المستحق: ' + fmtMoney(s.totalDue) + '\nإجمالي المدفوع: ' + fmtMoney(s.totalPaid) + '\nالرصيد المتبقي: ' + fmtMoney(s.balance) + '\n\n━━━ الفواتير ━━━\n';
  purchases.forEach(p => { msg += '• ' + p.date + ' - إجمالي: ' + fmtMoney(p.total) + ' (مدفوع: ' + fmtMoney(p.paid) + ')\n'; });
  alert(msg);
}

// ===== المشتريات =====
function renderPurchases() {
  document.getElementById('purchasesList').innerHTML = PURCHASES.map(p => {
    const supplier = SUPPLIERS.find(s => s.id === p.supplierId);
    return `<div class="purchase-card">
      <div class="purchase-header">
        <div><div class="purchase-date">📅 ${p.date}</div><div class="purchase-supplier">👤 ${supplier ? supplier.name : 'بدون مورد'}</div></div>
        <div class="status-badge ${p.remaining > 0 ? 'badge-out' : 'badge-available'}"><span class="dot" style="background:${p.remaining > 0 ? 'var(--out-stock)' : 'var(--in-stock)'}"></span>${p.remaining > 0 ? 'متبقي' : 'خالص'}</div>
      </div>
      <div class="purchase-amounts"><span class="total">الإجمالي: ${fmtMoney(p.total)}</span><span class="remaining">متبقي: ${fmtMoney(p.remaining)}</span></div>
      <div style="font-size:11px;color:var(--text-secondary);margin-top:4px">بنود: ${p.lines.length} | مدفوع: ${fmtMoney(p.paid)}</div>
    </div>`;
  }).reverse().join('');
}

function openAddPurchase() {
  purchaseLines = [];
  const supplierSelect = document.getElementById('purchaseSupplier');
  supplierSelect.innerHTML = '<option value="">بدون مورد</option>' + SUPPLIERS.map(s => `<option value="${s.id}">${s.name}</option>`).join('');
  document.getElementById('purchasePaid').value = '0';
  document.getElementById('purchaseNotes').value = '';
  addPurchaseLine();
  document.getElementById('purchaseModalOverlay').classList.remove('hidden');
}
function closePurchaseModal() { document.getElementById('purchaseModalOverlay').classList.add('hidden'); purchaseLines = []; }

function addPurchaseLine() {
  purchaseLines.push({ itemId: null, qty: 1, costPrice: 0 });
  renderPurchaseLines();
}
function removePurchaseLine(idx) { purchaseLines.splice(idx, 1); renderPurchaseLines(); }
function updatePurchaseLine(idx, field, value) {
  purchaseLines[idx][field] = field === 'itemId' ? (value ? parseInt(value) : null) : parseFloat(value) || 0;
  renderPurchaseLines();
}

function renderPurchaseLines() {
  const container = document.getElementById('purchaseLinesContainer');
  container.innerHTML = purchaseLines.map((line, idx) => {
    const item = ITEMS.find(i => i.id === line.itemId);
    const subtotal = line.qty * line.costPrice;
    return `<div class="purchase-line">
      <div class="purchase-line-row">
        <select onchange="updatePurchaseLine(${idx},'itemId',this.value)">
          <option value="">اختر صنف</option>
          ${ITEMS.map(i => `<option value="${i.id}" ${i.id === line.itemId ? 'selected' : ''}>${i.name}</option>`).join('')}
        </select>
        <input type="number" placeholder="كمية" value="${line.qty}" min="0" oninput="updatePurchaseLine(${idx},'qty',this.value)">
        <input type="number" placeholder="سعر" value="${line.costPrice}" min="0" oninput="updatePurchaseLine(${idx},'costPrice',this.value)">
      </div>
      <div class="purchase-line-sub"><span>الإجمالي الفرعي: ${fmtMoney(subtotal)}</span><button class="purchase-line-del" onclick="removePurchaseLine(${idx})">🗑️</button></div>
    </div>`;
  }).join('');
  const total = purchaseLines.reduce((s, l) => s + l.qty * l.costPrice, 0);
  document.getElementById('purchaseTotal').textContent = fmtMoney(total);
  updatePurchaseRemaining();
}
function updatePurchaseRemaining() {
  const total = purchaseLines.reduce((s, l) => s + l.qty * l.costPrice, 0);
  const paid = parseFloat(document.getElementById('purchasePaid').value) || 0;
  const remaining = total - paid;
  document.getElementById('purchaseRemaining').textContent = fmtMoney(remaining);
}

function savePurchase() {
  const validLines = purchaseLines.filter(l => l.itemId && l.qty > 0);
  if (validLines.length === 0) { showToast('أضف صنفاً واحداً على الأقل'); return; }
  const supplierId = parseInt(document.getElementById('purchaseSupplier').value) || null;
  const lines = validLines.map(l => ({ itemId: l.itemId, qty: l.qty, unit: ITEMS.find(i => i.id === l.itemId)?.unit || 'قطعة', costPrice: l.costPrice, subtotal: l.qty * l.costPrice }));
  const total = lines.reduce((s, l) => s + l.subtotal, 0);
  const paid = parseFloat(document.getElementById('purchasePaid').value) || 0;
  const remaining = total - paid;
  const notes = document.getElementById('purchaseNotes').value.trim();

  const purchaseId = nextPurchaseId++;
  PURCHASES.push({ id: purchaseId, supplierId, date: nowDateStr(), lines, total, paid, remaining, notes });

  // تحديث المخزون + تسجيل حركات وارد
  validLines.forEach(l => {
    const item = ITEMS.find(i => i.id === l.itemId);
    if (item) {
      recordMovement(item.id, 'purchase', l.qty, 'purchase', 'فاتورة شراء #' + purchaseId);
      if (l.costPrice > 0) item.costPrice = l.costPrice;
    }
  });

  // تحديث حساب المورد
  if (supplierId) {
    const s = SUPPLIERS.find(x => x.id === supplierId);
    if (s) {
      s.totalDue += total;
      if (paid > 0) { s.totalPaid += paid; }
      s.balance = s.totalDue - s.totalPaid;
    }
  }

  // تسجيل المدفوع كمصروف
  if (paid > 0) {
    EXPENSES.push({ id: Date.now(), amount: paid, category: 'purchase', desc: 'دفعة فاتورة شراء #' + purchaseId, time: nowTimeStr() });
  }

  saveData();
  showToast('تم حفظ الفاتورة وتحديث المخزون');
  closePurchaseModal();
  renderPurchases(); renderInventory(); renderDashboard(); renderAccounts();
}

// ===== المبيعات =====
function renderSales() {
  const todaySales = SALES.filter(s => s.date === nowDateStr());
  const totalSales = todaySales.reduce((s, x) => s + x.total, 0);
  const totalProfit = todaySales.reduce((s, x) => s + x.profit, 0);
  const totalCost = todaySales.reduce((s, x) => s + x.cost, 0);

  document.getElementById('salesSummary').innerHTML = `
    <div class="label">إجمالي مبيعات اليوم</div>
    <div class="value">${fmtMoney(totalSales)}</div>
    <div class="profit">ربح متوقع: ${fmtMoney(totalProfit)} (تكلفة البضاعة: ${fmtMoney(totalCost)})</div>
  `;
  document.getElementById('salesCount').textContent = todaySales.length;

  document.getElementById('salesList').innerHTML = todaySales.length === 0
    ? '<div class="alert-card" style="background:var(--surface)">لا توجد مبيعات اليوم</div>'
    : todaySales.map(s => {
        const item = ITEMS.find(i => i.id === s.itemId);
        const itemName = item ? item.name : 'صنف محذوف';
        const itemImg = item ? (item.image ? `<img class="item-img-preview" src="${item.image}" style="width:32px;height:32px">` : item.emoji) : '📦';
        return `<div class="sale-item ${s.paymentType === 'credit' ? 'credit' : ''}">
          <div style="font-size:24px">${itemImg}</div>
          <div class="sale-item-info-text">
            <div class="sale-item-name">${itemName}</div>
            <div class="sale-item-sub">${fmtQty(s.qty)} × ${fmtMoney(s.unitPrice)} | ${s.paymentType === 'cash' ? '💵 نقدي' : '🧾 آجل'}${s.customer ? ' | ' + s.customer : ''} | ${s.time}</div>
            <div class="sale-item-profit">ربح: ${fmtMoney(s.profit)}</div>
          </div>
          <div style="text-align:left">
            <div class="sale-item-amount">${fmtMoney(s.total)}</div>
          </div>
        </div>`;
      }).join('');
}

function openNewSale() {
  const select = document.getElementById('saleItem');
  select.innerHTML = '<option value="">اختر صنف</option>' + ITEMS.filter(i => i.status === 'active' && i.balance > 0).map(i => `<option value="${i.id}">${i.emoji} ${i.name} (متاح: ${fmtQty(i.balance)} ${i.unit})</option>`).join('');
  document.getElementById('saleQty').value = '1';
  document.getElementById('salePrice').value = '0';
  document.getElementById('salePaymentType').value = 'cash';
  document.getElementById('saleCustomer').value = '';
  document.getElementById('saleNotes').value = '';
  document.getElementById('saleItemInfo').classList.remove('show');
  document.getElementById('saleItemInfo').innerHTML = '';
  calcSaleTotal();
  document.getElementById('saleModalOverlay').classList.remove('hidden');
}

function closeSaleModal() { document.getElementById('saleModalOverlay').classList.add('hidden'); }

function onSaleItemChange() {
  const id = parseInt(document.getElementById('saleItem').value);
  const item = ITEMS.find(i => i.id === id);
  const infoEl = document.getElementById('saleItemInfo');
  if (!item) {
    infoEl.classList.remove('show');
    infoEl.innerHTML = '';
    return;
  }
  infoEl.classList.add('show');
  infoEl.innerHTML = `المتاح: <strong>${fmtQty(item.balance)} ${item.unit}</strong> | تكلفة الوحدة: <strong>${item.costPrice} ج.م</strong> | السعر المقترح: <strong>${Math.ceil(item.costPrice * 1.3)} ج.م</strong>`;
  // اقتراح سعر بيع = التكلفة × 1.3
  if (!parseFloat(document.getElementById('salePrice').value)) {
    document.getElementById('salePrice').value = Math.ceil(item.costPrice * 1.3);
  }
  calcSaleTotal();
}

function calcSaleTotal() {
  const qty = parseFloat(document.getElementById('saleQty').value) || 0;
  const price = parseFloat(document.getElementById('salePrice').value) || 0;
  const id = parseInt(document.getElementById('saleItem').value);
  const item = ITEMS.find(i => i.id === id);
  const total = qty * price;
  const cost = item ? qty * item.costPrice : 0;
  const profit = total - cost;
  document.getElementById('saleTotal').textContent = fmtMoney(total);
  document.getElementById('saleProfit').textContent = fmtMoney(profit);
  document.getElementById('saleProfit').style.color = profit >= 0 ? 'var(--in-stock)' : 'var(--expense)';
}

function confirmSale() {
  const id = parseInt(document.getElementById('saleItem').value);
  const qty = parseFloat(document.getElementById('saleQty').value);
  const unitPrice = parseFloat(document.getElementById('salePrice').value);
  const paymentType = document.getElementById('salePaymentType').value;
  const customer = document.getElementById('saleCustomer').value.trim();
  const notes = document.getElementById('saleNotes').value.trim();
  if (!id) { showToast('اختر صنف'); return; }
  if (isNaN(qty) || qty <= 0) { showToast('أدخل كمية صحيحة'); return; }
  if (isNaN(unitPrice) || unitPrice < 0) { showToast('أدخل سعر صحيح'); return; }
  const item = ITEMS.find(i => i.id === id);
  if (!item) { showToast('الصنف غير موجود'); return; }
  if (qty > item.balance) { showToast(`الكمية أكبر من المتاح (${fmtQty(item.balance)})`); return; }

  const total = qty * unitPrice;
  const cost = qty * item.costPrice;
  const profit = total - cost;

  // 1. تسجيل البيع
  SALES.unshift({
    id: nextSaleId++, itemId: id, qty, unitPrice, total, cost, profit,
    paymentType, customer, date: nowDateStr(), time: nowTimeStr(), notes,
  });

  // 2. خصم من المخزون
  recordMovement(id, 'withdrawal', qty, 'sale', 'بيع #' + (nextSaleId - 1));

  // 3. إضافة إيراد للحسابات (النقدي فقط)
  if (paymentType === 'cash') {
    REVENUES.push({
      id: Date.now(), amount: total,
      desc: `بيع: ${item.name} (${fmtQty(qty)} ${item.unit})`,
      time: nowTimeStr(),
    });
  }

  saveData();
  showToast(`تم البيع: ${item.name} - ${fmtMoney(total)} (ربح: ${fmtMoney(profit)})`);
  closeSaleModal();
  renderSales(); renderInventory(); renderDashboard(); renderAccounts();
}

// ===== سجل الحركة =====
function setMovementFilter(f, btn) {
  currentMovementFilter = f;
  btn.parentElement.querySelectorAll('.chip').forEach(c => c.classList.remove('active'));
  btn.classList.add('active');
  renderMovementsLog();
}

function renderMovementLogItem(m) {
  const item = ITEMS.find(i => i.id === m.itemId);
  const itemName = item ? item.name : 'صنف محذوف';
  const typeInfo = MOVEMENT_TYPES[m.type] || { label: m.type, inflow: true };
  const typeCls = m.isReversed ? 'reversed' : (typeInfo.inflow ? 'inflow' : 'outflow');
  return `<div class="movement-log-item">
    <div class="mlog-header">
      <div class="mlog-item-name">${item ? item.emoji : ''} ${itemName}</div>
      <span class="mlog-type ${typeCls}">${typeInfo.label}${m.isReversed ? ' (ملغاة)' : ''}</span>
    </div>
    <div class="mlog-balance">الكمية: ${fmtQty(m.qty)} | الرصيد: ${fmtQty(m.balanceBefore)} ← ${fmtQty(m.balanceAfter)}</div>
    <div class="mlog-time">📅 ${m.date} 🕐 ${m.time} ${m.notes ? '| ' + m.notes : ''}</div>
    ${!m.isReversed ? `<div class="mlog-actions"><button class="mlog-reverse-btn" onclick="reverseMovement(${m.id})">↩ إلغاء الحركة</button></div>` : ''}
  </div>`;
}

function renderMovementsLog() {
  let movements = MOVEMENTS;
  if (currentMovementFilter !== 'all') {
    movements = movements.filter(m => m.type === currentMovementFilter);
  }
  document.getElementById('movementsLogList').innerHTML = movements.length === 0
    ? '<div class="alert-card" style="background:var(--surface)">لا توجد حركات</div>'
    : movements.map(renderMovementLogItem).join('');
}

function reverseMovement(id) {
  const m = MOVEMENTS.find(x => x.id === id);
  if (!m) return;
  if (m.isReversed) { showToast('الحركة ملغاة بالفعل'); return; }
  if (!confirm('هل تريد إلغاء هذه الحركة؟\nسيتم إنشاء حركة عكسية.')) return;
  const item = ITEMS.find(i => i.id === m.itemId);
  if (!item) { showToast('الصنف غير موجود'); return; }
  const reverseDelta = MOVEMENT_TYPES[m.type].inflow ? -m.qty : m.qty;
  const newBalance = Math.max(0, item.balance + reverseDelta);
  MOVEMENTS.unshift({
    id: nextMovementId++,
    itemId: m.itemId,
    type: 'reversal',
    qty: m.qty,
    balanceBefore: item.balance,
    balanceAfter: newBalance,
    date: nowDateStr(),
    time: nowTimeStr(),
    source: 'reversal',
    isReversed: false,
    notes: 'إلغاء الحركة #' + m.id,
  });
  item.balance = newBalance;
  m.isReversed = true;
  saveData();
  showToast('تم إلغاء الحركة');
  renderMovementsLog();
  if (currentDetailItemId === item.id) openItemDetail(item.id);
  renderInventory(); renderDashboard(); renderRestock();
}

// ===== التقارير =====
function setReportPeriod(p, btn) {
  currentReportPeriod = p;
  btn.parentElement.querySelectorAll('.chip').forEach(c => c.classList.remove('active'));
  btn.classList.add('active');
  renderReports();
}

function renderReports() {
  // رسم بياني: آخر 7 أيام
  const days = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(Date.now() - i * 86400000);
    const dateStr = d.toISOString().slice(0, 10);
    let rev = 0, exp = 0;
    if (i === 0) { rev = REVENUES.reduce((s, r) => s + r.amount, 0); exp = EXPENSES.reduce((s, e) => s + e.amount, 0); }
    const hist = HISTORY.find(h => h.date === dateStr);
    if (hist) { rev = hist.rev; exp = hist.exp; }
    days.push({ label: d.toLocaleDateString('ar-EG', { weekday: 'short' }), rev, exp });
  }
  const maxVal = Math.max(...days.flatMap(d => [d.rev, d.exp]), 100);
  document.getElementById('chartContainer').innerHTML = days.map(d => `
    <div class="chart-bar-group">
      <div class="chart-bars">
        <div class="chart-bar rev" style="height:${(d.rev / maxVal) * 140}px" title="إيراد: ${fmtMoney(d.rev)}"></div>
        <div class="chart-bar exp" style="height:${(d.exp / maxVal) * 140}px" title="مصروف: ${fmtMoney(d.exp)}"></div>
      </div>
      <div class="chart-label">${d.label}</div>
    </div>
  `).join('');

  // إحصائيات
  const activeItems = ITEMS.filter(i => i.status === 'active');
  const totalQty = activeItems.reduce((s, i) => s + i.balance, 0);
  const invValue = activeItems.reduce((s, i) => s + i.balance * i.costPrice, 0);
  const lowItems = activeItems.filter(i => i.balance > 0 && i.balance <= i.minThreshold);
  const outItems = activeItems.filter(i => i.balance <= 0);
  document.getElementById('reportStatsGrid').innerHTML = `
    <div class="stat-card stat-active"><div class="stat-value">${activeItems.length}</div><div class="stat-label">أصناف نشطة</div></div>
    <div class="stat-card stat-qty"><div class="stat-value">${fmtNumber(totalQty)}</div><div class="stat-label">إجمالي الكميات</div></div>
    <div class="stat-card stat-revenue"><div class="stat-value">${fmtMoney(invValue)}</div><div class="stat-label">قيمة المخزون</div></div>
    <div class="stat-card stat-low"><div class="stat-value">${lowItems.length}</div><div class="stat-label">ناقص</div></div>
  `;

  // أكثر 10 حركة
  const topMoving = activeItems.sort((a, b) => b.withdrawalCount - a.withdrawalCount).slice(0, 10);
  document.getElementById('topMovingReport').innerHTML = topMoving.map((i, idx) => {
    const rankCls = idx === 0 ? 'gold' : idx === 1 ? 'silver' : idx === 2 ? 'bronze' : '';
    return `<div class="top-moving-item"><div class="rank-badge ${rankCls}">${idx + 1}</div><div style="flex:1"><div style="font-weight:700;font-size:14px">${i.emoji} ${i.name}</div><div style="font-size:11px;color:var(--text-secondary)">${i.withdrawalCount} سحبة</div></div></div>`;
  }).join('');

  // الأصناف الراكدة
  const idleItems = activeItems.filter(i => i.lastMovementDays >= 30).sort((a, b) => a.lastMovementDays - b.lastMovementDays);
  document.getElementById('idleReport').innerHTML = idleItems.length === 0
    ? '<div class="alert-card" style="background:var(--surface)">لا توجد أصناف راكدة</div>'
    : idleItems.map(i => `<div class="top-moving-item"><div class="rank-badge" style="background:var(--stopped)">⏸</div><div style="flex:1"><div style="font-weight:700;font-size:14px">${i.emoji} ${i.name}</div><div style="font-size:11px;color:var(--text-secondary)">راكد منذ ${i.lastMovementDays >= 9999 ? 'بدون حركة' : i.lastMovementDays + ' يوم'}</div></div></div>`).join('');
}

// ===== النسخ الاحتياطي والتصدير =====
function downloadFile(filename, content, type = 'text/plain') {
  // نسخة الـ APK: حفظ الملف في مجلد التنزيلات عبر جسر الأندرويد
  // (الـ Blob مش بينزل جوا WebView فبنبوت الجسر LuluAndroid.save)
  if (window.LuluAndroid && window.LuluAndroid.save) {
    window.LuluAndroid.save(filename, btoa(unescape(encodeURIComponent(String(content)))));
    return;
  }
  const blob = new Blob([content], { type: type + ';charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function exportJSON() {
  const data = {
    meta: { app: 'إدارة وتوجيه المحل', version: '1.1.0', date: new Date().toISOString() },
    items: ITEMS,
    suppliers: SUPPLIERS,
    purchases: PURCHASES,
    movements: MOVEMENTS,
    revenues: REVENUES,
    expenses: EXPENSES,
    sales: SALES,
    counters: { nextMovementId, nextSaleId, nextSupplierId, nextPurchaseId },
  };
  downloadFile('lulu_backup_' + nowDateStr() + '.json', JSON.stringify(data, null, 2), 'application/json');
  showToast('تم تحميل النسخة الاحتياطية');
}

function importJSON() {
  document.getElementById('importFileInput').click();
}

function handleImportFile(event) {
  const file = event.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (e) => {
    try {
      const data = JSON.parse(e.target.result);
      if (!confirm('سيتم استبدال كل البيانات الحالية بالنسخة الاحتياطية. متابعة؟')) return;
      if (data.items) ITEMS = data.items;
      if (data.suppliers) SUPPLIERS = data.suppliers;
      if (data.purchases) PURCHASES = data.purchases;
      if (data.movements) MOVEMENTS = data.movements;
      if (data.revenues) REVENUES = data.revenues;
      if (data.expenses) EXPENSES = data.expenses;
      if (data.sales) SALES = data.sales;
      if (data.counters) {
        nextMovementId = data.counters.nextMovementId || 1;
        nextSaleId = data.counters.nextSaleId || 1;
        nextSupplierId = data.counters.nextSupplierId || 1;
        nextPurchaseId = data.counters.nextPurchaseId || 1;
      }
      saveData();
      showToast('تمت الاستعادة بنجاح');
      renderDashboard(); renderInventory(); renderRestock(); renderAccounts(); renderSuppliers(); renderPurchases(); renderSales();
    } catch (err) {
      showToast('ملف غير صالح');
    }
  };
  reader.readAsText(file);
  event.target.value = '';
}

function exportCSV(type) {
  let csv = '', filename = '';
  const BOM = '\uFEFF';
  if (type === 'items') {
    csv = 'الاسم,التصنيف,الوحدة,الرصيد,الحد الأدنى,المستهدف,سعر التكلفة,الحالة,عدد السحب\n';
    ITEMS.forEach(i => { csv += `${i.name},${getCategoryLabel(i.category)},${i.unit},${i.balance},${i.minThreshold},${i.targetQty},${i.costPrice},${i.status === 'active' ? 'شغال' : 'متوقف'},${i.withdrawalCount}\n`; });
    filename = 'items_' + nowDateStr() + '.csv';
  } else if (type === 'movements') {
    csv = 'التاريخ,الساعة,الصنف,النوع,الكمية,قبل,بعد,المصدر,ملاحظات\n';
    MOVEMENTS.forEach(m => {
      const item = ITEMS.find(i => i.id === m.itemId);
      const tInfo = MOVEMENT_TYPES[m.type] || { label: m.type };
      csv += `${m.date},${m.time},${item ? item.name : 'محذوف'},${tInfo.label},${m.qty},${m.balanceBefore},${m.balanceAfter},${m.source},${m.notes || ''}\n`;
    });
    filename = 'movements_' + nowDateStr() + '.csv';
  } else if (type === 'accounts') {
    csv = 'التاريخ,الإيرادات,المصروفات,الصافي\n';
    HISTORY.forEach(h => { csv += `${h.date},${h.rev},${h.exp},${h.net}\n`; });
    const todayRev = REVENUES.reduce((s, r) => s + r.amount, 0);
    const todayExp = EXPENSES.reduce((s, e) => s + e.amount, 0);
    csv += `${nowDateStr()},${todayRev},${todayExp},${todayRev - todayExp}\n`;
    filename = 'accounts_' + nowDateStr() + '.csv';
  } else if (type === 'suppliers') {
    csv = 'الاسم,الهاتف,العنوان,مستحق,مدفوع,الرصيد\n';
    SUPPLIERS.forEach(s => { csv += `${s.name},${s.phone || ''},${s.address || ''},${s.totalDue},${s.totalPaid},${s.balance}\n`; });
    filename = 'suppliers_' + nowDateStr() + '.csv';
  }
  downloadFile(filename, BOM + csv, 'text/csv');
  showToast('تم تحميل ملف CSV');
}

// ===== تحديث كامل =====
function refreshAll() { renderDashboard(); renderInventory(); renderRestock(); renderAccounts(); showToast('تم التحديث'); }


// ===== تسجيل الدخول + إعداد المحل =====
function loadUserSession() {
  const u = localStorage.getItem('currentUser');
  const s = localStorage.getItem('storeProfile');
  if (u) currentUser = JSON.parse(u);
  if (s) storeProfile = JSON.parse(s);
}

function saveUserSession() {
  if (currentUser) localStorage.setItem('currentUser', JSON.stringify(currentUser));
  else localStorage.removeItem('currentUser');
  if (storeProfile) localStorage.setItem('storeProfile', JSON.stringify(storeProfile));
}

function isMobile() {
  return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent) || window.innerWidth < 768;
}

// كشف التشغيل كتطبيق مثبت (PWA)
function isStandalone() {
  return window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
}

// كشف التشغيل من داخل تطبيق الأندرويد (الغلاف LuluStoreApp)
function isApkApp() {
  return /LuluStoreApp/i.test(navigator.userAgent);
}

// تحديد الشاشة الأولى المناسبة
function initApp() {
  loadUserSession();
  // مسح المفتاح القديم عمداً: النسخ القديمة (1.2.0) كانت تكتب appInstalled=1
  // فكانت الأجهزة القديمة (خاصة الموبايل) بتتخطى صفحة التنزيل وبتفتح التطبيق مباشرة
  localStorage.removeItem('appInstalled');
  // نسخة الـ APK (غلاف أندرويد): بتفتح أحدث نسخة من الويب مباشرة → اعتبر التنزيل تم
  // أو لو شغال كتطبيق مثبت (PWA من الشاشة الرئيسية)
  if (isApkApp() || isStandalone()) localStorage.setItem('appDownloaded_v2', '1');
  // عند أول فتح في standalone mode (تثبيت جديد للـ PWA):
  // مسح currentUser و storeProfile من زيارة سابقة للموقع لإجبار تسجيل دخول جديد
  // هذا يضمن أن المستخدم يجب أن يسجل دخول عند فتح التطبيق المثبّت لأول مرة
  const _standalone = isApkApp() || isStandalone();
  if (_standalone && localStorage.getItem('standaloneFirstLaunch_v1') !== '1') {
    localStorage.removeItem('currentUser');
    localStorage.removeItem('storeProfile');
    localStorage.setItem('standaloneFirstLaunch_v1', '1');
    currentUser = null;
    storeProfile = null;
  }
  // خطوة التنزيل الإجبارية: المستخدم ينزّل التطبيق أولاً
  // مفتاح جديد (appDownloaded_v2) عمداً — النسخ القديمة عمرها ما كتبته فالموبايل هيشوف صفحة التنزيل
  if (localStorage.getItem('appDownloaded_v2') !== '1') {
    showDownloadScreen();
    return;
  }
  // إذا لم يسجل دخول → شاشة تسجيل الدخول
  if (!currentUser) {
    showAuthScreen();
    return;
  }
  // إذا سجل دخول ولم يُعد المحل → شاشة إعداد المحل
  if (!storeProfile) {
    showSetupScreen();
    return;
  }
  // افتح التطبيق مباشرة
  showScreen('dashboard');
}

// شاشة تنزيل التطبيق
function showDownloadScreen() {
  document.querySelectorAll('.screen').forEach(s => s.classList.add('hidden'));
  document.getElementById('screen-download').classList.remove('hidden');
  // رابط APK: على دومين الموقع الرسمي نستخدم نسخة الدومين نفسه (أسرع)، وغير ذلك نسخة GitHub Releases
  const apkBtn = document.getElementById('apkDownloadBtn');
  if (apkBtn) {
    apkBtn.href = apkDownloadUrl();
  }
  // لو مفيش دعم تثبيت تلقائي في المتصفح → اعرض تعليمات التثبيت اليدوي
  setTimeout(() => {
    if (!deferredPWAInstall) {
      const hint = document.getElementById('installHint');
      if (hint) hint.style.display = 'block';
    }
  }, 1200);
}

// رابط تنزيل ملف الـ APK
function apkDownloadUrl() {
  const onOptiDomain = location.hostname.includes('optigroup') || location.hostname.includes('opti-group');
  return onOptiDomain
    ? '/mokhazny.apk'
    : 'https://github.com/mohamedelnoss89/lulu-islamic-app/releases/download/apk-latest/mokhazny.apk';
}

// المتابعة بدون تثبيت (للمتصفحات غير الداعمة)
function skipInstall() {
  localStorage.setItem('appDownloaded_v2', '1');
  initApp();
}

function showAuthScreen() {
  userDataImage = null;
  document.getElementById('authImagePreview').src = '';
  document.getElementById('authImagePreview').style.display = 'none';
  document.getElementById('authImagePlaceholder').style.display = 'flex';
  document.getElementById('loginEmail').value = '';
  document.getElementById('loginPassword').value = '';
  document.getElementById('regName').value = '';
  document.getElementById('regEmail').value = '';
  document.getElementById('regPassword').value = '';
  document.getElementById('regPhone').value = '';
  switchAuthTab('login');
  document.querySelectorAll('.screen').forEach(s => s.classList.add('hidden'));
  document.getElementById('screen-auth').classList.remove('hidden');
}

function handleAuthImageUpload(event) {
  const file = event.target.files[0];
  if (!file) return;
  if (!file.type.startsWith('image/')) { showToast('اختر ملف صورة'); return; }
  if (file.size > 2 * 1024 * 1024) { showToast('الصورة كبيرة - حد أقصى 2 ميجا'); return; }
  const reader = new FileReader();
  reader.onload = (e) => {
    userDataImage = e.target.result;
    const img = document.getElementById('authImagePreview');
    img.src = userDataImage;
    img.style.display = 'block';
    document.getElementById('authImagePlaceholder').style.display = 'none';
  };
  reader.readAsDataURL(file);
}

// ===== حسابات المستخدمين المسجلين =====
function getRegisteredUsers() {
  try { return JSON.parse(localStorage.getItem('lulu_users')) || []; } catch (e) { return []; }
}
function saveRegisteredUsers(users) { localStorage.setItem('lulu_users', JSON.stringify(users)); }

function switchAuthTab(mode) {
  document.getElementById('authLoginForm').classList.toggle('hidden', mode !== 'login');
  document.getElementById('authRegisterForm').classList.toggle('hidden', mode !== 'register');
  document.getElementById('tab-login').classList.toggle('active', mode === 'login');
  document.getElementById('tab-register').classList.toggle('active', mode === 'register');
}

function doLogin() {
  const email = document.getElementById('loginEmail').value.trim().toLowerCase();
  const password = document.getElementById('loginPassword').value;
  if (!email) { showToast('أدخل البريد الإلكتروني'); return; }
  if (!password) { showToast('أدخل كلمة السر'); return; }
  const users = getRegisteredUsers();
  const user = users.find(u => (u.email || '').toLowerCase() === email);
  if (!user || user.password !== password) { showToast('البريد الإلكتروني أو كلمة السر غير صحيحة'); return; }
  currentUser = { name: user.name, email: user.email, phone: user.phone || '', image: user.image || '', loginTime: new Date().toISOString() };
  saveUserSession();
  showToast('مرحباً ' + user.name);
  initApp();
}

// تسجيل حساب جديد بالبيانات (الاسم والإيميل وكلمة السر ورقم الهاتف)
function doRegister() {
  const name = document.getElementById('regName').value.trim();
  const email = document.getElementById('regEmail').value.trim().toLowerCase();
  const password = document.getElementById('regPassword').value;
  const phone = document.getElementById('regPhone').value.trim();
  if (!name) { showToast('أدخل الاسم'); return; }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { showToast('أدخل بريد إلكتروني صحيح'); return; }
  if (!password || password.length < 4) { showToast('كلمة السر: 4 حروف على الأقل'); return; }
  if (!phone) { showToast('أدخل رقم الهاتف'); return; }
  const users = getRegisteredUsers();
  if (users.some(u => (u.email || '').toLowerCase() === email)) { showToast('البريد الإلكتروني مسجل بالفعل - سجل دخول'); return; }
  users.push({ name, email, password, phone, image: userDataImage || '', createdAt: new Date().toISOString() });
  saveRegisteredUsers(users);
  currentUser = { name, email, phone, image: userDataImage || '', loginTime: new Date().toISOString() };
  saveUserSession();
  showToast('تم إنشاء الحساب: ' + name);
  initApp();
}

// ===== الدخول بحساب جوجل (Gmail) =====
const GOOGLE_CLIENT_ID = '293478835401-st2pbm3p3o7cags595b6u6mug9oj7r9j.apps.googleusercontent.com';
let googleRetries = 0;
function initGoogleSignIn() {
  if (window.google && window.google.accounts && window.google.accounts.id) {
    try {
      google.accounts.id.initialize({ client_id: GOOGLE_CLIENT_ID, callback: handleGoogleCredential });
      google.accounts.id.renderButton(document.getElementById('googleBtn'), { theme: 'outline', size: 'large', shape: 'pill', text: 'continue_with', locale: 'ar', width: 280 });
    } catch (e) { console.error('خطأ تشغيل تسجيل الدخول بجوجل:', e); }
  } else if (googleRetries < 10) {
    googleRetries++;
    setTimeout(initGoogleSignIn, 500);
  }
}

function handleGoogleCredential(response) {
  try {
    const payload = JSON.parse(atob(response.credential.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')));
    const email = (payload.email || '').toLowerCase();
    if (!email) { showToast('فشل تسجيل الدخول بجوجل'); return; }
    const users = getRegisteredUsers();
    let user = users.find(u => (u.email || '').toLowerCase() === email);
    if (!user) {
      user = { name: payload.name || email.split('@')[0], email, password: '', phone: payload.phone_number || '', image: payload.picture || '', createdAt: new Date().toISOString() };
      users.push(user);
      saveRegisteredUsers(users);
    }
    currentUser = { name: user.name, email: user.email, phone: user.phone || '', image: user.image || '', loginTime: new Date().toISOString() };
    saveUserSession();
    showToast('مرحباً ' + user.name);
    initApp();
  } catch (e) {
    showToast('فشل تسجيل الدخول بجوجل');
  }
}

function showSetupScreen() {
  storeImage = null;
  document.getElementById('setupImagePreview').src = '';
  document.getElementById('setupImagePreview').style.display = 'none';
  document.getElementById('setupImagePlaceholder').style.display = 'flex';
  document.getElementById('setupStoreName').value = '';
  document.getElementById('setupBusinessType').value = '';
  document.querySelectorAll('.screen').forEach(s => s.classList.add('hidden'));
  document.getElementById('screen-setup').classList.remove('hidden');
}

function handleSetupImageUpload(event) {
  const file = event.target.files[0];
  if (!file) return;
  if (!file.type.startsWith('image/')) { showToast('اختر ملف صورة'); return; }
  if (file.size > 2 * 1024 * 1024) { showToast('الصورة كبيرة'); return; }
  const reader = new FileReader();
  reader.onload = (e) => {
    storeImage = e.target.result;
    const img = document.getElementById('setupImagePreview');
    img.src = storeImage;
    img.style.display = 'block';
    document.getElementById('setupImagePlaceholder').style.display = 'none';
  };
  reader.readAsDataURL(file);
}

function completeSetup() {
  const name = document.getElementById('setupStoreName').value.trim();
  if (!name) { showToast('أدخل اسم المحل'); return; }
  const businessType = document.getElementById('setupBusinessType').value;
  if (!businessType) { showToast('اختر نوع التجارة'); return; }
  const currency = document.getElementById('setupCurrency').value;
  storeProfile = { name, businessType, image: storeImage, currency, createdAt: new Date().toISOString() };
  saveUserSession();
  showToast('تم إعداد المحل: ' + name);
  // تحديث اسم المحل في كل الإعدادات
  updateStoreNameEverywhere();
  showScreen('dashboard');
}

function updateStoreNameEverywhere() {
  if (!storeProfile) return;
  // تحديث عنوان التطبيق
  document.querySelectorAll('.appbar-title').forEach(el => {
    if (el.textContent === 'إدارة وتوجيه المحل') {
      // لا نغير الشاشات الفرعية
    }
  });
  // تحديث اسم المحل في الإعدادات
  const storeNameInput = document.getElementById('setStoreName');
  if (storeNameInput) storeNameInput.value = storeProfile.name;
}

// ===== عرض وحفظ بيانات المحل في الإعدادات =====
// ===== بيانات العميل =====
function fillProfile() {
  const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v || '—'; };
  set('profileName', currentUser && currentUser.name);
  set('profileEmail', currentUser && currentUser.email);
  set('profilePhone', currentUser && currentUser.phone);
  const img = document.getElementById('profileAvatar');
  const icon = document.getElementById('profileIcon');
  if (img && icon) {
    if (currentUser && currentUser.image) { img.src = currentUser.image; img.style.display = 'block'; icon.style.display = 'none'; }
    else { img.style.display = 'none'; icon.style.display = 'flex'; }
  }
}

function editProfile() {
  if (!currentUser) return;
  const newName = prompt('اسم المستخدم:', currentUser.name || '');
  if (newName === null) return;
  const newPhone = prompt('رقم الهاتف:', currentUser.phone || '');
  if (newPhone === null) return;
  currentUser.name = newName.trim() || currentUser.name;
  currentUser.phone = newPhone.trim();
  const users = getRegisteredUsers();
  const idx = users.findIndex(u => (u.email || '').toLowerCase() === (currentUser.email || '').toLowerCase());
  if (idx > -1) { users[idx].name = currentUser.name; users[idx].phone = currentUser.phone; saveRegisteredUsers(users); }
  saveUserSession();
  fillProfile();
  showToast('تم تحديث البيانات');
}

function renderSettings() {
  fillProfile();
  if (storeProfile) {
    const nameEl = document.getElementById('setStoreName');
    const curEl = document.getElementById('setCurrency');
    const btEl = document.getElementById('setBusinessType');
    if (nameEl) nameEl.value = storeProfile.name || '';
    if (curEl) curEl.value = storeProfile.currency || 'ج.م';
    if (btEl) btEl.value = storeProfile.businessType || '';
  }
}
function saveStoreSettings() {
  if (!storeProfile) storeProfile = {};
  const nameEl = document.getElementById('setStoreName');
  const curEl = document.getElementById('setCurrency');
  const btEl = document.getElementById('setBusinessType');
  if (nameEl && nameEl.value.trim()) storeProfile.name = nameEl.value.trim();
  if (curEl) storeProfile.currency = curEl.value;
  if (btEl && btEl.value) storeProfile.businessType = btEl.value;
  saveUserSession();
  showToast('تم حفظ بيانات المحل');
}

function logout() {
  if (!confirm('هل تريد تسجيل الخروج؟')) return;
  currentUser = null;
  saveUserSession();
  showToast('تم تسجيل الخروج');
  showAuthScreen();
}

function downloadApp() {
  if (deferredPWAInstall) {
    deferredPWAInstall.prompt();
    deferredPWAInstall.userChoice.then((choice) => {
      if (choice.outcome === 'accepted') {
        showToast('تم التثبيت بنجاح');
        localStorage.setItem('appDownloaded_v2', '1');
        initApp();
      }
      deferredPWAInstall = null;
    });
  } else {
    const hint = document.getElementById('installHint');
    if (hint) hint.style.display = 'block';
    showToast('من قائمة المتصفح اختر "إضافة إلى الشاشة الرئيسية"');
  }
}

// ===== التهيئة =====
document.addEventListener('DOMContentLoaded', () => {
  loadData();
  seedMovements();
  loadTheme();
  registerSW();
  renderPinKeypad();
  renderDashboard();
  renderFilters();
  renderInventory();
  renderRestock();
  renderAccounts();
  renderSales();
  initGoogleSignIn();
  // بدء التطبيق من الشاشة المناسبة
  initApp();

  document.getElementById('searchInput').addEventListener('input', (e) => { currentSearch = e.target.value; renderInventory(); });
  document.getElementById('modalAmount').addEventListener('keypress', (e) => { if (e.key === 'Enter') document.getElementById('modalDesc').focus(); });
  document.getElementById('modalDesc').addEventListener('keypress', (e) => { if (e.key === 'Enter') confirmModal(); });
  document.getElementById('itemName').addEventListener('keypress', (e) => { if (e.key === 'Enter') { e.preventDefault(); document.getElementById('itemBalance').focus(); } });
  ['itemBalance','itemMin','itemTarget','itemCost','itemNotes'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.addEventListener('keypress', (e) => { if (e.key === 'Enter') { e.preventDefault(); saveItemFromModal(); } });
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { closeModal(); closeItemModal(); closeSupplierModal(); closePaymentModal(); closeDebtModal(); closePurchaseModal(); closeStocktakeModal(); }
  });
});
