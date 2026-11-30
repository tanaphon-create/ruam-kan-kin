/**
 * ร่วมกันกิน (Ruam Kan Kin) — เวอร์ชันเข้าใจง่าย ตั้งค่าครบ เลือกคนจ่ายและคนกินชัดเจน
 */

const STORAGE_KEY = 'ruam_kan_kin_easy_v2';
const SAVED_BILLS_KEY = 'ruam_kan_kin_saved_bills_v2';

const BASE_CATEGORIES = [
  {
    id: 'beer',
    name: 'เบียร์ & เหล้า',
    short: 'เบียร์/เหล้า',
    emoji: '🍺',
    img: './public/images/cat-beer.jpg',
    color: '#f08000',
    soft: '#fff1cc',
    isAlcohol: true,
  },
  {
    id: 'food',
    name: 'อาหาร & กับแกล้ม',
    short: 'อาหาร',
    emoji: '🍢',
    img: './public/images/cat-food.jpg',
    color: '#ff595e',
    soft: '#ffe5e6',
    isAlcohol: false,
  },
  {
    id: 'mixer',
    name: 'น้ำแข็ง / โซดา / น้ำ',
    short: 'น้ำ/มิกเซอร์',
    emoji: '🧊',
    img: './public/images/cat-mixer.jpg',
    color: '#06b6d4',
    soft: '#dff7fc',
    isAlcohol: false,
  },
  {
    id: 'special',
    name: 'เมนูเฉพาะคนกิน',
    short: 'เมนูเฉพาะ',
    emoji: '🥩',
    img: './public/images/cat-special.jpg',
    color: '#e63946',
    soft: '#ffe0e6',
    isAlcohol: false,
  },
  {
    id: 'other',
    name: 'ค่าห้อง / อื่นๆ',
    short: 'อื่นๆ',
    emoji: '🎤',
    img: './public/images/cat-other.jpg',
    color: '#8338ec',
    soft: '#efe3ff',
    isAlcohol: false,
  },
];

const QUICK_PRESETS = [
  { label: '🍺 เบียร์ทาวเวอร์', name: 'เบียร์สด 1 ทาวเวอร์', category: 'beer', price: 690 },
  { label: '🍻 เบียร์ 3 ขวด', name: 'เบียร์โปร 3 ขวด', category: 'beer', price: 299 },
  { label: '🥃 เหล้า 1 แบน', name: 'เหล้า 1 แบน', category: 'beer', price: 380 },
  { label: '🧊 น้ำแข็ง + โซดา', name: 'น้ำแข็ง + โซดา', category: 'mixer', price: 180 },
  { label: '🥤 น้ำอัดลม / น้ำเปล่า', name: 'โค้ก + น้ำเปล่า', category: 'mixer', price: 100 },
  { label: '🍗 กับแกล้มรวม', name: 'เอ็นไก่ทอด + เฟรนช์ฟรายส์', category: 'food', price: 240 },
  { label: '🐷 หมูทอด + ยำ', name: 'หมูสามชั้นทอด + ยำวุ้นเส้น', category: 'food', price: 280 },
  { label: '🥩 เนื้อย่าง', name: 'เนื้อย่างจิ้มแจ่ว (เฉพาะคนกินเนื้อ)', category: 'special', price: 320 },
  { label: '🎤 ค่าห้องคาราโอเกะ', name: 'ค่าห้องคาราโอเกะ', category: 'other', price: 500 },
];

const AVATAR_POOL = [
  { emoji: '🍻', color: '#f08000' },
  { emoji: '🎸', color: '#ff595e' },
  { emoji: '🥤', color: '#06b6d4' },
  { emoji: '🦁', color: '#8338ec' },
  { emoji: '💃', color: '#ec4899' },
  { emoji: '🐯', color: '#10b981' },
  { emoji: '🤠', color: '#eab308' },
  { emoji: '🦊', color: '#f97316' },
  { emoji: '🐼', color: '#2563eb' },
  { emoji: '🐸', color: '#14b8a6' },
];

function defaultSettings() {
  return {
    defaultPayerId: '',
    priceMode: 'total', // 'total' | 'unit'
    splitMode: 'equal', // 'equal' | 'shares'
    roundingMode: 'none', // 'none' | 'ceil1' | 'ceil5' | 'ceil10'
    serviceEnable: false,
    serviceRate: 10,
    vatEnable: false,
    vatRate: 7,
    discountVal: 0,
    discountType: 'baht', // 'baht' | 'percent'
    mobileLayout: 'steps', // 'steps' | 'all'
    fontScale: 'normal', // 'normal' | 'large'
    customCategories: [],
  };
}

function uid(prefix = 'id') {
  return `${prefix}_${Math.random().toString(36).slice(2, 8)}_${Date.now().toString(36)}`;
}

function createDemoState() {
  return {
    partyTitle: 'ศุกร์หรรษา ร้านชิลล์ริมน้ำ 🍻',
    promptPay: '089-123-4567 (พร้อมเพย์ ต้น)',
    settings: {
      ...defaultSettings(),
      defaultPayerId: 'm_ton',
    },
    members: [
      { id: 'm_ton', name: 'ต้น', emoji: '🍻', color: '#f08000', drinksAlcohol: true },
      { id: 'm_boy', name: 'บอย', emoji: '🎸', color: '#ff595e', drinksAlcohol: true },
      { id: 'm_ploy', name: 'พลอย', emoji: '🥤', color: '#06b6d4', drinksAlcohol: false },
      { id: 'm_new', name: 'นิว', emoji: '🦁', color: '#8338ec', drinksAlcohol: true },
    ],
    items: [
      {
        id: 'i_1',
        name: 'เบียร์สด 1 ทาวเวอร์',
        detail: 'พลอยไม่ดื่มเบียร์ เลยไม่ต้องหารรายการนี้',
        category: 'beer',
        unitPrice: 690,
        qty: 1,
        payerId: 'm_ton',
        consumerIds: ['m_ton', 'm_boy', 'm_new'],
        shares: { m_ton: 1, m_boy: 1, m_new: 1 },
      },
      {
        id: 'i_2',
        name: 'กับแกล้มชุดใหญ่ (ไก่ทอด + หมูทอด + ยำ)',
        detail: 'กินด้วยกันทุกคน',
        category: 'food',
        unitPrice: 480,
        qty: 1,
        payerId: 'm_ton',
        consumerIds: ['m_ton', 'm_boy', 'm_ploy', 'm_new'],
        shares: { m_ton: 1, m_boy: 1, m_ploy: 1, m_new: 1 },
      },
      {
        id: 'i_3',
        name: 'น้ำแข็ง + โซดา + โค้กเหยือก',
        detail: 'บอยจ่ายค่าเครื่องดื่มมิกเซอร์ไปก่อน',
        category: 'mixer',
        unitPrice: 240,
        qty: 1,
        payerId: 'm_boy',
        consumerIds: ['m_ton', 'm_boy', 'm_ploy', 'm_new'],
        shares: { m_ton: 1, m_boy: 1, m_ploy: 1, m_new: 1 },
      },
      {
        id: 'i_4',
        name: 'เนื้อย่างกระทะร้อน',
        detail: 'นิวไม่กินเนื้อ เลยติ๊กออก',
        category: 'special',
        unitPrice: 300,
        qty: 1,
        payerId: 'm_ton',
        consumerIds: ['m_ton', 'm_boy', 'm_ploy'],
        shares: { m_ton: 1, m_boy: 1, m_ploy: 1 },
      },
    ],
  };
}

function createBlankState() {
  return {
    partyTitle: '',
    promptPay: '',
    settings: defaultSettings(),
    members: [
      { id: uid('m'), name: 'เพื่อน 1', emoji: '🍻', color: '#f08000', drinksAlcohol: true },
      { id: uid('m'), name: 'เพื่อน 2', emoji: '🥤', color: '#06b6d4', drinksAlcohol: false },
    ],
    items: [],
  };
}

let state = createDemoState();

let uiState = {
  activeStep: 'items', // 'people' | 'items' | 'summary'
  selectedCategoryInForm: 'beer',
  selectedPayerInForm: '',
  selectedConsumerIdsInForm: [],
  formShares: {},
  activeCategoryFilter: 'all',
  expandedPersonIds: new Set(),
};

function ensureStateIntegrity() {
  if (!state.settings) {
    state.settings = defaultSettings();
  } else {
    state.settings = { ...defaultSettings(), ...state.settings };
  }
  if (!Array.isArray(state.settings.customCategories)) {
    state.settings.customCategories = [];
  }
  state.members = (state.members || []).map((m, idx) => ({
    id: m.id || uid('m'),
    name: m.name || `เพื่อน ${idx + 1}`,
    emoji: m.emoji || AVATAR_POOL[idx % AVATAR_POOL.length].emoji,
    color: m.color || AVATAR_POOL[idx % AVATAR_POOL.length].color,
    drinksAlcohol: m.drinksAlcohol !== undefined ? !!m.drinksAlcohol : true,
  }));
  state.items = (state.items || []).map((it) => ({
    ...it,
    qty: Math.max(1, Number(it.qty) || 1),
    unitPrice: Number(it.unitPrice) || 0,
    payerId: it.payerId || '',
    consumerIds: Array.isArray(it.consumerIds) ? it.consumerIds : [],
    shares: it.shares && typeof it.shares === 'object' ? it.shares : {},
  }));
}

function getAllCategories() {
  return [...BASE_CATEGORIES, ...(state.settings?.customCategories || [])];
}

function getCategory(catId) {
  const all = getAllCategories();
  return all.find((c) => c.id === catId) || all[0];
}

function applyRounding(amount, mode) {
  if (!Number.isFinite(amount) || amount <= 0) return 0;
  if (mode === 'ceil1') return Math.ceil(amount);
  if (mode === 'ceil5') return Math.ceil(amount / 5) * 5;
  if (mode === 'ceil10') return Math.ceil(amount / 10) * 10;
  return amount;
}

function formatMoney(num) {
  const safe = Number.isFinite(num) ? num : 0;
  return safe.toLocaleString('th-TH', {
    minimumFractionDigits: Math.abs(safe % 1) < 0.005 ? 0 : 2,
    maximumFractionDigits: 2,
  });
}

function formatExact(num) {
  const safe = Number.isFinite(num) ? num : 0;
  return safe.toLocaleString('th-TH', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function showToast(msg) {
  const container = document.getElementById('toastContainer');
  if (!container) return;
  const el = document.createElement('div');
  el.className = 'toast';
  el.textContent = msg;
  container.appendChild(el);
  setTimeout(() => {
    el.style.opacity = '0';
    el.style.transition = 'opacity 0.25s ease';
    setTimeout(() => el.remove(), 260);
  }, 2600);
}

// Persistence
function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.members) && Array.isArray(parsed.items)) {
        state = parsed;
      }
    }
  } catch (err) {
    console.warn('Load state error:', err);
  }
  ensureStateIntegrity();
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (err) {
    console.warn('Save state error:', err);
  }
}

// Sync Form Consumers from Category (Alcohol auto-skips non-drinkers!)
function syncFormConsumersForCategory(catId) {
  const cat = getCategory(catId);
  let chosen;
  if (cat.isAlcohol) {
    const drinkers = state.members.filter((m) => m.drinksAlcohol).map((m) => m.id);
    chosen = drinkers.length > 0 ? drinkers : state.members.map((m) => m.id);
  } else {
    chosen = state.members.map((m) => m.id);
  }
  uiState.selectedConsumerIdsInForm = chosen;
  state.members.forEach((m) => {
    if (!uiState.formShares[m.id]) uiState.formShares[m.id] = 1;
  });
}

function syncFormDefaultPayer() {
  const def = state.settings.defaultPayerId || '';
  if (def && state.members.some((m) => m.id === def)) {
    uiState.selectedPayerInForm = def;
  } else {
    uiState.selectedPayerInForm = '';
  }
}

// ==================== CORE BILL CALCULATION ====================

function getItemTotal(item) {
  return (Number(item.unitPrice) || 0) * (Math.max(1, Number(item.qty) || 1));
}

function getMemberWeightOnItem(item, memberId) {
  if (state.settings.splitMode === 'shares') {
    return Math.max(1, Number(item.shares?.[memberId]) || 1);
  }
  return 1;
}

function computeBillSummary() {
  const validIds = new Set(state.members.map((m) => m.id));
  const allCats = getAllCategories();
  const categoryStats = {};
  allCats.forEach((c) => {
    categoryStats[c.id] = { total: 0, count: 0 };
  });

  const memberMap = {};
  state.members.forEach((m) => {
    memberMap[m.id] = {
      member: m,
      rawShare: 0,
      netShare: 0,
      displayShare: 0,
      paidUpfront: 0,
      itemsJoined: [],
      itemsSkipped: [],
    };
  });

  let rawSubtotal = 0;

  state.items.forEach((item) => {
    const itemTotal = getItemTotal(item);
    rawSubtotal += itemTotal;

    if (!categoryStats[item.category]) {
      categoryStats[item.category] = { total: 0, count: 0 };
    }
    categoryStats[item.category].total += itemTotal;
    categoryStats[item.category].count += 1;

    if (item.payerId && memberMap[item.payerId]) {
      memberMap[item.payerId].paidUpfront += itemTotal;
    }

    const activeConsumers = item.consumerIds.filter((id) => validIds.has(id));
    const totalWeight = activeConsumers.reduce(
      (sum, id) => sum + getMemberWeightOnItem(item, id),
      0
    );

    state.members.forEach((m) => {
      if (activeConsumers.includes(m.id) && totalWeight > 0) {
        const w = getMemberWeightOnItem(item, m.id);
        const personShare = (itemTotal * w) / totalWeight;
        memberMap[m.id].rawShare += personShare;
        memberMap[m.id].itemsJoined.push({
          id: item.id,
          name: item.name,
          category: item.category,
          share: personShare,
          weight: w,
          totalWeight,
          headCount: activeConsumers.length,
        });
      } else {
        memberMap[m.id].itemsSkipped.push(item.name);
      }
    });
  });

  const sRate = state.settings.serviceEnable ? Math.max(0, Number(state.settings.serviceRate) || 0) : 0;
  const vRate = state.settings.vatEnable ? Math.max(0, Number(state.settings.vatRate) || 0) : 0;

  const serviceAmount = rawSubtotal * (sRate / 100);
  const vatAmount = (rawSubtotal + serviceAmount) * (vRate / 100);
  const beforeDiscount = rawSubtotal + serviceAmount + vatAmount;

  let rawDiscount = Math.max(0, Number(state.settings.discountVal) || 0);
  if (state.settings.discountType === 'percent') {
    rawDiscount = beforeDiscount * (Math.min(100, rawDiscount) / 100);
  }
  const discountAmount = Math.min(beforeDiscount, rawDiscount);
  const grandTotal = Math.max(0, beforeDiscount - discountAmount);

  state.members.forEach((m) => {
    const rec = memberMap[m.id];
    const ratio = rawSubtotal > 0 ? rec.rawShare / rawSubtotal : 0;
    rec.netShare = grandTotal * ratio;
    rec.displayShare = applyRounding(rec.netShare, state.settings.roundingMode);
  });

  // Compute Settlement Transfers (Who transfers how much to whom)
  const totalPaidAssigned = Object.values(memberMap).reduce((acc, r) => acc + r.paidUpfront, 0);
  const settlements = [];

  if (totalPaidAssigned > 0 && rawSubtotal > 0) {
    const modifierScale = grandTotal / rawSubtotal;
    const balances = state.members.map((m) => {
      const rec = memberMap[m.id];
      const effectivePaid = rec.paidUpfront * modifierScale;
      const shouldPay = rec.displayShare;
      return {
        id: m.id,
        name: m.name,
        net: effectivePaid - shouldPay, // > 0 should receive money, < 0 should pay money
      };
    });

    const debtors = balances
      .filter((b) => b.net < -0.5)
      .map((b) => ({ ...b, amt: -b.net }))
      .sort((a, b) => b.amt - a.amt);

    const creditors = balances
      .filter((b) => b.net > 0.5)
      .map((b) => ({ ...b, amt: b.net }))
      .sort((a, b) => b.amt - a.amt);

    let i = 0;
    let j = 0;
    while (i < debtors.length && j < creditors.length) {
      const pay = Math.min(debtors[i].amt, creditors[j].amt);
      if (pay >= 0.5) {
        settlements.push({
          from: debtors[i].name,
          to: creditors[j].name,
          amount: applyRounding(pay, state.settings.roundingMode === 'none' ? 'none' : 'ceil1'),
        });
      }
      debtors[i].amt -= pay;
      creditors[j].amt -= pay;
      if (debtors[i].amt < 0.5) i++;
      if (creditors[j].amt < 0.5) j++;
    }
  }

  return {
    rawSubtotal,
    serviceAmount,
    vatAmount,
    discountAmount,
    grandTotal,
    categoryStats,
    memberRecords: state.members.map((m) => memberMap[m.id]),
    totalPaidAssigned,
    settlements,
  };
}

// ==================== RENDER UI ====================

function applyDisplaySettings() {
  document.documentElement.classList.toggle(
    'font-large',
    state.settings.fontScale === 'large'
  );
  document.body.classList.toggle(
    'mobile-show-all',
    state.settings.mobileLayout === 'all'
  );

  // Price input mode ('total' vs 'unit')
  const isUnitMode = state.settings.priceMode === 'unit';
  const priceGrid = document.getElementById('priceInputGrid');
  const qtyBlock = document.getElementById('qtyFieldBlock');
  const priceLabel = document.getElementById('priceFieldLabel');

  priceGrid.classList.toggle('with-qty', isUnitMode);
  qtyBlock.classList.toggle('hidden', !isUnitMode);
  priceLabel.textContent = isUnitMode ? 'ราคาต่อชิ้น/ขวด (บาท) *' : 'ราคารวมกี่บาท? *';
  if (!isUnitMode && !document.getElementById('editingExpenseId').value) {
    document.getElementById('itemQtyInput').value = '1';
  }
}

function renderAll() {
  ensureStateIntegrity();
  applyDisplaySettings();
  const summary = computeBillSummary();

  // Top fields
  const titleEl = document.getElementById('partyTitleInput');
  const ppEl = document.getElementById('promptPayInput');
  if (document.activeElement !== titleEl) titleEl.value = state.partyTitle || '';
  if (document.activeElement !== ppEl) ppEl.value = state.promptPay || '';

  document.getElementById('summaryPartyTitle').textContent =
    state.partyTitle?.trim() || 'ร่วมกันกิน 🍻';

  // Step Counters & Mobile Bottom Bar
  document.getElementById('topCountPeople').textContent = `${state.members.length} คน`;
  document.getElementById('topCountItems').textContent = `${state.items.length} รายการ`;
  document.getElementById('topCountTotal').textContent = `฿${formatMoney(summary.grandTotal)}`;
  document.getElementById('inlineItemCount').textContent = String(state.items.length);

  document.getElementById('mobBadgePeople').textContent = String(state.members.length);
  document.getElementById('mobBadgeItems').textContent = String(state.items.length);
  document.getElementById('mobBadgeTotal').textContent =
    summary.grandTotal > 0 ? `฿${formatMoney(summary.grandTotal)}` : '3. สรุปยอด';

  renderStepTabs();
  renderMembers();
  renderQuickPresets();
  renderFormCategorySelector();
  renderFormPayerButtons();
  renderFormConsumers();
  updateLiveFormSubtotal();
  renderExpenseFilters();
  renderExpensesList();
  renderSummaryBoard(summary);
}

function renderStepTabs() {
  document.querySelectorAll('[data-step-pane]').forEach((el) => {
    el.classList.toggle('mob-active', el.getAttribute('data-step-pane') === uiState.activeStep);
  });
  document.querySelectorAll('[data-step-tab]').forEach((btn) => {
    btn.classList.toggle('active', btn.getAttribute('data-step-tab') === uiState.activeStep);
  });
  document.querySelectorAll('[data-mob-step]').forEach((btn) => {
    btn.classList.toggle('active', btn.getAttribute('data-mob-step') === uiState.activeStep);
  });
}

function setActiveStep(stepName, shouldScroll = true) {
  uiState.activeStep = stepName;
  renderStepTabs();
  if (shouldScroll && window.innerWidth <= 920) {
    const mainEl = document.getElementById('workspaceMain');
    if (mainEl) {
      const rect = mainEl.getBoundingClientRect();
      if (rect.top < 54) {
        window.scrollTo({ top: Math.max(0, window.scrollY + rect.top - 64), behavior: 'auto' });
      }
    }
  }
}

function syncModalBodyLock() {
  const anyOpen = ['settingsModal', 'imageSummaryModal', 'savedBillsModal', 'mobileMenuModal'].some(
    (id) => {
      const el = document.getElementById(id);
      return el && !el.classList.contains('hidden');
    }
  );
  document.body.classList.toggle('modal-open', anyOpen);
}

function renderMembers() {
  const wrap = document.getElementById('membersGrid');
  if (state.members.length === 0) {
    wrap.innerHTML = `<div class="empty-state">ยังไม่มีรายชื่อเพื่อน พิมพ์ชื่อด้านบนแล้วกด ➕ เพิ่มชื่อ ได้เลย!</div>`;
    return;
  }

  wrap.innerHTML = state.members
    .map((m) => {
      return `
        <div class="person-row-card">
          <div class="person-main">
            <div class="person-ava" style="background: ${m.color}">${m.emoji}</div>
            <span class="person-name-txt">${escapeHtml(m.name)}</span>
          </div>
          <div class="person-controls">
            <button type="button"
                    class="drink-toggle-btn ${m.drinksAlcohol ? 'drinks' : 'nodrink'}"
                    data-toggle-drink="${m.id}"
                    title="แตะเพื่อสลับว่าดื่มแอลกอฮอล์หรือไม่">
              ${m.drinksAlcohol ? '🍺 กินเหล้า/เบียร์' : '🥤 ไม่ดื่มแอลฯ'}
            </button>
            <button type="button" class="btn-del-person" data-del-member="${m.id}" title="ลบชื่อนี้">✕</button>
          </div>
        </div>
      `;
    })
    .join('');
}

function renderQuickPresets() {
  const wrap = document.getElementById('quickPresetsList');
  wrap.innerHTML = QUICK_PRESETS.map(
    (p, idx) => `
      <button type="button" class="preset-chip" data-preset-idx="${idx}">
        ${escapeHtml(p.label)} (${p.price}฿)
      </button>
    `
  ).join('');
}

function renderFormCategorySelector() {
  const wrap = document.getElementById('formCategorySelector');
  const allCats = getAllCategories();
  if (!allCats.some((c) => c.id === uiState.selectedCategoryInForm)) {
    uiState.selectedCategoryInForm = allCats[0].id;
  }

  wrap.innerHTML = allCats
    .map((cat) => {
      const selected = uiState.selectedCategoryInForm === cat.id;
      const mediaHtml = cat.img
        ? `<img src="${cat.img}" alt="${escapeHtml(cat.name)}" />`
        : `<div class="cat-emoji-fallback">${escapeHtml(cat.emoji)}</div>`;
      return `
        <div class="cat-radio-card ${selected ? 'selected' : ''}"
             style="--cat-color: ${cat.color}; --cat-soft: ${cat.soft}"
             data-select-form-cat="${cat.id}">
          ${mediaHtml}
          <span>${cat.emoji} ${escapeHtml(cat.short || cat.name)}</span>
        </div>
      `;
    })
    .join('');
}

function renderFormPayerButtons() {
  const wrap = document.getElementById('formPayerButtons');
  if (
    uiState.selectedPayerInForm &&
    !state.members.some((m) => m.id === uiState.selectedPayerInForm)
  ) {
    uiState.selectedPayerInForm = '';
  }

  const buttons = [
    `<button type="button"
             class="payer-choice-btn ${uiState.selectedPayerInForm === '' ? 'active' : ''}"
             data-pick-payer="">
       🏦 ยังไม่ระบุคนจ่าย (แค่หารดูยอด)
     </button>`,
    ...state.members.map((m) => {
      const active = uiState.selectedPayerInForm === m.id;
      return `
        <button type="button"
                class="payer-choice-btn ${active ? 'active' : ''}"
                data-pick-payer="${m.id}">
          ${m.emoji} ${escapeHtml(m.name)} เป็นคนจ่าย
        </button>
      `;
    }),
  ];

  wrap.innerHTML = buttons.join('');
}

function getCurrentFormTotal() {
  const price = parseFloat(document.getElementById('itemUnitPriceInput').value) || 0;
  const qty =
    state.settings.priceMode === 'unit'
      ? Math.max(1, parseInt(document.getElementById('itemQtyInput').value, 10) || 1)
      : 1;
  return price * qty;
}

function renderFormConsumers() {
  const wrap = document.getElementById('formConsumerChips');
  const validIds = new Set(state.members.map((m) => m.id));
  uiState.selectedConsumerIdsInForm = uiState.selectedConsumerIdsInForm.filter((id) =>
    validIds.has(id)
  );

  const formTotal = getCurrentFormTotal();
  const isSharesMode = state.settings.splitMode === 'shares';

  const totalWeight = uiState.selectedConsumerIdsInForm.reduce((sum, id) => {
    return sum + (isSharesMode ? Math.max(1, Number(uiState.formShares[id]) || 1) : 1);
  }, 0);

  wrap.innerHTML = state.members
    .map((m) => {
      const checked = uiState.selectedConsumerIdsInForm.includes(m.id);
      const w = isSharesMode ? Math.max(1, Number(uiState.formShares[m.id]) || 1) : 1;
      const personBaht = checked && totalWeight > 0 ? (formTotal * w) / totalWeight : 0;

      const shareLabel = checked
        ? formTotal > 0
          ? `จ่าย ฿${formatMoney(personBaht)}`
          : 'ร่วมจ่าย'
        : 'ไม่ได้กิน (ไม่ต้องจ่าย)';

      const portionUi =
        checked && isSharesMode
          ? `
            <div class="share-portion-box" data-stop-card="1">
              <button type="button" class="portion-btn" data-portion-member="${m.id}" data-portion-delta="-1">−</button>
              <span class="portion-val">${w}x</span>
              <button type="button" class="portion-btn" data-portion-member="${m.id}" data-portion-delta="1">+</button>
            </div>
          `
          : '';

      return `
        <div class="consumer-select-card ${checked ? 'checked' : 'unchecked'}"
             data-form-consumer="${m.id}">
          <div class="consumer-card-left">
            <div class="check-box-ui">${checked ? '✓' : ''}</div>
            <div>
              <div class="consumer-card-name">${m.emoji} ${escapeHtml(m.name)}</div>
              <span class="consumer-card-share">${shareLabel}</span>
            </div>
          </div>
          ${portionUi}
        </div>
      `;
    })
    .join('');
}

function updateLiveFormSubtotal() {
  const total = getCurrentFormTotal();
  const count = uiState.selectedConsumerIdsInForm.length;
  document.getElementById('liveItemSubtotal').innerHTML = `ยอดรายการนี้: <strong>฿${formatMoney(total)}</strong>`;

  const hint = document.getElementById('consumersSplitPreview');
  if (count === 0) {
    hint.textContent = '⚠️ กรุณาติ๊กเลือกคนที่กินอย่างน้อย 1 คน';
  } else if (total > 0 && state.settings.splitMode === 'equal') {
    hint.textContent = `หารกัน ${count} คน • ตกคนละ ฿${formatMoney(total / count)}`;
  } else {
    hint.textContent = `เลือกหาร ${count} คน`;
  }
}

function renderExpenseFilters() {
  const wrap = document.getElementById('expenseFilterPills');
  const allCats = getAllCategories();
  const pills = [
    { id: 'all', label: `ทั้งหมด (${state.items.length})` },
    ...allCats
      .map((c) => {
        const cnt = state.items.filter((i) => i.category === c.id).length;
        return { id: c.id, label: `${c.emoji} ${c.short || c.name} (${cnt})`, cnt };
      })
      .filter((p) => p.cnt > 0 || p.id === uiState.activeCategoryFilter),
  ];

  wrap.innerHTML = pills
    .map(
      (p) => `
      <button type="button"
              class="filter-pill ${uiState.activeCategoryFilter === p.id ? 'active' : ''}"
              data-filter-cat="${p.id}">
        ${escapeHtml(p.label)}
      </button>
    `
    )
    .join('');
}

function renderExpensesList() {
  const wrap = document.getElementById('expensesContainer');
  const filtered =
    uiState.activeCategoryFilter === 'all'
      ? state.items
      : state.items.filter((it) => it.category === uiState.activeCategoryFilter);

  if (filtered.length === 0) {
    wrap.innerHTML = `
      <div class="empty-state">
        <strong>ยังไม่มีรายการค่าใช้จ่าย</strong><br />
        <small>กรอกชื่อเมนูและราคาด้านบน แล้วกด "➕ เพิ่มเข้ารายการบิล" ได้เลยครับ</small>
      </div>
    `;
    return;
  }

  wrap.innerHTML = filtered
    .map((item) => {
      const cat = getCategory(item.category);
      const total = getItemTotal(item);
      const validConsumers = item.consumerIds.filter((id) =>
        state.members.some((m) => m.id === id)
      );
      const totalWeight = validConsumers.reduce(
        (s, id) => s + getMemberWeightOnItem(item, id),
        0
      );

      // Smooth 1-tap Inline Payer Pills (No OS select popup bounce!)
      const payerPills = [
        `<button type="button"
                 class="inline-payer-pill ${!item.payerId ? 'active' : ''}"
                 data-inline-payer-item="${item.id}"
                 data-inline-payer-id="">
           ยังไม่ระบุ
         </button>`,
        ...state.members.map(
          (m) => `
            <button type="button"
                    class="inline-payer-pill ${item.payerId === m.id ? 'active' : ''}"
                    data-inline-payer-item="${item.id}"
                    data-inline-payer-id="${m.id}">
              ${m.emoji} ${escapeHtml(m.name)}
            </button>
          `
        ),
      ].join('');

      // Inline Consumer Toggle Pills
      const consumerPills = state.members
        .map((m) => {
          const isIn = validConsumers.includes(m.id);
          const w = getMemberWeightOnItem(item, m.id);
          const shareAmt = isIn && totalWeight > 0 ? (total * w) / totalWeight : 0;
          const weightTag =
            isIn && state.settings.splitMode === 'shares' && w > 1 ? ` (${w}x)` : '';
          return `
            <button type="button"
                    class="inline-consumer-pill ${isIn ? 'in' : 'out'}"
                    data-inline-item="${item.id}"
                    data-inline-member="${m.id}">
              ${isIn ? '✓' : '✕'} ${escapeHtml(m.name)}${weightTag}${isIn ? ` ฿${formatMoney(shareAmt)}` : ''}
            </button>
          `;
        })
        .join('');

      const mediaHtml = cat.img
        ? `<img src="${cat.img}" alt="${escapeHtml(cat.name)}" class="exp-icon-box" />`
        : `<div class="cat-emoji-fallback">${escapeHtml(cat.emoji)}</div>`;

      return `
        <article class="expense-card" style="--item-color: ${cat.color}">
          <div class="exp-top">
            <div class="exp-title-wrap">
              ${mediaHtml}
              <div>
                <div class="exp-name">${escapeHtml(item.name)}</div>
                <div class="exp-sub">
                  ${cat.emoji} ${escapeHtml(cat.short || cat.name)}
                  ${item.qty > 1 ? ` • ${item.qty} × ฿${formatMoney(item.unitPrice)}` : ''}
                  ${item.detail ? ` • 📝 ${escapeHtml(item.detail)}` : ''}
                </div>
              </div>
            </div>
            <div class="exp-price-box">
              <div class="exp-total">฿${formatMoney(total)}</div>
              <div class="exp-each">หาร ${validConsumers.length} คน</div>
            </div>
          </div>

          <div class="exp-who-controls">
            <div class="exp-inline-row">
              <span class="exp-inline-label">💳 คนจ่าย:</span>
              ${payerPills}
            </div>
            <div class="exp-inline-row">
              <span class="exp-inline-label">🙋 คนกิน:</span>
              ${consumerPills}
            </div>
          </div>

          <div class="exp-bottom-actions">
            <button type="button" class="btn-sm" data-edit-item="${item.id}">✏️ แก้ไข</button>
            <button type="button" class="btn-sm danger" data-del-item="${item.id}">🗑️ ลบ</button>
          </div>
        </article>
      `;
    })
    .join('');
}

function renderSummaryBoard(summary) {
  // Mini Category Strip
  const catGrid = document.getElementById('categoryShowcaseGrid');
  const activeCats = getAllCategories().filter(
    (c) => (summary.categoryStats[c.id]?.total || 0) > 0
  );
  catGrid.innerHTML = activeCats
    .map(
      (c) =>
        `<span class="cat-mini-pill">${c.emoji} ${escapeHtml(c.short || c.name)} ฿${formatMoney(summary.categoryStats[c.id].total)}</span>`
    )
    .join('');

  // Totals
  document.getElementById('sumSubtotal').textContent = `฿${formatMoney(summary.rawSubtotal)}`;
  document.getElementById('labelSumService').textContent = `ค่าบริการร้าน (${state.settings.serviceRate}%)`;
  document.getElementById('sumService').textContent = `+฿${formatMoney(summary.serviceAmount)}`;
  document.getElementById('labelSumVat').textContent = `ภาษี VAT (${state.settings.vatRate}%)`;
  document.getElementById('sumVat').textContent = `+฿${formatMoney(summary.vatAmount)}`;
  document.getElementById('sumDiscount').textContent = `-฿${formatMoney(summary.discountAmount)}`;
  document.getElementById('sumGrandTotal').textContent = `฿${formatMoney(summary.grandTotal)}`;

  document.getElementById('rowSumService').classList.toggle('hidden', !state.settings.serviceEnable);
  document.getElementById('rowSumVat').classList.toggle('hidden', !state.settings.vatEnable);
  document.getElementById('rowSumDiscount').classList.toggle('hidden', summary.discountAmount <= 0);

  // Active Setting Badges
  const badges = [];
  if (state.settings.roundingMode === 'ceil1') badges.push('ปัดเศษขึ้นเป็นบาทเต็ม');
  if (state.settings.roundingMode === 'ceil5') badges.push('ปัดขึ้นเป็นหลัก 5 บาท');
  if (state.settings.roundingMode === 'ceil10') badges.push('ปัดขึ้นเป็นหลัก 10 บาท');
  if (state.settings.splitMode === 'shares') badges.push('โหมดแบ่งตามจำนวนส่วน');
  document.getElementById('activeSettingsBadges').innerHTML = badges
    .map((b) => `<span class="set-badge">✓ ${b}</span>`)
    .join('');

  // Per-person cards
  const personList = document.getElementById('personSummaryList');
  personList.innerHTML = summary.memberRecords
    .map((rec) => {
      const m = rec.member;
      const expanded = uiState.expandedPersonIds.has(m.id);

      const itemsHtml =
        rec.itemsJoined.length > 0
          ? rec.itemsJoined
              .map((it) => {
                const cat = getCategory(it.category);
                return `
                  <div class="person-detail-item">
                    <span>${cat.emoji} ${escapeHtml(it.name)}</span>
                    <strong>฿${formatMoney(it.share)}</strong>
                  </div>
                `;
              })
              .join('')
          : `<div style="color:#888;">ไม่ได้กินรายการใด</div>`;

      const skipHtml =
        rec.itemsSkipped.length > 0
          ? `<div class="person-skipped-note">🙌 ไม่ต้องจ่าย ${rec.itemsSkipped.length} รายการที่ไม่ได้กิน: ${escapeHtml(rec.itemsSkipped.join(', '))}</div>`
          : '';

      return `
        <div class="person-sum-card ${expanded ? 'expanded' : ''}"
             style="--member-color: ${m.color}"
             data-person-card="${m.id}">
          <div class="person-sum-top">
            <div class="person-sum-left">
              <div class="person-sum-avatar" style="background: ${m.color}">${m.emoji}</div>
              <div>
                <div class="person-sum-name">${escapeHtml(m.name)}</div>
                <div class="person-sum-meta">
                  กิน ${rec.itemsJoined.length} รายการ
                  ${rec.itemsSkipped.length > 0 ? `• เว้น ${rec.itemsSkipped.length} รายการ` : ''}
                </div>
              </div>
            </div>
            <div>
              <div class="person-sum-amount">฿${formatMoney(rec.displayShare)}</div>
              ${
                rec.paidUpfront > 0
                  ? `<div class="person-paid-note">ออกเงินไปก่อน ฿${formatMoney(rec.paidUpfront)}</div>`
                  : ''
              }
            </div>
          </div>
          <div class="person-sum-details">
            ${itemsHtml}
            ${skipHtml}
          </div>
        </div>
      `;
    })
    .join('');

  // Settlement Section
  const setList = document.getElementById('settlementList');
  if (summary.grandTotal <= 0) {
    setList.innerHTML = `<div>เพิ่มรายการอาหาร/เครื่องดื่มเพื่อดูสรุปยอดโอน</div>`;
  } else if (summary.totalPaidAssigned <= 0) {
    setList.innerHTML = `
      <div class="settlement-row">
        <span>ทุกคนโอนตามยอดของตัวเองด้านบนได้เลย</span>
        <strong>${state.promptPay ? escapeHtml(state.promptPay) : 'ยังไม่ได้เลือกคนออกเงินก่อน'}</strong>
      </div>
    `;
  } else if (summary.settlements.length === 0) {
    setList.innerHTML = `<div>✅ เคลียร์เงินครบลงตัวแล้ว!</div>`;
  } else {
    const unassigned = summary.rawSubtotal - summary.totalPaidAssigned;
    let html = summary.settlements
      .map(
        (s) => `
        <div class="settlement-row">
          <span>💸 <strong>${escapeHtml(s.from)}</strong> ➡️ โอนคืนให้ <strong>${escapeHtml(s.to)}</strong></span>
          <strong>฿${formatMoney(s.amount)}</strong>
        </div>
      `
      )
      .join('');
    if (unassigned > 0.5) {
      html += `<div style="font-size:0.78rem; opacity:0.85;">* มีรายการอีก ฿${formatMoney(unassigned)} ที่ยังไม่ได้เลือกคนจ่ายเงิน</div>`;
    }
    setList.innerHTML = html;
  }
}

// ==================== SETTINGS MODAL ====================

function openSettingsModal() {
  const s = state.settings;
  const payerSel = document.getElementById('setDefaultPayer');
  payerSel.innerHTML = [
    `<option value="">ไม่ตั้งค่า (เลือกเองทีละรายการ)</option>`,
    ...state.members.map(
      (m) => `<option value="${m.id}">${m.emoji} ให้ "${escapeHtml(m.name)}" เป็นคนจ่ายหลัก</option>`
    ),
  ].join('');
  payerSel.value = state.members.some((m) => m.id === s.defaultPayerId) ? s.defaultPayerId : '';

  document.getElementById('setPriceMode').value = s.priceMode;
  document.getElementById('setSplitMode').value = s.splitMode;
  document.getElementById('setRoundingMode').value = s.roundingMode;
  document.getElementById('setServiceEnable').checked = !!s.serviceEnable;
  document.getElementById('setServiceRate').value = s.serviceRate;
  document.getElementById('setVatEnable').checked = !!s.vatEnable;
  document.getElementById('setVatRate').value = s.vatRate;
  document.getElementById('setDiscountVal').value = s.discountVal || 0;
  document.getElementById('setDiscountType').value = s.discountType;
  document.getElementById('setMobileLayout').value = s.mobileLayout;
  document.getElementById('setFontScale').value = s.fontScale;

  renderCustomCatList();
  document.getElementById('settingsModal').classList.remove('hidden');
  syncModalBodyLock();
}

function closeSettingsModal() {
  document.getElementById('settingsModal').classList.add('hidden');
  syncModalBodyLock();
}

function readSettingsFromModal() {
  const s = state.settings;
  s.defaultPayerId = document.getElementById('setDefaultPayer').value;
  s.priceMode = document.getElementById('setPriceMode').value;
  s.splitMode = document.getElementById('setSplitMode').value;
  s.roundingMode = document.getElementById('setRoundingMode').value;
  s.serviceEnable = document.getElementById('setServiceEnable').checked;
  s.serviceRate = Math.max(0, parseFloat(document.getElementById('setServiceRate').value) || 0);
  s.vatEnable = document.getElementById('setVatEnable').checked;
  s.vatRate = Math.max(0, parseFloat(document.getElementById('setVatRate').value) || 0);
  s.discountVal = Math.max(0, parseFloat(document.getElementById('setDiscountVal').value) || 0);
  s.discountType = document.getElementById('setDiscountType').value;
  s.mobileLayout = document.getElementById('setMobileLayout').value;
  s.fontScale = document.getElementById('setFontScale').value;

  if (!document.getElementById('editingExpenseId').value) {
    syncFormDefaultPayer();
  }
  saveState();
  renderAll();
}

function renderCustomCatList() {
  const wrap = document.getElementById('customCatList');
  const list = state.settings.customCategories || [];
  if (list.length === 0) {
    wrap.innerHTML = `<small style="color:#777;">ยังไม่มีหมวดหมู่ที่เพิ่มเอง</small>`;
    return;
  }
  wrap.innerHTML = list
    .map(
      (c) => `
      <span class="custom-cat-chip">
        ${escapeHtml(c.emoji)} ${escapeHtml(c.name)}
        <button type="button" data-del-custom-cat="${c.id}" title="ลบหมวดนี้">✕</button>
      </span>
    `
    )
    .join('');
}

// ==================== LINE TEXT SUMMARY ====================

function buildLineSummaryText() {
  const summary = computeBillSummary();
  const lines = [];
  lines.push(`🍻 สรุปบิล "${state.partyTitle || 'ร่วมกันกิน'}" 🍻`);
  lines.push(`━━━━━━━━━━━━━━━━━━`);
  lines.push(`💰 ยอดรวมทั้งโต๊ะ: ฿${formatMoney(summary.grandTotal)} (${state.items.length} รายการ)`);
  if (state.settings.serviceEnable) {
    lines.push(`   • ค่าบริการร้าน ${state.settings.serviceRate}%: +฿${formatMoney(summary.serviceAmount)}`);
  }
  if (state.settings.vatEnable) {
    lines.push(`   • VAT ${state.settings.vatRate}%: +฿${formatMoney(summary.vatAmount)}`);
  }
  if (summary.discountAmount > 0) {
    lines.push(`   • ส่วนลด: -฿${formatMoney(summary.discountAmount)}`);
  }

  lines.push(``);
  lines.push(`👥 ยอดของแต่ละคน (คิดเฉพาะที่กิน):`);
  summary.memberRecords.forEach((rec) => {
    const skip = rec.itemsSkipped.length > 0 ? ` (ไม่ต้องจ่าย ${rec.itemsSkipped.length} เมนูที่ไม่ได้กิน)` : '';
    lines.push(`${rec.member.emoji} ${rec.member.name}: ฿${formatMoney(rec.displayShare)}${skip}`);
  });

  if (summary.settlements.length > 0) {
    lines.push(``);
    lines.push(`💸 สรุปใครต้องโอนให้ใคร:`);
    summary.settlements.forEach((s) => {
      lines.push(`   ➡️ ${s.from} โอนให้ ${s.to} ฿${formatMoney(s.amount)}`);
    });
  }

  if (state.promptPay?.trim()) {
    lines.push(``);
    lines.push(`📲 โอนเข้าบัญชี/พร้อมเพย์: ${state.promptPay.trim()}`);
  }
  lines.push(`━━━━━━━━━━━━━━━━━━`);
  lines.push(`คำนวณด้วยเว็บ "ร่วมกันกิน" 🍺`);
  return lines.join('\n');
}

// ==================== IMAGE SUMMARY GENERATOR ====================

let currentImageMode = 'compact';
let currentSummaryCanvas = null;

function roundRectPath(ctx, x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function wrapCanvasText(measureCtx, text, maxWidth) {
  const str = String(text || '');
  if (!str) return [''];
  if (measureCtx.measureText(str).width <= maxWidth) return [str];

  const segments =
    typeof Intl !== 'undefined' && Intl.Segmenter
      ? Array.from(new Intl.Segmenter('th', { granularity: 'word' }).segment(str), (s) => s.segment)
      : Array.from(str);

  const lines = [];
  let current = '';
  for (const seg of segments) {
    const next = current + seg;
    if (current && measureCtx.measureText(next).width > maxWidth) {
      lines.push(current.trimEnd());
      current = seg.trimStart();
    } else {
      current = next;
    }
  }
  if (current) lines.push(current.trimEnd());
  return lines.length > 0 ? lines : [''];
}

function canUseHeroImageUntainted(imgEl) {
  if (!imgEl || !imgEl.complete || !imgEl.naturalWidth) return false;
  try {
    const t = document.createElement('canvas');
    t.width = 2;
    t.height = 2;
    t.getContext('2d').drawImage(imgEl, 0, 0, 2, 2);
    t.toDataURL('image/png');
    return true;
  } catch {
    return false;
  }
}

function layoutAndDrawSummaryCard(ctx, measureCtx, summary, mode, heroImg) {
  const W = 640;
  const PAD = 26;
  const INNER_W = W - PAD * 2;
  const isDraw = !!ctx;
  let y = 26;

  const titleFont = '800 28px "Kanit", sans-serif';
  measureCtx.font = titleFont;
  const partyTitle = state.partyTitle?.trim() || 'ร่วมกันกิน 🍻';
  const titleLines = wrapCanvasText(measureCtx, partyTitle, heroImg ? INNER_W - 135 : INNER_W - 36);
  const headerH = Math.max(118, 74 + titleLines.length * 34);

  if (isDraw) {
    const hGrad = ctx.createLinearGradient(PAD, y, PAD + INNER_W, y + headerH);
    hGrad.addColorStop(0, '#351850');
    hGrad.addColorStop(1, '#752340');
    roundRectPath(ctx, PAD, y, INNER_W, headerH, 20);
    ctx.fillStyle = hGrad;
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = 'rgba(255, 202, 58, 0.7)';
    ctx.stroke();

    ctx.font = '700 13px "Kanit", sans-serif';
    ctx.fillStyle = '#ffda57';
    ctx.textBaseline = 'top';
    ctx.fillText('🍻 เว็บร่วมกันกิน • ใบสรุปค่าใช้จ่าย', PAD + 20, y + 16);

    ctx.font = titleFont;
    ctx.fillStyle = '#ffffff';
    titleLines.forEach((line, idx) => {
      ctx.fillText(line, PAD + 20, y + 42 + idx * 34);
    });

    const nowStr = new Date().toLocaleString('th-TH', { dateStyle: 'medium', timeStyle: 'short' });
    ctx.font = '500 12.5px "Prompt", sans-serif';
    ctx.fillStyle = 'rgba(255, 244, 219, 0.84)';
    ctx.fillText(`${nowStr} • สมาชิก ${state.members.length} คน (${state.items.length} รายการ)`, PAD + 20, y + headerH - 26);

    if (heroImg) {
      const sz = 86;
      const tx = PAD + INNER_W - sz - 16;
      const ty = y + (headerH - sz) / 2;
      ctx.save();
      roundRectPath(ctx, tx, ty, sz, sz, 14);
      ctx.clip();
      const sc = Math.max(sz / heroImg.naturalWidth, sz / heroImg.naturalHeight);
      ctx.drawImage(heroImg, tx + (sz - heroImg.naturalWidth * sc) / 2, ty + (sz - heroImg.naturalHeight * sc) / 2, heroImg.naturalWidth * sc, heroImg.naturalHeight * sc);
      ctx.restore();
    }
  }
  y += headerH + 14;

  // Grand Total Box
  const hasMods = state.settings.serviceEnable || state.settings.vatEnable || summary.discountAmount > 0;
  const gtH = 74 + (hasMods ? 24 : 0);
  if (isDraw) {
    roundRectPath(ctx, PAD, y, INNER_W, gtH, 18);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.1)';
    ctx.fill();

    ctx.font = '700 17px "Kanit", sans-serif';
    ctx.fillStyle = '#ffe9b0';
    ctx.fillText('💰 ยอดรวมทั้งโต๊ะ', PAD + 20, y + 16);

    ctx.textAlign = 'right';
    ctx.font = '800 32px "Kanit", sans-serif';
    ctx.fillStyle = '#ffca3a';
    ctx.fillText(`฿${formatMoney(summary.grandTotal)}`, PAD + INNER_W - 20, y + 12);
    ctx.textAlign = 'left';

    if (hasMods) {
      const parts = [`รวมเมนู ฿${formatMoney(summary.rawSubtotal)}`];
      if (state.settings.serviceEnable) parts.push(`ค่าบริการ +฿${formatMoney(summary.serviceAmount)}`);
      if (state.settings.vatEnable) parts.push(`VAT +฿${formatMoney(summary.vatAmount)}`);
      if (summary.discountAmount > 0) parts.push(`ลด -฿${formatMoney(summary.discountAmount)}`);
      ctx.font = '500 12px "Prompt", sans-serif';
      ctx.fillStyle = '#93f5c0';
      ctx.fillText(parts.join(' • '), PAD + 20, y + 50);
    }
  }
  y += gtH + 18;

  // Per-Person Heading
  if (isDraw) {
    ctx.font = '700 18px "Kanit", sans-serif';
    ctx.fillStyle = '#ffffff';
    ctx.fillText('👥 ยอดของแต่ละคน (คิดเฉพาะที่กิน)', PAD + 4, y);
  }
  y += 28;

  summary.memberRecords.forEach((rec) => {
    const m = rec.member;
    let skippedLines = [];
    if (mode === 'detailed' && rec.itemsSkipped.length > 0) {
      measureCtx.font = '500 11.5px "Prompt", sans-serif';
      skippedLines = wrapCanvasText(
        measureCtx,
        `🙌 ไม่ต้องจ่าย: ${rec.itemsSkipped.join(', ')}`,
        INNER_W - 44
      );
    }

    const baseH = 64;
    const extraH =
      mode === 'detailed'
        ? 12 + Math.max(1, rec.itemsJoined.length) * 21 + (skippedLines.length > 0 ? skippedLines.length * 17 + 14 : 4)
        : 0;
    const cardH = baseH + extraH;

    if (isDraw) {
      roundRectPath(ctx, PAD, y, INNER_W, cardH, 15);
      ctx.fillStyle = '#ffffff';
      ctx.fill();

      ctx.save();
      roundRectPath(ctx, PAD, y, INNER_W, cardH, 15);
      ctx.clip();
      ctx.fillStyle = m.color;
      ctx.fillRect(PAD, y, 8, cardH);
      ctx.restore();

      roundRectPath(ctx, PAD + 18, y + 12, 38, 38, 10);
      ctx.fillStyle = m.color;
      ctx.fill();
      ctx.font = '19px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(m.emoji, PAD + 37, y + 32);

      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.font = '700 17px "Kanit", sans-serif';
      ctx.fillStyle = '#1d1529';
      ctx.fillText(m.name, PAD + 66, y + 11);

      const subParts = [`กิน ${rec.itemsJoined.length} รายการ`];
      if (rec.itemsSkipped.length > 0) subParts.push(`เว้น ${rec.itemsSkipped.length} รายการ`);
      if (rec.paidUpfront > 0) subParts.push(`จ่ายให้ร้านก่อน ฿${formatMoney(rec.paidUpfront)}`);
      ctx.font = '500 12px "Prompt", sans-serif';
      ctx.fillStyle = '#685b7c';
      ctx.fillText(subParts.join(' • '), PAD + 66, y + 35);

      ctx.textAlign = 'right';
      ctx.font = '800 22px "Kanit", sans-serif';
      ctx.fillStyle = '#e03a40';
      ctx.fillText(`฿${formatMoney(rec.displayShare)}`, PAD + INNER_W - 18, y + 16);
      ctx.textAlign = 'left';

      if (mode === 'detailed') {
        let dy = y + 62;
        ctx.beginPath();
        ctx.moveTo(PAD + 18, dy);
        ctx.lineTo(PAD + INNER_W - 18, dy);
        ctx.strokeStyle = '#ece0c8';
        ctx.stroke();
        dy += 7;

        if (rec.itemsJoined.length === 0) {
          ctx.font = '400 12px "Prompt", sans-serif';
          ctx.fillStyle = '#888';
          ctx.fillText('ไม่ได้ร่วมกินรายการใด', PAD + 20, dy);
          dy += 21;
        } else {
          rec.itemsJoined.forEach((it) => {
            const cat = getCategory(it.category);
            ctx.font = '500 12.5px "Prompt", sans-serif';
            ctx.fillStyle = '#3c314e';
            ctx.fillText(`${cat.emoji} ${it.name}`, PAD + 20, dy);
            ctx.textAlign = 'right';
            ctx.font = '600 12.5px "Kanit", sans-serif';
            ctx.fillText(`฿${formatMoney(it.share)}`, PAD + INNER_W - 18, dy);
            ctx.textAlign = 'left';
            dy += 21;
          });
        }

        if (skippedLines.length > 0) {
          const bh = skippedLines.length * 17 + 8;
          roundRectPath(ctx, PAD + 18, dy + 2, INNER_W - 36, bh, 8);
          ctx.fillStyle = '#fff4db';
          ctx.fill();
          ctx.font = '500 11.5px "Prompt", sans-serif';
          ctx.fillStyle = '#9a5b00';
          skippedLines.forEach((sl, idx) => {
            ctx.fillText(sl, PAD + 26, dy + 6 + idx * 17);
          });
        }
      }
    }
    y += cardH + 9;
  });

  // Settlements
  if (summary.settlements.length > 0) {
    y += 8;
    const setH = 42 + summary.settlements.length * 35 + 10;
    if (isDraw) {
      roundRectPath(ctx, PAD, y, INNER_W, setH, 16);
      ctx.fillStyle = 'rgba(255, 202, 58, 0.16)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 202, 58, 0.5)';
      ctx.stroke();

      ctx.font = '700 16px "Kanit", sans-serif';
      ctx.fillStyle = '#ffda57';
      ctx.fillText('💸 สรุปต้องโอนเงินให้ใครกี่บาท', PAD + 18, y + 12);

      let sy = y + 40;
      summary.settlements.forEach((s) => {
        roundRectPath(ctx, PAD + 14, sy, INNER_W - 28, 29, 8);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.12)';
        ctx.fill();

        ctx.font = '600 13.5px "Prompt", sans-serif';
        ctx.fillStyle = '#ffffff';
        ctx.fillText(`➡️ ${s.from}  โอนให้  ${s.to}`, PAD + 22, sy + 5);

        ctx.textAlign = 'right';
        ctx.font = '700 15px "Kanit", sans-serif';
        ctx.fillStyle = '#ffe074';
        ctx.fillText(`฿${formatMoney(s.amount)}`, PAD + INNER_W - 22, sy + 4);
        ctx.textAlign = 'left';
        sy += 35;
      });
    }
    y += setH + 12;
  }

  // PromptPay
  if (state.promptPay?.trim()) {
    const ppH = 60;
    if (isDraw) {
      roundRectPath(ctx, PAD, y, INNER_W, ppH, 15);
      ctx.fillStyle = '#059669';
      ctx.fill();
      ctx.font = '600 12px "Kanit", sans-serif';
      ctx.fillStyle = 'rgba(255,255,255,0.9)';
      ctx.fillText('📲 ช่องทางโอนเงิน / พร้อมเพย์', PAD + 18, y + 10);
      ctx.font = '800 18px "Kanit", sans-serif';
      ctx.fillStyle = '#ffffff';
      ctx.fillText(state.promptPay.trim(), PAD + 18, y + 30);
    }
    y += ppH + 12;
  }

  if (isDraw) {
    ctx.textAlign = 'center';
    ctx.font = '600 13px "Kanit", sans-serif';
    ctx.fillStyle = 'rgba(255, 238, 199, 0.8)';
    ctx.fillText('🍻 คิดเงินแฟร์ๆ ด้วยเว็บ "ร่วมกันกิน"', W / 2, y + 4);
    ctx.textAlign = 'left';
  }
  return y + 32;
}

function generateSummaryReceiptCanvas(mode = 'compact') {
  const summary = computeBillSummary();
  const heroDom = document.querySelector('.hero-img');
  const safeHero = canUseHeroImageUntainted(heroDom) ? heroDom : null;

  const scratch = document.createElement('canvas');
  scratch.width = 10;
  scratch.height = 10;
  const mCtx = scratch.getContext('2d');
  const W = 640;
  const H = layoutAndDrawSummaryCard(null, mCtx, summary, mode, safeHero);

  const scale = 2;
  const canvas = document.createElement('canvas');
  canvas.width = W * scale;
  canvas.height = H * scale;
  const ctx = canvas.getContext('2d');
  ctx.scale(scale, scale);

  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, '#1d1332');
  bg.addColorStop(1, '#291844');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  layoutAndDrawSummaryCard(ctx, ctx, summary, mode, safeHero);
  return canvas;
}

async function refreshImageModalPreview() {
  if (document.fonts?.ready) {
    try { await document.fonts.ready; } catch {}
  }
  currentSummaryCanvas = generateSummaryReceiptCanvas(currentImageMode);
  document.getElementById('generatedSummaryImg').src = currentSummaryCanvas.toDataURL('image/png');
}

function openImageSummaryModal() {
  document.getElementById('imageSummaryModal').classList.remove('hidden');
  syncModalBodyLock();
  refreshImageModalPreview();
}

function closeImageSummaryModal() {
  document.getElementById('imageSummaryModal').classList.add('hidden');
  syncModalBodyLock();
}

function getSafeFileName() {
  const cleaned = (state.partyTitle || 'ร่วมกันกิน').trim().replace(/[\\/:*?"<>|\s]+/g, '-').slice(0, 35) || 'ruam-kan-kin';
  return `สรุปบิล-${cleaned}.png`;
}

function downloadSummaryImage() {
  if (!currentSummaryCanvas) currentSummaryCanvas = generateSummaryReceiptCanvas(currentImageMode);
  const a = document.createElement('a');
  a.download = getSafeFileName();
  a.href = currentSummaryCanvas.toDataURL('image/png');
  document.body.appendChild(a);
  a.click();
  a.remove();
  showToast('💾 บันทึกรูปลงเครื่องเรียบร้อย!');
}

async function copySummaryImageToClipboard() {
  if (!currentSummaryCanvas) currentSummaryCanvas = generateSummaryReceiptCanvas(currentImageMode);
  try {
    const blob = await new Promise((r) => currentSummaryCanvas.toBlob(r, 'image/png'));
    await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
    showToast('📋 คัดลอกรูปแล้ว! กดวาง (Paste) ในแชท LINE ได้เลย');
  } catch {
    downloadSummaryImage();
  }
}

async function nativeShareSummaryImage() {
  if (!currentSummaryCanvas) currentSummaryCanvas = generateSummaryReceiptCanvas(currentImageMode);
  try {
    const blob = await new Promise((r) => currentSummaryCanvas.toBlob(r, 'image/png'));
    const file = new File([blob], getSafeFileName(), { type: 'image/png' });
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      await navigator.share({
        title: `สรุปบิล ${state.partyTitle || 'ร่วมกันกิน'}`,
        files: [file],
      });
      return;
    }
  } catch (err) {
    if (err?.name === 'AbortError') return;
  }
  await copySummaryImageToClipboard();
}

// ==================== SAVED BILLS & SHAREABLE URL ====================

function getSavedBills() {
  try {
    const parsed = JSON.parse(localStorage.getItem(SAVED_BILLS_KEY) || '[]');
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function setSavedBills(list) {
  try {
    localStorage.setItem(SAVED_BILLS_KEY, JSON.stringify(list));
  } catch {}
}

function renderSavedBillsList() {
  const wrap = document.getElementById('savedBillsList');
  const list = getSavedBills();
  if (list.length === 0) {
    wrap.innerHTML = `<div class="empty-state">ยังไม่มีบิลที่กดเก็บเข้าประวัติ (บิลปัจจุบันเซฟอัตโนมัติในเครื่องอยู่แล้วครับ)</div>`;
    return;
  }
  wrap.innerHTML = list
    .map(
      (b) => `
      <div class="saved-bill-row">
        <div>
          <strong>🍻 ${escapeHtml(b.data?.partyTitle || 'ร่วมกันกิน')} — ฿${formatMoney(b.total)}</strong><br />
          <small style="color:#666;">${escapeHtml(b.savedAt)} • ${b.memberCount} คน • ${b.itemCount} รายการ</small>
        </div>
        <div class="saved-bill-actions">
          <button type="button" class="btn-sm" data-load-saved="${b.id}">📂 เปิด</button>
          <button type="button" class="btn-sm danger" data-del-saved="${b.id}">✕</button>
        </div>
      </div>
    `
    )
    .join('');
}

function utf8ToBase64Url(str) {
  const bytes = new TextEncoder().encode(str);
  let bin = '';
  bytes.forEach((b) => { bin += String.fromCharCode(b); });
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function base64UrlToUtf8(b64url) {
  let b64 = b64url.replace(/-/g, '+').replace(/_/g, '/');
  while (b64.length % 4 !== 0) b64 += '=';
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return new TextDecoder().decode(bytes);
}

function encodeStateToUrlToken(st) {
  return utf8ToBase64Url(JSON.stringify(st));
}

function decodeUrlTokenToState(token) {
  const parsed = JSON.parse(base64UrlToUtf8(token));
  if (!parsed || !Array.isArray(parsed.members) || !Array.isArray(parsed.items)) {
    throw new Error('Invalid bill link');
  }
  return parsed;
}

async function shareLiveBillUrl() {
  const token = encodeStateToUrlToken(state);
  const fullUrl = `${window.location.href.split('#')[0]}#bill=${token}`;

  if (navigator.share && /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent)) {
    try {
      await navigator.share({
        title: `บิลร่วมกันกิน: ${state.partyTitle || 'วงเหล้า'}`,
        url: fullUrl,
      });
      return;
    } catch (err) {
      if (err?.name === 'AbortError') return;
    }
  }
  try {
    await navigator.clipboard.writeText(fullUrl);
    showToast('🔗 คัดลอกลิงก์บิลแล้ว! ส่งให้เพื่อนกดเปิดดูบนมือถือได้เลย');
  } catch {
    const ta = document.createElement('textarea');
    ta.value = fullUrl;
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    ta.remove();
    showToast('🔗 คัดลอกลิงก์บิลแล้ว!');
  }
}

function tryLoadSharedBillFromHash() {
  const hash = window.location.hash || '';
  if (!hash.startsWith('#bill=')) return false;
  try {
    state = decodeUrlTokenToState(hash.slice('#bill='.length));
    ensureStateIntegrity();
    uiState.activeStep = 'summary';
    saveState();
    window.history?.replaceState(null, '', window.location.pathname + window.location.search);
    return true;
  } catch {
    return false;
  }
}

// ==================== RESET FORM & BIND EVENTS ====================

function resetExpenseForm() {
  document.getElementById('editingExpenseId').value = '';
  document.getElementById('expenseFormTitle').textContent = 'เพิ่มรายการค่าใช้จ่าย';
  document.getElementById('btnSubmitExpense').textContent = '➕ เพิ่มเข้ารายการบิล';
  document.getElementById('btnCancelEdit').classList.add('hidden');

  document.getElementById('itemNameInput').value = '';
  document.getElementById('itemUnitPriceInput').value = '';
  document.getElementById('itemQtyInput').value = '1';
  document.getElementById('itemDetailInput').value = '';

  uiState.formShares = {};
  state.members.forEach((m) => { uiState.formShares[m.id] = 1; });
  syncFormDefaultPayer();
  syncFormConsumersForCategory(uiState.selectedCategoryInForm);
  renderFormCategorySelector();
  renderFormPayerButtons();
  renderFormConsumers();
  updateLiveFormSubtotal();
}

function initAmbientBubbles() {
  const wrap = document.getElementById('ambientBubbles');
  if (!wrap) return;
  for (let i = 0; i < 14; i++) {
    const b = document.createElement('span');
    b.className = 'beer-bubble';
    const sz = 8 + Math.random() * 18;
    b.style.width = `${sz}px`;
    b.style.height = `${sz}px`;
    b.style.left = `${Math.random() * 100}%`;
    b.style.animationDuration = `${10 + Math.random() * 12}s`;
    b.style.animationDelay = `${Math.random() * 8}s`;
    wrap.appendChild(b);
  }
}

function bindEvents() {
  // Party Meta
  document.getElementById('partyTitleInput').addEventListener('input', (e) => {
    state.partyTitle = e.target.value;
    document.getElementById('summaryPartyTitle').textContent = state.partyTitle.trim() || 'ร่วมกันกิน 🍻';
    saveState();
  });

  document.getElementById('promptPayInput').addEventListener('input', (e) => {
    state.promptPay = e.target.value;
    saveState();
    renderSummaryBoard(computeBillSummary());
  });

  // Top Bar & Mobile Quick Menu Actions
  document.getElementById('btnOpenSettings').addEventListener('click', openSettingsModal);
  document.getElementById('btnMobTopSettings').addEventListener('click', openSettingsModal);
  document.getElementById('btnSummaryOpenSettings').addEventListener('click', openSettingsModal);
  document.getElementById('btnQuickManageCat').addEventListener('click', openSettingsModal);
  document.getElementById('mobBtnSettings').addEventListener('click', openSettingsModal);
  document.getElementById('btnCloseSettings').addEventListener('click', closeSettingsModal);
  document.getElementById('settingsModal').addEventListener('click', (e) => {
    if (e.target.id === 'settingsModal') closeSettingsModal();
  });
  document.getElementById('btnDoneSettings').addEventListener('click', () => {
    readSettingsFromModal();
    closeSettingsModal();
    showToast('✅ บันทึกการตั้งค่าเรียบร้อย!');
  });

  // Mobile Menu Bottom Sheet
  const closeMobMenu = () => {
    document.getElementById('mobileMenuModal').classList.add('hidden');
    syncModalBodyLock();
  };
  document.getElementById('btnOpenMobileMenu').addEventListener('click', () => {
    document.getElementById('mobileMenuModal').classList.remove('hidden');
    syncModalBodyLock();
  });
  document.getElementById('btnCloseMobileMenu').addEventListener('click', closeMobMenu);
  document.getElementById('mobileMenuModal').addEventListener('click', (e) => {
    if (e.target.id === 'mobileMenuModal') closeMobMenu();
  });
  document.getElementById('sheetBtnSettings').addEventListener('click', () => {
    closeMobMenu();
    openSettingsModal();
  });
  document.getElementById('sheetBtnHistory').addEventListener('click', () => {
    closeMobMenu();
    renderSavedBillsList();
    document.getElementById('savedBillsModal').classList.remove('hidden');
    syncModalBodyLock();
  });
  document.getElementById('sheetBtnShareLink').addEventListener('click', () => {
    closeMobMenu();
    shareLiveBillUrl();
  });
  document.getElementById('sheetBtnDemo').addEventListener('click', () => {
    closeMobMenu();
    document.getElementById('btnLoadDemo').click();
  });
  document.getElementById('sheetBtnReset').addEventListener('click', () => {
    closeMobMenu();
    document.getElementById('btnResetAll').click();
  });

  // Hide mobile bottom bar smoothly while typing so keyboard never pushes it into screen middle!
  document.addEventListener('focusin', (e) => {
    const tag = e.target?.tagName;
    if ((tag === 'INPUT' || tag === 'TEXTAREA') && e.target.type !== 'checkbox') {
      document.body.classList.add('keyboard-open');
    }
  });
  document.addEventListener('focusout', () => {
    setTimeout(() => {
      const active = document.activeElement;
      const tag = active?.tagName;
      const stillTyping = (tag === 'INPUT' || tag === 'TEXTAREA') && active.type !== 'checkbox';
      if (!stillTyping) {
        document.body.classList.remove('keyboard-open');
      }
    }, 120);
  });

  // Live update settings when changed inside Settings Modal
  [
    'setDefaultPayer',
    'setPriceMode',
    'setSplitMode',
    'setRoundingMode',
    'setServiceEnable',
    'setServiceRate',
    'setVatEnable',
    'setVatRate',
    'setDiscountVal',
    'setDiscountType',
    'setMobileLayout',
    'setFontScale',
  ].forEach((id) => {
    document.getElementById(id).addEventListener('change', readSettingsFromModal);
    document.getElementById(id).addEventListener('input', readSettingsFromModal);
  });

  // Add / Delete Custom Categories in Settings
  document.getElementById('btnAddCustomCat').addEventListener('click', () => {
    const emoji = document.getElementById('newCatEmojiInput').value.trim() || '🏷️';
    const name = document.getElementById('newCatNameInput').value.trim();
    if (!name) {
      showToast('กรุณาพิมพ์ชื่อหมวดหมู่ก่อนครับ');
      return;
    }
    state.settings.customCategories.push({
      id: uid('cat'),
      name,
      short: name,
      emoji,
      color: '#f97316',
      soft: '#ffedd5',
      isAlcohol: false,
    });
    document.getElementById('newCatEmojiInput').value = '';
    document.getElementById('newCatNameInput').value = '';
    saveState();
    renderCustomCatList();
    renderAll();
    showToast(`➕ เพิ่มหมวด "${emoji} ${name}" แล้ว!`);
  });

  document.getElementById('customCatList').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-del-custom-cat]');
    if (!btn) return;
    const catId = btn.getAttribute('data-del-custom-cat');
    state.settings.customCategories = state.settings.customCategories.filter((c) => c.id !== catId);
    state.items.forEach((it) => {
      if (it.category === catId) it.category = 'other';
    });
    saveState();
    renderCustomCatList();
    renderAll();
  });

  // Demo & Reset
  document.getElementById('btnLoadDemo').addEventListener('click', () => {
    state = createDemoState();
    uiState.activeCategoryFilter = 'all';
    uiState.activeStep = 'items';
    resetExpenseForm();
    saveState();
    renderAll();
    showToast('✨ โหลดตัวอย่างบิลเรียบร้อย!');
  });

  document.getElementById('btnResetAll').addEventListener('click', () => {
    if (!confirm('ต้องการล้างข้อมูลเพื่อเริ่มบิลใหม่ใช่ไหม?')) return;
    state = createBlankState();
    uiState.activeCategoryFilter = 'all';
    uiState.activeStep = 'people';
    resetExpenseForm();
    saveState();
    renderAll();
    showToast('🧹 เริ่มบิลใหม่แล้ว! ใส่ชื่อคนในกลุ่มได้เลย');
  });

  // Step Navigation (Top & Bottom & Next Buttons)
  document.getElementById('topStepSwitcher').addEventListener('click', (e) => {
    const tab = e.target.closest('[data-step-tab]');
    if (tab) setActiveStep(tab.getAttribute('data-step-tab'));
  });

  document.getElementById('mobileBottomNav').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-mob-step]');
    if (btn) setActiveStep(btn.getAttribute('data-mob-step'));
  });

  document.querySelectorAll('[data-goto-step]').forEach((btn) => {
    btn.addEventListener('click', () => setActiveStep(btn.getAttribute('data-goto-step')));
  });

  // Step 1: Add / Toggle / Delete Person
  document.getElementById('addMemberForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const input = document.getElementById('memberNameInput');
    const name = input.value.trim();
    if (!name) return;

    const av = AVATAR_POOL[state.members.length % AVATAR_POOL.length];
    const newMember = {
      id: uid('m'),
      name,
      emoji: av.emoji,
      color: av.color,
      drinksAlcohol: true,
    };
    state.members.push(newMember);
    uiState.formShares[newMember.id] = 1;
    uiState.selectedConsumerIdsInForm.push(newMember.id);

    input.value = '';
    saveState();
    renderAll();
    showToast(`➕ เพิ่ม "${name}" เข้ากลุ่มแล้ว`);
  });

  document.getElementById('membersGrid').addEventListener('click', (e) => {
    const drinkBtn = e.target.closest('[data-toggle-drink]');
    if (drinkBtn) {
      const mId = drinkBtn.getAttribute('data-toggle-drink');
      const member = state.members.find((m) => m.id === mId);
      if (!member) return;
      member.drinksAlcohol = !member.drinksAlcohol;

      // Update existing alcohol items automatically!
      state.items.forEach((item) => {
        const cat = getCategory(item.category);
        if (!cat.isAlcohol) return;
        if (!member.drinksAlcohol && item.consumerIds.includes(mId) && item.consumerIds.length > 1) {
          item.consumerIds = item.consumerIds.filter((id) => id !== mId);
        } else if (member.drinksAlcohol && !item.consumerIds.includes(mId)) {
          item.consumerIds.push(mId);
        }
      });

      if (!document.getElementById('editingExpenseId').value) {
        syncFormConsumersForCategory(uiState.selectedCategoryInForm);
      }
      saveState();
      renderAll();
      showToast(
        member.drinksAlcohol
          ? `🍺 ตั้งค่า "${member.name}" เป็นคนกินเหล้า/เบียร์แล้ว`
          : `🥤 ตั้งค่า "${member.name}" เป็นคนไม่ดื่มแอลกอฮอล์ (ไม่หารค่าเหล้า/เบียร์)`
      );
      return;
    }

    const delBtn = e.target.closest('[data-del-member]');
    if (delBtn) {
      if (state.members.length <= 1) {
        showToast('⚠️ ต้องมีคนในกลุ่มอย่างน้อย 1 คนครับ');
        return;
      }
      const mId = delBtn.getAttribute('data-del-member');
      state.members = state.members.filter((m) => m.id !== mId);
      state.items.forEach((it) => {
        it.consumerIds = it.consumerIds.filter((id) => id !== mId);
        if (it.consumerIds.length === 0 && state.members[0]) {
          it.consumerIds = [state.members[0].id];
        }
        if (it.payerId === mId) it.payerId = '';
      });
      saveState();
      renderAll();
    }
  });

  // Step 2: Quick Presets
  document.getElementById('quickPresetsList').addEventListener('click', (e) => {
    const chip = e.target.closest('[data-preset-idx]');
    if (!chip) return;
    const p = QUICK_PRESETS[Number(chip.getAttribute('data-preset-idx'))];
    if (!p) return;

    uiState.selectedCategoryInForm = p.category;
    syncFormConsumersForCategory(p.category);
    document.getElementById('itemNameInput').value = p.name;
    document.getElementById('itemUnitPriceInput').value = p.price;
    document.getElementById('itemQtyInput').value = '1';

    renderFormCategorySelector();
    renderFormConsumers();
    updateLiveFormSubtotal();
  });

  // Form Category Click
  document.getElementById('formCategorySelector').addEventListener('click', (e) => {
    const card = e.target.closest('[data-select-form-cat]');
    if (!card) return;
    uiState.selectedCategoryInForm = card.getAttribute('data-select-form-cat');
    if (!document.getElementById('editingExpenseId').value) {
      syncFormConsumersForCategory(uiState.selectedCategoryInForm);
    }
    renderFormCategorySelector();
    renderFormConsumers();
    updateLiveFormSubtotal();
  });

  // Form Payer Click (Visual Buttons!)
  document.getElementById('formPayerButtons').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-pick-payer]');
    if (!btn) return;
    uiState.selectedPayerInForm = btn.getAttribute('data-pick-payer');
    renderFormPayerButtons();
  });

  // Form Consumer Click + Portion Stepper
  document.getElementById('formConsumerChips').addEventListener('click', (e) => {
    const portionBtn = e.target.closest('[data-portion-member]');
    if (portionBtn) {
      e.stopPropagation();
      const mId = portionBtn.getAttribute('data-portion-member');
      const delta = parseInt(portionBtn.getAttribute('data-portion-delta'), 10) || 0;
      const cur = Math.max(1, Number(uiState.formShares[mId]) || 1);
      uiState.formShares[mId] = Math.max(1, Math.min(99, cur + delta));
      renderFormConsumers();
      updateLiveFormSubtotal();
      return;
    }

    const card = e.target.closest('[data-form-consumer]');
    if (!card) return;
    const mId = card.getAttribute('data-form-consumer');
    if (uiState.selectedConsumerIdsInForm.includes(mId)) {
      uiState.selectedConsumerIdsInForm = uiState.selectedConsumerIdsInForm.filter((id) => id !== mId);
    } else {
      uiState.selectedConsumerIdsInForm.push(mId);
    }
    renderFormConsumers();
    updateLiveFormSubtotal();
  });

  // Quick Select Helpers
  document.getElementById('btnSelectAllMembers').addEventListener('click', () => {
    uiState.selectedConsumerIdsInForm = state.members.map((m) => m.id);
    renderFormConsumers();
    updateLiveFormSubtotal();
  });

  document.getElementById('btnSelectDrinkersOnly').addEventListener('click', () => {
    const drinkers = state.members.filter((m) => m.drinksAlcohol).map((m) => m.id);
    uiState.selectedConsumerIdsInForm = drinkers;
    renderFormConsumers();
    updateLiveFormSubtotal();
  });

  document.getElementById('btnClearMembers').addEventListener('click', () => {
    uiState.selectedConsumerIdsInForm = [];
    renderFormConsumers();
    updateLiveFormSubtotal();
  });

  // Price & Qty Live Updates
  document.getElementById('itemUnitPriceInput').addEventListener('input', () => {
    renderFormConsumers();
    updateLiveFormSubtotal();
  });
  document.getElementById('itemQtyInput').addEventListener('input', () => {
    renderFormConsumers();
    updateLiveFormSubtotal();
  });

  document.getElementById('btnQtyMinus').addEventListener('click', () => {
    const el = document.getElementById('itemQtyInput');
    el.value = String(Math.max(1, (parseInt(el.value, 10) || 1) - 1));
    renderFormConsumers();
    updateLiveFormSubtotal();
  });

  document.getElementById('btnQtyPlus').addEventListener('click', () => {
    const el = document.getElementById('itemQtyInput');
    el.value = String(Math.min(999, (parseInt(el.value, 10) || 1) + 1));
    renderFormConsumers();
    updateLiveFormSubtotal();
  });

  document.getElementById('btnCancelEdit').addEventListener('click', resetExpenseForm);

  // Submit Add / Edit Item
  document.getElementById('expenseForm').addEventListener('submit', (e) => {
    e.preventDefault();
    if (uiState.selectedConsumerIdsInForm.length === 0) {
      showToast('⚠️ กรุณาติ๊กเลือกคนที่กิน/ใช้อย่างน้อย 1 คนครับ');
      return;
    }

    const name = document.getElementById('itemNameInput').value.trim();
    const unitPrice = parseFloat(document.getElementById('itemUnitPriceInput').value) || 0;
    const qty =
      state.settings.priceMode === 'unit'
        ? Math.max(1, parseInt(document.getElementById('itemQtyInput').value, 10) || 1)
        : 1;
    const detail = document.getElementById('itemDetailInput').value.trim();
    const editingId = document.getElementById('editingExpenseId').value;

    const sharesCopy = {};
    uiState.selectedConsumerIdsInForm.forEach((id) => {
      sharesCopy[id] = Math.max(1, Number(uiState.formShares[id]) || 1);
    });

    if (editingId) {
      const idx = state.items.findIndex((it) => it.id === editingId);
      if (idx !== -1) {
        state.items[idx] = {
          ...state.items[idx],
          name,
          detail,
          category: uiState.selectedCategoryInForm,
          unitPrice,
          qty,
          payerId: uiState.selectedPayerInForm,
          consumerIds: [...uiState.selectedConsumerIdsInForm],
          shares: sharesCopy,
        };
      }
      showToast(`✅ แก้ไข "${name}" เรียบร้อย!`);
    } else {
      state.items.push({
        id: uid('i'),
        name,
        detail,
        category: uiState.selectedCategoryInForm,
        unitPrice,
        qty,
        payerId: uiState.selectedPayerInForm,
        consumerIds: [...uiState.selectedConsumerIdsInForm],
        shares: sharesCopy,
      });
      showToast(`➕ เพิ่ม "${name}" ลงบิลแล้ว!`);
    }

    resetExpenseForm();
    saveState();
    renderAll();
  });

  // Filter Pills
  document.getElementById('expenseFilterPills').addEventListener('click', (e) => {
    const pill = e.target.closest('[data-filter-cat]');
    if (!pill) return;
    uiState.activeCategoryFilter = pill.getAttribute('data-filter-cat');
    renderAll();
  });

  // Inline Expense List Actions (Change Payer / Toggle Consumer / Edit / Delete)
  document.getElementById('expensesContainer').addEventListener('click', (e) => {
    const payerBtn = e.target.closest('[data-inline-payer-item]');
    if (payerBtn) {
      const itemId = payerBtn.getAttribute('data-inline-payer-item');
      const payerId = payerBtn.getAttribute('data-inline-payer-id') || '';
      const item = state.items.find((it) => it.id === itemId);
      if (!item) return;
      item.payerId = payerId;
      saveState();
      renderAll();
      return;
    }

    const inlineBtn = e.target.closest('[data-inline-item]');
    if (inlineBtn) {
      const itemId = inlineBtn.getAttribute('data-inline-item');
      const memberId = inlineBtn.getAttribute('data-inline-member');
      const item = state.items.find((it) => it.id === itemId);
      if (!item) return;

      if (item.consumerIds.includes(memberId)) {
        if (item.consumerIds.length <= 1) {
          showToast('⚠️ ต้องมีคนกินอย่างน้อย 1 คนครับ');
          return;
        }
        item.consumerIds = item.consumerIds.filter((id) => id !== memberId);
      } else {
        item.consumerIds.push(memberId);
      }
      saveState();
      renderAll();
      return;
    }

    const editBtn = e.target.closest('[data-edit-item]');
    if (editBtn) {
      const item = state.items.find((it) => it.id === editBtn.getAttribute('data-edit-item'));
      if (!item) return;
      if (item.qty > 1 && state.settings.priceMode !== 'unit') {
        state.settings.priceMode = 'unit';
        applyDisplaySettings();
      }

      document.getElementById('editingExpenseId').value = item.id;
      document.getElementById('expenseFormTitle').textContent = `✏️ แก้ไข: ${item.name}`;
      document.getElementById('btnSubmitExpense').textContent = '💾 บันทึกการแก้ไข';
      document.getElementById('btnCancelEdit').classList.remove('hidden');

      uiState.selectedCategoryInForm = item.category;
      uiState.selectedPayerInForm = item.payerId || '';
      uiState.selectedConsumerIdsInForm = [...item.consumerIds];
      uiState.formShares = { ...(item.shares || {}) };

      document.getElementById('itemNameInput').value = item.name;
      document.getElementById('itemUnitPriceInput').value = item.unitPrice;
      document.getElementById('itemQtyInput').value = item.qty || 1;
      document.getElementById('itemDetailInput').value = item.detail || '';

      renderFormCategorySelector();
      renderFormPayerButtons();
      renderFormConsumers();
      updateLiveFormSubtotal();
      document.getElementById('paneItems').scrollIntoView({ behavior: 'smooth' });
      return;
    }

    const delBtn = e.target.closest('[data-del-item]');
    if (delBtn) {
      const itemId = delBtn.getAttribute('data-del-item');
      state.items = state.items.filter((it) => it.id !== itemId);
      if (document.getElementById('editingExpenseId').value === itemId) resetExpenseForm();
      saveState();
      renderAll();
      showToast('🗑️ ลบรายการแล้ว');
    }
  });

  // Person Summary Expand
  document.getElementById('personSummaryList').addEventListener('click', (e) => {
    const card = e.target.closest('[data-person-card]');
    if (!card) return;
    const mId = card.getAttribute('data-person-card');
    if (uiState.expandedPersonIds.has(mId)) uiState.expandedPersonIds.delete(mId);
    else uiState.expandedPersonIds.add(mId);
    renderSummaryBoard(computeBillSummary());
  });

  // Image Modal & Sharing
  document.getElementById('btnOpenImageModal').addEventListener('click', openImageSummaryModal);
  document.getElementById('btnCloseImageModal').addEventListener('click', closeImageSummaryModal);
  document.getElementById('imageSummaryModal').addEventListener('click', (e) => {
    if (e.target.id === 'imageSummaryModal') closeImageSummaryModal();
  });
  document.getElementById('btnModeCompact').addEventListener('click', () => {
    currentImageMode = 'compact';
    document.getElementById('btnModeCompact').classList.add('active');
    document.getElementById('btnModeDetailed').classList.remove('active');
    refreshImageModalPreview();
  });
  document.getElementById('btnModeDetailed').addEventListener('click', () => {
    currentImageMode = 'detailed';
    document.getElementById('btnModeDetailed').classList.add('active');
    document.getElementById('btnModeCompact').classList.remove('active');
    refreshImageModalPreview();
  });
  document.getElementById('btnDownloadImage').addEventListener('click', downloadSummaryImage);
  document.getElementById('btnCopyImageClipboard').addEventListener('click', copySummaryImageToClipboard);
  document.getElementById('btnNativeShareImage').addEventListener('click', nativeShareSummaryImage);

  document.getElementById('btnCopyLineSummary').addEventListener('click', async () => {
    const text = buildLineSummaryText();
    try {
      await navigator.clipboard.writeText(text);
      showToast('💬 คัดลอกข้อความสรุปแล้ว! วางส่งใน LINE ได้เลย');
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
      showToast('💬 คัดลอกข้อความสรุปแล้ว!');
    }
  });

  document.getElementById('btnCopyShareableLink').addEventListener('click', shareLiveBillUrl);
  document.getElementById('btnModalShareLink').addEventListener('click', shareLiveBillUrl);
  document.getElementById('btnPrintReceipt').addEventListener('click', () => window.print());

  // Saved Bills Modal
  const closeSavedModal = () => {
    document.getElementById('savedBillsModal').classList.add('hidden');
    syncModalBodyLock();
  };
  document.getElementById('btnOpenSavedBills').addEventListener('click', () => {
    renderSavedBillsList();
    document.getElementById('savedBillsModal').classList.remove('hidden');
    syncModalBodyLock();
  });
  document.getElementById('btnCloseSavedBills').addEventListener('click', closeSavedModal);
  document.getElementById('savedBillsModal').addEventListener('click', (e) => {
    if (e.target.id === 'savedBillsModal') closeSavedModal();
  });
  document.getElementById('btnSaveCurrentSnapshot').addEventListener('click', () => {
    const summary = computeBillSummary();
    const list = getSavedBills();
    list.unshift({
      id: uid('bill'),
      savedAt: new Date().toLocaleString('th-TH', { dateStyle: 'medium', timeStyle: 'short' }),
      total: summary.grandTotal,
      memberCount: state.members.length,
      itemCount: state.items.length,
      data: JSON.parse(JSON.stringify(state)),
    });
    setSavedBills(list.slice(0, 25));
    renderSavedBillsList();
    showToast('💾 เก็บบิลนี้เข้าประวัติเรียบร้อย!');
  });
  document.getElementById('savedBillsList').addEventListener('click', (e) => {
    const loadBtn = e.target.closest('[data-load-saved]');
    if (loadBtn) {
      const found = getSavedBills().find((b) => b.id === loadBtn.getAttribute('data-load-saved'));
      if (found?.data) {
        state = JSON.parse(JSON.stringify(found.data));
        ensureStateIntegrity();
        resetExpenseForm();
        saveState();
        renderAll();
        closeSavedModal();
        showToast('📂 เปิดบิลจากประวัติแล้ว!');
      }
      return;
    }
    const delBtn = e.target.closest('[data-del-saved]');
    if (delBtn) {
      setSavedBills(getSavedBills().filter((b) => b.id !== delBtn.getAttribute('data-del-saved')));
      renderSavedBillsList();
    }
  });

  // Close modals on Escape
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeSettingsModal();
      closeImageSummaryModal();
      closeSavedModal();
      closeMobMenu();
    }
  });
}

// Initialize
document.addEventListener('DOMContentLoaded', () => {
  const fromLink = tryLoadSharedBillFromHash();
  if (!fromLink) loadState();
  initAmbientBubbles();
  resetExpenseForm();
  if (state.members.some((m) => m.id === 'm_ploy')) {
    uiState.expandedPersonIds.add('m_ploy');
  }
  bindEvents();
  renderAll();
  if (fromLink) {
    showToast('🔗 เปิดบิลที่เพื่อนส่งมาให้เรียบร้อย!');
  }
});
