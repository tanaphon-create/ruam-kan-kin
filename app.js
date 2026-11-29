/**
 * ร่วมกันกิน (Ruam Kan Kin) — Party & Hangout Bill Splitter
 * ระบบคำนวณและหารค่าใช้จ่ายวงเหล้า เบียร์ และกับแกล้มแบบแยกประเภท/รายคน
 */

const STORAGE_KEY = 'ruam_kan_kin_state_v1';
const SAVED_BILLS_KEY = 'ruam_kan_kin_saved_bills_v1';

const CATEGORIES = [
  {
    id: 'beer',
    name: 'เบียร์ & เหล้า',
    short: 'แอลกอฮอล์',
    emoji: '🍺',
    img: './public/images/cat-beer.jpg',
    color: '#f08000',
    soft: '#fff0cc',
  },
  {
    id: 'food',
    name: 'กับแกล้ม & อาหาร',
    short: 'กับแกล้ม',
    emoji: '🍢',
    img: './public/images/cat-food.jpg',
    color: '#ff595e',
    soft: '#ffe5e6',
  },
  {
    id: 'mixer',
    name: 'มิกเซอร์ & น้ำแข็ง',
    short: 'มิกเซอร์/น้ำ',
    emoji: '🧊',
    img: './public/images/cat-mixer.jpg',
    color: '#06b6d4',
    soft: '#dff7fc',
  },
  {
    id: 'special',
    name: 'เนื้อ / เมนูเฉพาะ',
    short: 'เมนูเฉพาะ',
    emoji: '🥩',
    img: './public/images/cat-special.jpg',
    color: '#e63946',
    soft: '#ffe0e6',
  },
  {
    id: 'other',
    name: 'ค่าห้อง / อื่นๆ',
    short: 'อื่นๆ',
    emoji: '🎤',
    img: './public/images/cat-other.jpg',
    color: '#8338ec',
    soft: '#efe3ff',
  },
];

const QUICK_PRESETS = [
  { label: '🍺 เบียร์ทาวเวอร์ 3L', name: 'เบียร์สด ทาวเวอร์ 3 ลิตร', category: 'beer', price: 690, qty: 1, detail: 'โปรทาวเวอร์สดชื่น' },
  { label: '🍻 เบียร์ขวดใหญ่ x3', name: 'เบียร์ขวดใหญ่ (โปร 3 ขวด)', category: 'beer', price: 299, qty: 1, detail: 'โปร 3 ขวด' },
  { label: '🥃 เหล้าแบน', name: 'เหล้า 1 แบน', category: 'beer', price: 380, qty: 1, detail: '' },
  { label: '🧊 โซดา + น้ำแข็ง', name: 'ชุดโซดา 6 ขวด + น้ำแข็งถังใหญ่', category: 'mixer', price: 180, qty: 1, detail: 'เติมตลอดคืน' },
  { label: '🥤 โค้ก / น้ำเปล่า', name: 'โค้กเหยือก + น้ำเปล่า', category: 'mixer', price: 110, qty: 1, detail: 'สำหรับสายไม่ดื่มและมิกซ์' },
  { label: '🍗 เอ็นข้อไก่ทอด', name: 'เอ็นข้อไก่ทอดงา + เฟรนช์ฟรายส์', category: 'food', price: 220, qty: 1, detail: 'กับแกล้มจานหลัก' },
  { label: '🐷 หมูสามชั้นทอดน้ำปลา', name: 'หมูสามชั้นทอดน้ำปลา + ยำวุ้นเส้น', category: 'food', price: 280, qty: 1, detail: '' },
  { label: '🥩 ลิ้นวัวย่างจิ้มแจ่ว', name: 'เสือร้องไห้ / ลิ้นวัวย่างจิ้มแจ่ว', category: 'special', price: 320, qty: 1, detail: 'เฉพาะคนกินเนื้อวัว' },
  { label: '🎤 ค่าห้องคาราโอเกะ', name: 'ค่าห้องคาราโอเกะ VIP', category: 'other', price: 500, qty: 1, detail: 'เหมาห้อง 3 ชม.' },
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
  { emoji: '🐼', color: '#3b82f6' },
  { emoji: '🐸', color: '#14b8a6' },
];

// Preset mapping -> default categories
const MEMBER_PRESETS = {
  all: ['beer', 'food', 'mixer', 'special', 'other'],
  nonalc: ['food', 'mixer', 'special', 'other'],
  nobeef: ['beer', 'food', 'mixer', 'other'],
  foodonly: ['food'],
  custom: [],
};

// Application State
let state = createDemoState();
let uiState = {
  selectedCategoryInForm: 'beer',
  selectedConsumerIdsInForm: [],
  activeCategoryFilter: 'all',
  expandedPersonIds: new Set(),
  activeMobileTab: 'list',
};

function uid(prefix = 'id') {
  return `${prefix}_${Math.random().toString(36).slice(2, 8)}_${Date.now().toString(36)}`;
}

function createDemoState() {
  return {
    partyTitle: 'ศุกร์หรรษา ร้านชิลล์ริมน้ำ 🍻',
    promptPay: '089-123-4567 (พร้อมเพย์ ต้น)',
    serviceCharge: false,
    vat: false,
    discount: 0,
    roundUp: false,
    members: [
      {
        id: 'm_ton',
        name: 'ต้น (สายดื่ม)',
        emoji: '🍻',
        color: '#f08000',
        categories: ['beer', 'food', 'mixer', 'special', 'other'],
      },
      {
        id: 'm_boy',
        name: 'บอย (สายแข็ง)',
        emoji: '🎸',
        color: '#ff595e',
        categories: ['beer', 'food', 'mixer', 'special', 'other'],
      },
      {
        id: 'm_ploy',
        name: 'พลอย (ไม่ดื่มแอลฯ)',
        emoji: '🥤',
        color: '#06b6d4',
        categories: ['food', 'mixer', 'special', 'other'],
      },
      {
        id: 'm_new',
        name: 'นิว (ไม่กินเนื้อ)',
        emoji: '🦁',
        color: '#8338ec',
        categories: ['beer', 'food', 'mixer', 'other'],
      },
      {
        id: 'm_kong',
        name: 'ก้อง (ตามมาดึก)',
        emoji: '🐯',
        color: '#10b981',
        categories: ['beer', 'food'],
      },
    ],
    items: [
      {
        id: 'i_1',
        name: 'เบียร์สด ทาวเวอร์ 3 ลิตร',
        detail: 'เปิดโต๊ะรอบแรก เย็นเจี๊ยบ',
        category: 'beer',
        unitPrice: 690,
        qty: 1,
        payerId: 'm_ton',
        consumerIds: ['m_ton', 'm_boy', 'm_new'],
      },
      {
        id: 'i_2',
        name: 'เบียร์ขวดใหญ่ (สั่งเพิ่มรอบดึก)',
        detail: 'ก้องตามมาสมทบพอดี',
        category: 'beer',
        unitPrice: 115,
        qty: 4,
        payerId: 'm_ton',
        consumerIds: ['m_ton', 'm_boy', 'm_new', 'm_kong'],
      },
      {
        id: 'i_3',
        name: 'ชุดน้ำแข็งถังใหญ่ + โซดา + โค้กเหยือก',
        detail: 'น้ำแข็ง 2 ถัง + โซดา 6 + โค้ก 1 เหยือก',
        category: 'mixer',
        unitPrice: 260,
        qty: 1,
        payerId: 'm_boy',
        consumerIds: ['m_ton', 'm_boy', 'm_ploy', 'm_new', 'm_kong'],
      },
      {
        id: 'i_4',
        name: 'เอ็นข้อไก่ทอด + หมูสามชั้นทอดน้ำปลา + ยำรวม',
        detail: 'กับแกล้มกองกลางกินด้วยกันทุกคน',
        category: 'food',
        unitPrice: 480,
        qty: 1,
        payerId: 'm_ton',
        consumerIds: ['m_ton', 'm_boy', 'm_ploy', 'm_new', 'm_kong'],
      },
      {
        id: 'i_5',
        name: 'เนื้อวากิวย่างจิ้มแจ่วกระทะร้อน',
        detail: 'นิวกับก้องไม่ได้กินจานนี้',
        category: 'special',
        unitPrice: 360,
        qty: 1,
        payerId: 'm_ton',
        consumerIds: ['m_ton', 'm_boy', 'm_ploy'],
      },
      {
        id: 'i_6',
        name: 'ค่าห้องคาราโอเกะ VIP',
        detail: 'ร้องเพลงฉ่ำๆ ทั้งแก๊ง',
        category: 'other',
        unitPrice: 500,
        qty: 1,
        payerId: 'm_boy',
        consumerIds: ['m_ton', 'm_boy', 'm_ploy', 'm_new', 'm_kong'],
      },
    ],
  };
}

function createBlankState() {
  return {
    partyTitle: 'วงเหล้าศุกร์นี้ 🍻',
    promptPay: '',
    serviceCharge: false,
    vat: false,
    discount: 0,
    roundUp: false,
    members: [
      {
        id: uid('m'),
        name: 'เพื่อนคนที่ 1',
        emoji: '🍻',
        color: '#f08000',
        categories: ['beer', 'food', 'mixer', 'special', 'other'],
      },
      {
        id: uid('m'),
        name: 'เพื่อนคนที่ 2 (ไม่ดื่ม)',
        emoji: '🥤',
        color: '#06b6d4',
        categories: ['food', 'mixer', 'special', 'other'],
      },
    ],
    items: [],
  };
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
    console.warn('Could not load saved state:', err);
  }
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (err) {
    console.warn('Could not save state:', err);
  }
}

// Helpers
function getCategory(catId) {
  return CATEGORIES.find((c) => c.id === catId) || CATEGORIES[0];
}

function formatMoney(num) {
  const safe = Number.isFinite(num) ? num : 0;
  return safe.toLocaleString('th-TH', {
    minimumFractionDigits: safe % 1 === 0 ? 0 : 2,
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
    el.style.transform = 'translateY(10px)';
    el.style.transition = 'all 0.25s ease';
    setTimeout(() => el.remove(), 260);
  }, 2900);
}

// Decorative beer bubbles
function initAmbientBubbles() {
  const wrap = document.getElementById('ambientBubbles');
  if (!wrap) return;
  const count = 18;
  for (let i = 0; i < count; i++) {
    const b = document.createElement('span');
    b.className = 'beer-bubble';
    const size = 8 + Math.random() * 20;
    b.style.width = `${size}px`;
    b.style.height = `${size}px`;
    b.style.left = `${Math.random() * 100}%`;
    b.style.animationDuration = `${9 + Math.random() * 14}s`;
    b.style.animationDelay = `${Math.random() * 10}s`;
    wrap.appendChild(b);
  }
}

// Sync Form Consumers from Category Preferences
function syncFormConsumersByCategory(catId) {
  const eligible = state.members
    .filter((m) => m.categories.includes(catId))
    .map((m) => m.id);
  uiState.selectedConsumerIdsInForm =
    eligible.length > 0 ? eligible : state.members.map((m) => m.id);
}

// Core Bill Calculation Engine
function computeBillSummary() {
  const validMemberIds = new Set(state.members.map((m) => m.id));

  // Category totals
  const categoryStats = {};
  CATEGORIES.forEach((c) => {
    categoryStats[c.id] = { total: 0, count: 0 };
  });

  // Member accumulators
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
    const itemTotal = (Number(item.unitPrice) || 0) * (Number(item.qty) || 1);
    rawSubtotal += itemTotal;

    if (categoryStats[item.category]) {
      categoryStats[item.category].total += itemTotal;
      categoryStats[item.category].count += 1;
    }

    if (item.payerId && memberMap[item.payerId]) {
      memberMap[item.payerId].paidUpfront += itemTotal;
    }

    const activeConsumers = item.consumerIds.filter((id) => validMemberIds.has(id));
    const headCount = activeConsumers.length;
    const sharePerPerson = headCount > 0 ? itemTotal / headCount : 0;

    state.members.forEach((m) => {
      if (activeConsumers.includes(m.id)) {
        memberMap[m.id].rawShare += sharePerPerson;
        memberMap[m.id].itemsJoined.push({
          id: item.id,
          name: item.name,
          category: item.category,
          share: sharePerPerson,
          headCount,
        });
      } else {
        memberMap[m.id].itemsSkipped.push(item.name);
      }
    });
  });

  const serviceAmount = state.serviceCharge ? rawSubtotal * 0.1 : 0;
  const vatAmount = state.vat ? (rawSubtotal + serviceAmount) * 0.07 : 0;
  const discountAmount = Math.min(
    Math.max(0, Number(state.discount) || 0),
    rawSubtotal + serviceAmount + vatAmount
  );
  const grandTotal = Math.max(0, rawSubtotal + serviceAmount + vatAmount - discountAmount);

  // Proportional scaling per member based on what they actually ate/drank
  state.members.forEach((m) => {
    const rec = memberMap[m.id];
    const ratio = rawSubtotal > 0 ? rec.rawShare / rawSubtotal : 0;
    rec.netShare = grandTotal * ratio;
    rec.displayShare = state.roundUp ? Math.ceil(rec.netShare) : rec.netShare;
  });

  // Also adjust paidUpfront proportionally if restaurant added SC/VAT/Discount and payers paid bill
  // Compute who paid upfront vs netShare for settlement
  const totalPaidAssigned = Object.values(memberMap).reduce((acc, r) => acc + r.paidUpfront, 0);
  const settlements = [];

  if (totalPaidAssigned > 0 && rawSubtotal > 0) {
    // Scale each payer's upfront payment proportionally to grandTotal if modifiers exist,
    // only for the portion covered by assigned items
    const modifierScale = grandTotal / rawSubtotal;
    const balances = state.members.map((m) => {
      const rec = memberMap[m.id];
      const effectivePaid = rec.paidUpfront * modifierScale;
      const targetPay = state.roundUp ? rec.displayShare : rec.netShare;
      return {
        id: m.id,
        name: m.name,
        net: effectivePaid - targetPay, // >0 creditor (should receive), <0 debtor (should pay)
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
          amount: state.roundUp ? Math.ceil(pay) : pay,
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

// ==================== RENDER FUNCTIONS ====================

function renderAll() {
  const summary = computeBillSummary();

  // Sync top inputs
  const partyTitleInput = document.getElementById('partyTitleInput');
  const promptPayInput = document.getElementById('promptPayInput');
  if (document.activeElement !== partyTitleInput) {
    partyTitleInput.value = state.partyTitle || '';
  }
  if (document.activeElement !== promptPayInput) {
    promptPayInput.value = state.promptPay || '';
  }

  document.getElementById('summaryPartyTitle').textContent =
    state.partyTitle?.trim() || 'ร่วมกันกิน 🍻';

  // Hero Stats
  document.getElementById('heroGrandTotal').textContent = `฿${formatMoney(summary.grandTotal)}`;
  document.getElementById('heroItemCount').textContent = `${state.items.length} รายการ`;
  document.getElementById('heroMemberCount').textContent = `${state.members.length} คน`;

  renderCategoryShowcase(summary);
  renderMembers();
  renderQuickPresets();
  renderFormCategorySelector();
  renderFormPayerSelect();
  renderFormConsumerChips();
  updateLiveFormSubtotal();
  renderExpenseFilters();
  renderExpensesList();
  renderModifiers(summary);
  renderSummaryBoard(summary);
  renderMobileNavState(summary);
}

function renderMobileNavState(summary) {
  const badgeMembers = document.getElementById('mobBadgeMembers');
  const badgeItems = document.getElementById('mobBadgeItems');
  const badgeTotal = document.getElementById('mobBadgeTotal');
  if (badgeMembers) badgeMembers.textContent = String(state.members.length);
  if (badgeItems) badgeItems.textContent = String(state.items.length);
  if (badgeTotal) {
    badgeTotal.textContent =
      summary.grandTotal > 0 ? `฿${formatMoney(summary.grandTotal)}` : 'เช็คบิล';
  }

  document.querySelectorAll('[data-pane]').forEach((pane) => {
    const isMatch = pane.getAttribute('data-pane') === uiState.activeMobileTab;
    pane.classList.toggle('mob-active', isMatch);
  });

  document.querySelectorAll('[data-mob-tab]').forEach((btn) => {
    const isMatch = btn.getAttribute('data-mob-tab') === uiState.activeMobileTab;
    btn.classList.toggle('active', isMatch);
  });
}

function setMobileTab(tabName, shouldScroll = true) {
  uiState.activeMobileTab = tabName;
  renderMobileNavState(computeBillSummary());
  if (shouldScroll && window.innerWidth <= 860) {
    const mainEl = document.getElementById('workspaceMain');
    if (mainEl) {
      mainEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }
}

function renderCategoryShowcase(summary) {
  const grid = document.getElementById('categoryShowcaseGrid');
  grid.innerHTML = CATEGORIES.map((cat) => {
    const st = summary.categoryStats[cat.id] || { total: 0, count: 0 };
    const pct = summary.rawSubtotal > 0 ? Math.round((st.total / summary.rawSubtotal) * 100) : 0;
    const isActive = uiState.activeCategoryFilter === cat.id;

    return `
      <div class="cat-showcase-card ${isActive ? 'active' : ''}"
           style="--cat-color: ${cat.color}"
           data-cat-card="${cat.id}"
           title="คลิกเพื่อกรองดูหมวด ${escapeHtml(cat.name)}">
        <div class="cat-card-top">
          <img src="${cat.img}" alt="${escapeHtml(cat.name)}" class="cat-thumb" />
          <div class="cat-card-info">
            <div class="cat-card-name">${cat.emoji} ${escapeHtml(cat.name)}</div>
            <div class="cat-card-count">${st.count} รายการ (${pct}%)</div>
          </div>
        </div>
        <div class="cat-card-amount">฿${formatMoney(st.total)}</div>
        <div class="cat-progress-track">
          <div class="cat-progress-bar" style="width: ${pct}%"></div>
        </div>
      </div>
    `;
  }).join('');
}

function renderMembers() {
  const grid = document.getElementById('membersGrid');
  if (state.members.length === 0) {
    grid.innerHTML = `<div class="empty-state">ยังไม่มีสมาชิกในวง เพิ่มชื่อเพื่อนด้านบนได้เลย! 🍻</div>`;
    return;
  }

  grid.innerHTML = state.members
    .map((m) => {
      const catPills = CATEGORIES.map((cat) => {
        const isOn = m.categories.includes(cat.id);
        return `
          <button type="button"
                  class="member-cat-pill ${isOn ? 'on' : 'off'}"
                  style="--pill-color: ${cat.color}; --pill-bg: ${cat.soft}"
                  data-toggle-member-cat="${m.id}"
                  data-cat-id="${cat.id}"
                  title="คลิกเพื่อเปิด/ปิดหมวด ${escapeHtml(cat.name)} สำหรับ ${escapeHtml(m.name)}">
            ${cat.emoji} ${escapeHtml(cat.short)}
          </button>
        `;
      }).join('');

      return `
        <div class="member-card">
          <div class="member-card-top">
            <div class="member-identity">
              <div class="member-avatar" style="background: ${m.color}">${m.emoji}</div>
              <div>
                <div class="member-name">${escapeHtml(m.name)}</div>
                <div class="member-sub-hint">หาร ${m.categories.length}/${CATEGORIES.length} หมวดอัตโนมัติ</div>
              </div>
            </div>
            <button type="button" class="btn-icon-del" data-del-member="${m.id}" title="ลบออกจากวง">✕</button>
          </div>
          <div class="member-cats-row">
            ${catPills}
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
        ${escapeHtml(p.label)} <small>(฿${p.price})</small>
      </button>
    `
  ).join('');
}

function renderFormCategorySelector() {
  const wrap = document.getElementById('formCategorySelector');
  wrap.innerHTML = CATEGORIES.map((cat) => {
    const selected = uiState.selectedCategoryInForm === cat.id;
    return `
      <div class="cat-radio-card ${selected ? 'selected' : ''}"
           style="--cat-color: ${cat.color}; --cat-soft: ${cat.soft}"
           data-select-form-cat="${cat.id}">
        <img src="${cat.img}" alt="${escapeHtml(cat.name)}" />
        <span>${cat.emoji} ${escapeHtml(cat.name)}</span>
      </div>
    `;
  }).join('');
}

function renderFormPayerSelect() {
  const sel = document.getElementById('itemPayerSelect');
  const currentVal = sel.value;
  const options = [
    `<option value="">💰 จ่ายกองกลาง / ยังไม่ระบุคนสำรองจ่าย</option>`,
    ...state.members.map(
      (m) => `<option value="${m.id}">${m.emoji} ${escapeHtml(m.name)} ออกเงินไปก่อน</option>`
    ),
  ];
  sel.innerHTML = options.join('');
  if (state.members.some((m) => m.id === currentVal) || currentVal === '') {
    sel.value = currentVal;
  }
}

function renderFormConsumerChips() {
  const wrap = document.getElementById('formConsumerChips');
  const validIds = new Set(state.members.map((m) => m.id));
  uiState.selectedConsumerIdsInForm = uiState.selectedConsumerIdsInForm.filter((id) =>
    validIds.has(id)
  );

  if (state.members.length === 0) {
    wrap.innerHTML = `<span class="consumers-hint">กรุณาเพิ่มสมาชิกในวงก่อน</span>`;
    return;
  }

  wrap.innerHTML = state.members
    .map((m) => {
      const active = uiState.selectedConsumerIdsInForm.includes(m.id);
      return `
        <button type="button"
                class="consumer-chip ${active ? 'active' : 'inactive'}"
                data-form-consumer="${m.id}">
          <span>${active ? '✅' : '🚫'}</span>
          <span>${m.emoji} ${escapeHtml(m.name)}</span>
        </button>
      `;
    })
    .join('');
}

function updateLiveFormSubtotal() {
  const unitPrice = parseFloat(document.getElementById('itemUnitPriceInput').value) || 0;
  const qty = parseInt(document.getElementById('itemQtyInput').value, 10) || 1;
  const total = unitPrice * qty;
  const count = uiState.selectedConsumerIdsInForm.length;

  document.getElementById('liveItemSubtotal').innerHTML = `รวมรายการนี้: <strong>฿${formatMoney(total)}</strong>`;

  const hintEl = document.getElementById('consumersSplitPreview');
  if (count === 0) {
    hintEl.textContent = '⚠️ กรุณาเลือกคนหารอย่างน้อย 1 คน';
  } else {
    const perHead = total / count;
    hintEl.textContent =
      total > 0
        ? `หาร ${count} คน • ตกคนละ ฿${formatMoney(perHead)}`
        : `เลือกหาร ${count} คน`;
  }
}

function renderExpenseFilters() {
  const wrap = document.getElementById('expenseFilterPills');
  const pills = [
    { id: 'all', label: `📋 ทั้งหมด (${state.items.length})` },
    ...CATEGORIES.map((c) => {
      const cnt = state.items.filter((i) => i.category === c.id).length;
      return { id: c.id, label: `${c.emoji} ${c.short} (${cnt})` };
    }),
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
  const container = document.getElementById('expensesContainer');
  const filtered =
    uiState.activeCategoryFilter === 'all'
      ? state.items
      : state.items.filter((item) => item.category === uiState.activeCategoryFilter);

  if (filtered.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <p style="font-size: 1.05rem; margin: 0 0 6px;">🍺 ยังไม่มีรายการในหมวดนี้</p>
        <small>กดเลือกเมนูฮิตด้านบน หรือกรอกเพิ่มรายการอาหาร/เครื่องดื่มได้เลย!</small>
      </div>
    `;
    return;
  }

  container.innerHTML = filtered
    .map((item) => {
      const cat = getCategory(item.category);
      const total = (Number(item.unitPrice) || 0) * (Number(item.qty) || 1);
      const validConsumers = item.consumerIds.filter((id) =>
        state.members.some((m) => m.id === id)
      );
      const perHead = validConsumers.length > 0 ? total / validConsumers.length : 0;
      const payer = state.members.find((m) => m.id === item.payerId);

      const memberPills = state.members
        .map((m) => {
          const isIn = validConsumers.includes(m.id);
          return `
            <button type="button"
                    class="inline-consumer-pill ${isIn ? 'in' : 'out'}"
                    data-inline-item="${item.id}"
                    data-inline-member="${m.id}"
                    title="คลิกเพื่อ${isIn ? 'ยกเว้นไม่คิดเงิน' : 'เพิ่มเข้าหาร'} ${escapeHtml(m.name)}">
              ${isIn ? '✓' : '✕'} ${escapeHtml(m.name)}
            </button>
          `;
        })
        .join('');

      return `
        <article class="expense-item-card"
                 style="--item-cat-color: ${cat.color}; --item-cat-soft: ${cat.soft}">
          <div class="expense-row-top">
            <div class="expense-main-info">
              <img src="${cat.img}" alt="${escapeHtml(cat.name)}" class="expense-cat-avatar" />
              <div>
                <div class="expense-title-line">
                  <span class="expense-name">${escapeHtml(item.name)}</span>
                  <span class="expense-cat-tag">${cat.emoji} ${escapeHtml(cat.short)}</span>
                  ${
                    payer
                      ? `<span class="expense-payer-badge">💳 ${escapeHtml(payer.name)} จ่ายก่อน</span>`
                      : ''
                  }
                </div>
                <div class="expense-meta-line">
                  <span class="inline-qty-stepper">
                    <button type="button" class="inline-qty-btn" data-qty-item="${item.id}" data-qty-delta="-1" aria-label="ลดจำนวน">−</button>
                    <span class="inline-qty-val">${item.qty}</span>
                    <button type="button" class="inline-qty-btn" data-qty-item="${item.id}" data-qty-delta="1" aria-label="เพิ่มจำนวน">+</button>
                  </span>
                  × ฿${formatMoney(item.unitPrice)}
                  ${item.detail ? ` • 📝 ${escapeHtml(item.detail)}` : ''}
                </div>
              </div>
            </div>
            <div class="expense-price-col">
              <div class="expense-total-price">฿${formatMoney(total)}</div>
              <div class="expense-per-head">
                หาร ${validConsumers.length} คน (คนละ ฿${formatMoney(perHead)})
              </div>
            </div>
          </div>

          <div class="expense-row-bottom">
            <div class="inline-consumers">
              ${memberPills}
            </div>
            <div class="expense-actions">
              <button type="button" class="btn-sm-action" data-edit-item="${item.id}">✏️ แก้ไข</button>
              <button type="button" class="btn-sm-action danger" data-del-item="${item.id}">🗑️ ลบ</button>
            </div>
          </div>
        </article>
      `;
    })
    .join('');
}

function renderModifiers(summary) {
  document.getElementById('chkServiceCharge').checked = !!state.serviceCharge;
  document.getElementById('chkVat').checked = !!state.vat;
  document.getElementById('chkRoundUp').checked = !!state.roundUp;

  const discInput = document.getElementById('discountInput');
  if (document.activeElement !== discInput) {
    discInput.value = state.discount || 0;
  }

  document.getElementById('valServiceCharge').textContent = `+฿${formatExact(summary.serviceAmount)}`;
  document.getElementById('valVat').textContent = `+฿${formatExact(summary.vatAmount)}`;
}

function renderSummaryBoard(summary) {
  document.getElementById('sumSubtotal').textContent = `฿${formatExact(summary.rawSubtotal)}`;
  document.getElementById('sumService').textContent = `+฿${formatExact(summary.serviceAmount)}`;
  document.getElementById('sumVat').textContent = `+฿${formatExact(summary.vatAmount)}`;
  document.getElementById('sumDiscount').textContent = `-฿${formatExact(summary.discountAmount)}`;
  document.getElementById('sumGrandTotal').textContent = `฿${formatMoney(summary.grandTotal)}`;

  document.getElementById('rowSumService').classList.toggle('hidden', !state.serviceCharge);
  document.getElementById('rowSumVat').classList.toggle('hidden', !state.vat);
  document.getElementById('rowSumDiscount').classList.toggle('hidden', summary.discountAmount <= 0);

  // Per-person list
  const personList = document.getElementById('personSummaryList');
  if (summary.memberRecords.length === 0) {
    personList.innerHTML = `<div style="opacity:0.75; font-size:0.9rem;">ยังไม่มีสมาชิกในวง</div>`;
  } else {
    personList.innerHTML = summary.memberRecords
      .map((rec) => {
        const m = rec.member;
        const expanded = uiState.expandedPersonIds.has(m.id);
        const joinedHtml =
          rec.itemsJoined.length > 0
            ? rec.itemsJoined
                .map((it) => {
                  const cat = getCategory(it.category);
                  return `
                    <div class="person-detail-item">
                      <span>${cat.emoji} ${escapeHtml(it.name)} <small>(÷${it.headCount})</small></span>
                      <strong>฿${formatMoney(it.share)}</strong>
                    </div>
                  `;
                })
                .join('')
            : `<div style="color:#888;">ยังไม่ได้ร่วมหารรายการใด</div>`;

        const skippedHtml =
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
              <div class="person-sum-right">
                <div class="person-sum-amount">฿${formatMoney(rec.displayShare)}</div>
                ${
                  state.roundUp && Math.abs(rec.displayShare - rec.netShare) > 0.009
                    ? `<div class="person-sum-meta">ยอดจริง ฿${formatExact(rec.netShare)}</div>`
                    : ''
                }
                ${
                  rec.paidUpfront > 0
                    ? `<div class="person-paid-note">สำรองจ่ายไป ฿${formatMoney(rec.paidUpfront)}</div>`
                    : ''
                }
              </div>
            </div>
            <div class="person-sum-details">
              ${joinedHtml}
              ${skippedHtml}
            </div>
          </div>
        `;
      })
      .join('');
  }

  // Settlement Section
  const settlementList = document.getElementById('settlementList');
  if (summary.grandTotal <= 0) {
    settlementList.innerHTML = `<div>เพิ่มรายการอาหารและเครื่องดื่มเพื่อดูสรุปยอดโอน</div>`;
  } else if (summary.totalPaidAssigned <= 0) {
    settlementList.innerHTML = `
      <div class="settlement-row">
        <span>ทุกคนโอนตามยอดด้านบนเข้ากองกลางได้เลย</span>
        <strong>${state.promptPay ? escapeHtml(state.promptPay) : 'พร้อมเช็คบิล!'}</strong>
      </div>
    `;
  } else if (summary.settlements.length === 0) {
    settlementList.innerHTML = `<div>✅ เคลียร์ยอดลงตัวเรียบร้อย!</div>`;
  } else {
    const unassigned = summary.rawSubtotal - summary.totalPaidAssigned;
    let html = summary.settlements
      .map(
        (s) => `
        <div class="settlement-row">
          <span>💸 <strong>${escapeHtml(s.from)}</strong> ➡️ โอนคืน <strong>${escapeHtml(s.to)}</strong></span>
          <strong>฿${formatMoney(s.amount)}</strong>
        </div>
      `
      )
      .join('');
    if (unassigned > 0.5) {
      html += `<div style="font-size:0.78rem; opacity:0.85; margin-top:4px;">* มีบางรายการ (฿${formatMoney(unassigned)}) ที่ยังไม่ได้ระบุคนสำรองจ่าย</div>`;
    }
    settlementList.innerHTML = html;
  }
}

// ==================== LINE SUMMARY TEXT BUILDER ====================

function buildLineSummaryText() {
  const summary = computeBillSummary();
  const lines = [];
  lines.push(`🍻 สรุปบิล "${state.partyTitle || 'ร่วมกันกิน'}" 🍻`);
  lines.push(`━━━━━━━━━━━━━━━━━━`);
  lines.push(`🧾 ยอดรวมสุทธิ: ฿${formatMoney(summary.grandTotal)} (${state.items.length} รายการ)`);
  if (state.serviceCharge) lines.push(`   • รวม Service Charge 10%: ฿${formatExact(summary.serviceAmount)}`);
  if (state.vat) lines.push(`   • รวม VAT 7%: ฿${formatExact(summary.vatAmount)}`);
  if (summary.discountAmount > 0) lines.push(`   • หักส่วนลดท้ายบิล: -฿${formatExact(summary.discountAmount)}`);

  lines.push(``);
  lines.push(`👥 สรุปยอดแต่ละคน (แฟร์ๆ เฉพาะที่กิน!):`);
  summary.memberRecords.forEach((rec) => {
    const skipNote = rec.itemsSkipped.length > 0 ? ` (เว้น ${rec.itemsSkipped.length} เมนูที่ไม่ได้กิน)` : '';
    lines.push(
      `${rec.member.emoji} ${rec.member.name}: ฿${formatMoney(rec.displayShare)}${skipNote}`
    );
  });

  if (summary.settlements.length > 0) {
    lines.push(``);
    lines.push(`🔄 สรุปใครโอนคืนใคร:`);
    summary.settlements.forEach((s) => {
      lines.push(`   💸 ${s.from} ➡️ โอนให้ ${s.to} ฿${formatMoney(s.amount)}`);
    });
  }

  if (state.promptPay?.trim()) {
    lines.push(``);
    lines.push(`📲 ช่องทางโอนเงิน: ${state.promptPay.trim()}`);
  }

  lines.push(`━━━━━━━━━━━━━━━━━━`);
  lines.push(`คำนวณด้วยเว็บ "ร่วมกันกิน" 🍺✨`);
  return lines.join('\n');
}

// ==================== EVENT LISTENERS ====================

function bindEvents() {
  // Party Meta Inputs
  document.getElementById('partyTitleInput').addEventListener('input', (e) => {
    state.partyTitle = e.target.value;
    document.getElementById('summaryPartyTitle').textContent =
      state.partyTitle.trim() || 'ร่วมกันกิน 🍻';
    saveState();
  });

  document.getElementById('promptPayInput').addEventListener('input', (e) => {
    state.promptPay = e.target.value;
    saveState();
    renderSummaryBoard(computeBillSummary());
  });

  // Top Demo & Reset Buttons
  document.getElementById('btnLoadDemo').addEventListener('click', () => {
    state = createDemoState();
    uiState.activeCategoryFilter = 'all';
    uiState.activeMobileTab = 'list';
    syncFormConsumersByCategory(uiState.selectedCategoryInForm);
    saveState();
    renderAll();
    showToast('✨ โหลดข้อมูลตัวอย่างวงเหล้าเรียบร้อย!');
  });

  document.getElementById('btnResetAll').addEventListener('click', () => {
    if (!confirm('ต้องการล้างรายการทั้งหมดเพื่อเปิดโต๊ะใหม่ใช่ไหม?')) return;
    state = createBlankState();
    uiState.activeCategoryFilter = 'all';
    uiState.activeMobileTab = 'members';
    resetExpenseForm();
    saveState();
    renderAll();
    showToast('🧹 เปิดโต๊ะใหม่เรียบร้อย เริ่มเพิ่มชื่อเพื่อนได้เลย!');
  });

  // Category Showcase Click -> Filter + Select Form Category
  document.getElementById('categoryShowcaseGrid').addEventListener('click', (e) => {
    const card = e.target.closest('[data-cat-card]');
    if (!card) return;
    const catId = card.getAttribute('data-cat-card');
    uiState.activeCategoryFilter = uiState.activeCategoryFilter === catId ? 'all' : catId;
    uiState.selectedCategoryInForm = catId;
    if (!document.getElementById('editingExpenseId').value) {
      syncFormConsumersByCategory(catId);
    }
    if (window.innerWidth <= 860 && uiState.activeMobileTab !== 'add') {
      uiState.activeMobileTab = 'list';
    }
    renderAll();
  });

  // Mobile Bottom Nav & Jump Buttons
  document.getElementById('mobileBottomNav').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-mob-tab]');
    if (!btn) return;
    setMobileTab(btn.getAttribute('data-mob-tab'));
  });

  document.querySelectorAll('[data-goto-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      setMobileTab(btn.getAttribute('data-goto-tab'));
    });
  });

  document.querySelectorAll('[data-jump-tab]').forEach((pill) => {
    pill.addEventListener('click', () => {
      const targetTab = pill.getAttribute('data-jump-tab');
      if (window.innerWidth <= 860) {
        setMobileTab(targetTab);
      } else {
        const map = { members: 'membersSection', list: 'expensesListSection', summary: 'summarySection' };
        document.getElementById(map[targetTab])?.scrollIntoView({ behavior: 'smooth' });
      }
    });
  });

  // Quantity Stepper in Add Form
  document.getElementById('btnQtyMinus').addEventListener('click', () => {
    const qtyInput = document.getElementById('itemQtyInput');
    const cur = parseInt(qtyInput.value, 10) || 1;
    qtyInput.value = String(Math.max(1, cur - 1));
    updateLiveFormSubtotal();
  });

  document.getElementById('btnQtyPlus').addEventListener('click', () => {
    const qtyInput = document.getElementById('itemQtyInput');
    const cur = parseInt(qtyInput.value, 10) || 1;
    qtyInput.value = String(Math.min(999, cur + 1));
    updateLiveFormSubtotal();
  });

  // Add Member
  document.getElementById('addMemberForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const input = document.getElementById('memberNameInput');
    const presetKey = document.getElementById('memberPresetSelect').value;
    const name = input.value.trim();
    if (!name) return;

    const av = AVATAR_POOL[state.members.length % AVATAR_POOL.length];
    const cats = [...(MEMBER_PRESETS[presetKey] || MEMBER_PRESETS.all)];
    const newMember = {
      id: uid('m'),
      name,
      emoji: av.emoji,
      color: av.color,
      categories: cats,
    };

    state.members.push(newMember);

    // Auto-include in existing items matching their chosen categories (unless preset === 'custom')
    if (presetKey !== 'custom' && cats.length > 0) {
      state.items.forEach((item) => {
        if (cats.includes(item.category) && !item.consumerIds.includes(newMember.id)) {
          item.consumerIds.push(newMember.id);
        }
      });
    }

    if (cats.includes(uiState.selectedCategoryInForm)) {
      uiState.selectedConsumerIdsInForm.push(newMember.id);
    }

    input.value = '';
    saveState();
    renderAll();
    showToast(`🍻 เพิ่ม "${name}" เข้าวงแล้ว!`);
  });

  // Member Card Actions (Toggle Category / Delete Member)
  document.getElementById('membersGrid').addEventListener('click', (e) => {
    const toggleBtn = e.target.closest('[data-toggle-member-cat]');
    if (toggleBtn) {
      const memberId = toggleBtn.getAttribute('data-toggle-member-cat');
      const catId = toggleBtn.getAttribute('data-cat-id');
      const member = state.members.find((m) => m.id === memberId);
      if (!member) return;

      const hasCat = member.categories.includes(catId);
      if (hasCat) {
        member.categories = member.categories.filter((c) => c !== catId);
        // Also remove from existing items of this category (if at least 1 other person remains)
        state.items.forEach((item) => {
          if (item.category === catId && item.consumerIds.includes(memberId)) {
            if (item.consumerIds.length > 1) {
              item.consumerIds = item.consumerIds.filter((id) => id !== memberId);
            }
          }
        });
      } else {
        member.categories.push(catId);
        state.items.forEach((item) => {
          if (item.category === catId && !item.consumerIds.includes(memberId)) {
            item.consumerIds.push(memberId);
          }
        });
      }

      if (!document.getElementById('editingExpenseId').value) {
        syncFormConsumersByCategory(uiState.selectedCategoryInForm);
      }

      const catObj = getCategory(catId);
      saveState();
      renderAll();
      showToast(
        `${member.emoji} ${member.name}: ${!hasCat ? 'ร่วมหาร' : 'ยกเว้น'}หมวด "${catObj.short}" แล้ว`
      );
      return;
    }

    const delBtn = e.target.closest('[data-del-member]');
    if (delBtn) {
      const memberId = delBtn.getAttribute('data-del-member');
      if (state.members.length <= 1) {
        showToast('⚠️ ต้องมีสมาชิกในวงอย่างน้อย 1 คนนะ!');
        return;
      }
      const target = state.members.find((m) => m.id === memberId);
      state.members = state.members.filter((m) => m.id !== memberId);

      // Clean up items
      state.items.forEach((item) => {
        item.consumerIds = item.consumerIds.filter((id) => id !== memberId);
        if (item.consumerIds.length === 0 && state.members.length > 0) {
          item.consumerIds = [state.members[0].id];
        }
        if (item.payerId === memberId) {
          item.payerId = '';
        }
      });

      saveState();
      renderAll();
      showToast(`ลบ "${target?.name || ''}" ออกจากวงแล้ว`);
    }
  });

  // Quick Presets
  document.getElementById('quickPresetsList').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-preset-idx]');
    if (!btn) return;
    const idx = Number(btn.getAttribute('data-preset-idx'));
    const preset = QUICK_PRESETS[idx];
    if (!preset) return;

    uiState.selectedCategoryInForm = preset.category;
    syncFormConsumersByCategory(preset.category);
    document.getElementById('itemNameInput').value = preset.name;
    document.getElementById('itemUnitPriceInput').value = preset.price;
    document.getElementById('itemQtyInput').value = preset.qty;
    document.getElementById('itemDetailInput').value = preset.detail;

    renderFormCategorySelector();
    renderFormConsumerChips();
    updateLiveFormSubtotal();
    document.getElementById('itemUnitPriceInput').focus();
    showToast(`⚡ เติมเมนู "${preset.name}" แล้ว ปรับราคาหรือกดเพิ่มลงบิลได้เลย!`);
  });

  // Form Category Selector
  document.getElementById('formCategorySelector').addEventListener('click', (e) => {
    const card = e.target.closest('[data-select-form-cat]');
    if (!card) return;
    const catId = card.getAttribute('data-select-form-cat');
    uiState.selectedCategoryInForm = catId;
    if (!document.getElementById('editingExpenseId').value) {
      syncFormConsumersByCategory(catId);
    }
    renderFormCategorySelector();
    renderFormConsumerChips();
    updateLiveFormSubtotal();
  });

  // Form Consumer Chip Toggle
  document.getElementById('formConsumerChips').addEventListener('click', (e) => {
    const chip = e.target.closest('[data-form-consumer]');
    if (!chip) return;
    const mId = chip.getAttribute('data-form-consumer');
    if (uiState.selectedConsumerIdsInForm.includes(mId)) {
      uiState.selectedConsumerIdsInForm = uiState.selectedConsumerIdsInForm.filter(
        (id) => id !== mId
      );
    } else {
      uiState.selectedConsumerIdsInForm.push(mId);
    }
    renderFormConsumerChips();
    updateLiveFormSubtotal();
  });

  // Form Quick Consumer Selection Buttons
  document.getElementById('btnSelectByCat').addEventListener('click', () => {
    syncFormConsumersByCategory(uiState.selectedCategoryInForm);
    renderFormConsumerChips();
    updateLiveFormSubtotal();
  });

  document.getElementById('btnSelectAllMembers').addEventListener('click', () => {
    uiState.selectedConsumerIdsInForm = state.members.map((m) => m.id);
    renderFormConsumerChips();
    updateLiveFormSubtotal();
  });

  document.getElementById('btnClearMembers').addEventListener('click', () => {
    uiState.selectedConsumerIdsInForm = [];
    renderFormConsumerChips();
    updateLiveFormSubtotal();
  });

  // Live Price / Qty Inputs
  document.getElementById('itemUnitPriceInput').addEventListener('input', updateLiveFormSubtotal);
  document.getElementById('itemQtyInput').addEventListener('input', updateLiveFormSubtotal);

  // Cancel Edit Button
  document.getElementById('btnCancelEdit').addEventListener('click', () => {
    resetExpenseForm();
  });

  // Submit Expense Form (Add or Edit)
  document.getElementById('expenseForm').addEventListener('submit', (e) => {
    e.preventDefault();
    if (state.members.length === 0) {
      showToast('⚠️ กรุณาเพิ่มสมาชิกในวงก่อนเพิ่มรายการ!');
      return;
    }
    if (uiState.selectedConsumerIdsInForm.length === 0) {
      showToast('⚠️ กรุณาเลือกเพื่อนที่ร่วมหารรายการนี้อย่างน้อย 1 คน!');
      return;
    }

    const name = document.getElementById('itemNameInput').value.trim();
    const unitPrice = parseFloat(document.getElementById('itemUnitPriceInput').value) || 0;
    const qty = Math.max(1, parseInt(document.getElementById('itemQtyInput').value, 10) || 1);
    const detail = document.getElementById('itemDetailInput').value.trim();
    const payerId = document.getElementById('itemPayerSelect').value;
    const editingId = document.getElementById('editingExpenseId').value;

    if (!name) return;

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
          payerId,
          consumerIds: [...uiState.selectedConsumerIdsInForm],
        };
      }
      showToast(`✅ บันทึกการแก้ไข "${name}" เรียบร้อย!`);
    } else {
      state.items.push({
        id: uid('i'),
        name,
        detail,
        category: uiState.selectedCategoryInForm,
        unitPrice,
        qty,
        payerId,
        consumerIds: [...uiState.selectedConsumerIdsInForm],
      });
      showToast(`🍻 เพิ่ม "${name}" ลงบิลแล้ว!`);
    }

    resetExpenseForm();
    saveState();
    renderAll();
  });

  // Filter Pills in Step 3
  document.getElementById('expenseFilterPills').addEventListener('click', (e) => {
    const pill = e.target.closest('[data-filter-cat]');
    if (!pill) return;
    uiState.activeCategoryFilter = pill.getAttribute('data-filter-cat');
    renderAll();
  });

  // Expense List Inline Actions (Qty Stepper / Inline Toggle Consumer / Edit / Delete)
  document.getElementById('expensesContainer').addEventListener('click', (e) => {
    const qtyBtn = e.target.closest('[data-qty-item]');
    if (qtyBtn) {
      const itemId = qtyBtn.getAttribute('data-qty-item');
      const delta = parseInt(qtyBtn.getAttribute('data-qty-delta'), 10) || 0;
      const item = state.items.find((it) => it.id === itemId);
      if (!item) return;
      item.qty = Math.max(1, Math.min(999, (Number(item.qty) || 1) + delta));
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
          showToast('⚠️ แต่ละรายการต้องมีคนหารอย่างน้อย 1 คนนะ!');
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
      const itemId = editBtn.getAttribute('data-edit-item');
      const item = state.items.find((it) => it.id === itemId);
      if (!item) return;

      document.getElementById('editingExpenseId').value = item.id;
      document.getElementById('expenseFormTitle').textContent = `✏️ แก้ไขรายการ: ${item.name}`;
      document.getElementById('btnSubmitExpense').textContent = '💾 บันทึกการแก้ไข';
      document.getElementById('btnCancelEdit').classList.remove('hidden');

      uiState.selectedCategoryInForm = item.category;
      uiState.selectedConsumerIdsInForm = [...item.consumerIds];

      document.getElementById('itemNameInput').value = item.name;
      document.getElementById('itemUnitPriceInput').value = item.unitPrice;
      document.getElementById('itemQtyInput').value = item.qty;
      document.getElementById('itemDetailInput').value = item.detail || '';
      renderFormCategorySelector();
      renderFormPayerSelect();
      document.getElementById('itemPayerSelect').value = item.payerId || '';
      renderFormConsumerChips();
      updateLiveFormSubtotal();

      if (window.innerWidth <= 860) {
        setMobileTab('add', false);
      }
      document.getElementById('addExpenseSection').scrollIntoView({ behavior: 'smooth' });
      return;
    }

    const delBtn = e.target.closest('[data-del-item]');
    if (delBtn) {
      const itemId = delBtn.getAttribute('data-del-item');
      const target = state.items.find((it) => it.id === itemId);
      state.items = state.items.filter((it) => it.id !== itemId);
      if (document.getElementById('editingExpenseId').value === itemId) {
        resetExpenseForm();
      }
      saveState();
      renderAll();
      showToast(`🗑️ ลบรายการ "${target?.name || ''}" แล้ว`);
    }
  });

  // Modifiers (Service Charge, VAT, Discount, RoundUp)
  document.getElementById('chkServiceCharge').addEventListener('change', (e) => {
    state.serviceCharge = e.target.checked;
    saveState();
    renderAll();
  });

  document.getElementById('chkVat').addEventListener('change', (e) => {
    state.vat = e.target.checked;
    saveState();
    renderAll();
  });

  document.getElementById('discountInput').addEventListener('input', (e) => {
    state.discount = Math.max(0, parseFloat(e.target.value) || 0);
    saveState();
    renderAll();
  });

  document.getElementById('chkRoundUp').addEventListener('change', (e) => {
    state.roundUp = e.target.checked;
    saveState();
    renderAll();
  });

  // Expand / Collapse Person Summary Receipt
  document.getElementById('personSummaryList').addEventListener('click', (e) => {
    const card = e.target.closest('[data-person-card]');
    if (!card) return;
    const mId = card.getAttribute('data-person-card');
    if (uiState.expandedPersonIds.has(mId)) {
      uiState.expandedPersonIds.delete(mId);
    } else {
      uiState.expandedPersonIds.add(mId);
    }
    renderSummaryBoard(computeBillSummary());
  });

  // Copy LINE Summary
  document.getElementById('btnCopyLineSummary').addEventListener('click', async () => {
    const text = buildLineSummaryText();
    try {
      await navigator.clipboard.writeText(text);
      showToast('📲 คัดลอกสรุปบิลแล้ว! กดวางส่งในแชทกลุ่ม LINE ได้เลย');
    } catch {
      // Fallback textarea copy
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
      showToast('📲 คัดลอกสรุปบิลแล้ว! กดวางส่งในกลุ่ม LINE ได้เลย');
    }
  });

  // Print / Save PDF
  document.getElementById('btnPrintReceipt').addEventListener('click', () => {
    window.print();
  });

  // Image Summary Modal Controls
  document.getElementById('btnOpenImageModal').addEventListener('click', () => {
    openImageSummaryModal();
  });

  document.getElementById('btnCloseImageModal').addEventListener('click', () => {
    closeImageSummaryModal();
  });

  document.getElementById('imageSummaryModal').addEventListener('click', (e) => {
    if (e.target.id === 'imageSummaryModal') {
      closeImageSummaryModal();
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeImageSummaryModal();
    }
  });

  document.getElementById('btnModeCompact').addEventListener('click', () => {
    setImageSummaryMode('compact');
  });

  document.getElementById('btnModeDetailed').addEventListener('click', () => {
    setImageSummaryMode('detailed');
  });

  document.getElementById('btnDownloadImage').addEventListener('click', () => {
    downloadSummaryImage();
  });

  document.getElementById('btnCopyImageClipboard').addEventListener('click', () => {
    copySummaryImageToClipboard();
  });

  document.getElementById('btnNativeShareImage').addEventListener('click', () => {
    nativeShareSummaryImage();
  });

  // Saved Bills & Shareable Live URL Controls
  document.getElementById('btnOpenSavedBills').addEventListener('click', () => {
    openSavedBillsModal();
  });

  document.getElementById('btnCloseSavedBills').addEventListener('click', () => {
    closeSavedBillsModal();
  });

  document.getElementById('savedBillsModal').addEventListener('click', (e) => {
    if (e.target.id === 'savedBillsModal') {
      closeSavedBillsModal();
    }
  });

  document.getElementById('btnSaveCurrentSnapshot').addEventListener('click', () => {
    saveCurrentBillSnapshot();
  });

  document.getElementById('btnCopyShareableLink').addEventListener('click', () => {
    shareLiveBillUrl();
  });

  document.getElementById('btnModalShareLink').addEventListener('click', () => {
    shareLiveBillUrl();
  });

  document.getElementById('savedBillsList').addEventListener('click', (e) => {
    const loadBtn = e.target.closest('[data-load-saved]');
    if (loadBtn) {
      loadSavedBillSnapshot(loadBtn.getAttribute('data-load-saved'));
      return;
    }
    const delBtn = e.target.closest('[data-del-saved]');
    if (delBtn) {
      deleteSavedBillSnapshot(delBtn.getAttribute('data-del-saved'));
    }
  });
}

// ==================== SAVED BILLS HISTORY & SHAREABLE LIVE LINK ====================

function getSavedBills() {
  try {
    const raw = localStorage.getItem(SAVED_BILLS_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function setSavedBills(list) {
  try {
    localStorage.setItem(SAVED_BILLS_KEY, JSON.stringify(list));
  } catch (err) {
    console.warn('Could not save bills list:', err);
  }
}

function openSavedBillsModal() {
  renderSavedBillsList();
  document.getElementById('savedBillsModal').classList.remove('hidden');
}

function closeSavedBillsModal() {
  document.getElementById('savedBillsModal').classList.add('hidden');
}

function saveCurrentBillSnapshot() {
  const summary = computeBillSummary();
  const list = getSavedBills();
  const snapshot = {
    id: uid('bill'),
    savedAt: new Date().toLocaleString('th-TH', { dateStyle: 'medium', timeStyle: 'short' }),
    total: summary.grandTotal,
    memberCount: state.members.length,
    itemCount: state.items.length,
    data: JSON.parse(JSON.stringify(state)),
  };
  list.unshift(snapshot);
  setSavedBills(list.slice(0, 25)); // Keep latest 25 bills cleanly
  renderSavedBillsList();
  showToast(`💾 บันทึกบิล "${state.partyTitle || 'ร่วมกันกิน'}" เข้าประวัติแล้ว!`);
}

function loadSavedBillSnapshot(snapshotId) {
  const list = getSavedBills();
  const found = list.find((b) => b.id === snapshotId);
  if (!found || !found.data) return;
  state = JSON.parse(JSON.stringify(found.data));
  uiState.activeCategoryFilter = 'all';
  syncFormConsumersByCategory(uiState.selectedCategoryInForm);
  saveState();
  renderAll();
  closeSavedBillsModal();
  showToast(`📂 เปิดบิล "${state.partyTitle || 'ร่วมกันกิน'}" เรียบร้อย!`);
}

function deleteSavedBillSnapshot(snapshotId) {
  const list = getSavedBills().filter((b) => b.id !== snapshotId);
  setSavedBills(list);
  renderSavedBillsList();
  showToast('🗑️ ลบบิลออกจากประวัติแล้ว');
}

function renderSavedBillsList() {
  const wrap = document.getElementById('savedBillsList');
  const list = getSavedBills();
  if (list.length === 0) {
    wrap.innerHTML = `
      <div class="empty-state" style="padding: 18px;">
        ยังไม่มีประวัติบิลที่กดบันทึกแยกไว้ (บิลปัจจุบันถูกเซฟอัตโนมัติอยู่แล้ว กดปุ่มสีส้มด้านบนเพื่อเก็บเข้าประวัติได้หลายๆ วง!)
      </div>
    `;
    return;
  }

  wrap.innerHTML = list
    .map(
      (b) => `
      <div class="saved-bill-row">
        <div class="saved-bill-info">
          <strong>🍻 ${escapeHtml(b.data?.partyTitle || 'ร่วมกันกิน')} — ฿${formatMoney(b.total)}</strong>
          <small>บันทึกเมื่อ ${escapeHtml(b.savedAt)} • ${b.memberCount} คน • ${b.itemCount} รายการ</small>
        </div>
        <div class="saved-bill-actions">
          <button type="button" class="btn-sm-action" data-load-saved="${b.id}">📂 เปิดดู</button>
          <button type="button" class="btn-sm-action danger" data-del-saved="${b.id}">✕</button>
        </div>
      </div>
    `
    )
    .join('');
}

// Compact UTF-8 Base64URL Encoder/Decoder for Shareable Live Bill Links (#bill=...)
function utf8ToBase64Url(str) {
  const bytes = new TextEncoder().encode(str);
  let bin = '';
  bytes.forEach((b) => {
    bin += String.fromCharCode(b);
  });
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function base64UrlToUtf8(b64url) {
  let b64 = b64url.replace(/-/g, '+').replace(/_/g, '/');
  while (b64.length % 4 !== 0) b64 += '=';
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) {
    bytes[i] = bin.charCodeAt(i);
  }
  return new TextDecoder().decode(bytes);
}

function encodeStateToUrlToken(st) {
  const catIds = CATEGORIES.map((c) => c.id);
  const mIds = st.members.map((m) => m.id);

  const flags =
    (st.serviceCharge ? 1 : 0) |
    (st.vat ? 2 : 0) |
    (st.roundUp ? 4 : 0);

  const compact = {
    v: 1,
    t: st.partyTitle || '',
    p: st.promptPay || '',
    f: flags,
    d: st.discount || 0,
    m: st.members.map((m) => {
      let cMask = 0;
      catIds.forEach((cid, idx) => {
        if (m.categories.includes(cid)) cMask |= 1 << idx;
      });
      return [m.name, m.emoji, m.color, cMask];
    }),
    i: st.items.map((it) => {
      const catIdx = Math.max(0, catIds.indexOf(it.category));
      const payerIdx = mIds.indexOf(it.payerId);
      const cIdxs = it.consumerIds
        .map((cid) => mIds.indexOf(cid))
        .filter((idx) => idx >= 0);
      return [it.name, it.detail || '', catIdx, it.unitPrice, it.qty, payerIdx, cIdxs];
    }),
  };

  return utf8ToBase64Url(JSON.stringify(compact));
}

function decodeUrlTokenToState(token) {
  const catIds = CATEGORIES.map((c) => c.id);
  const compact = JSON.parse(base64UrlToUtf8(token));
  if (!compact || !Array.isArray(compact.m) || !Array.isArray(compact.i)) {
    throw new Error('Invalid shared bill payload');
  }

  const members = compact.m.map((arr, idx) => {
    const cMask = Number(arr[3]) || 0;
    const cats = catIds.filter((_, cIdx) => (cMask & (1 << cIdx)) !== 0);
    return {
      id: `m_shared_${idx}`,
      name: String(arr[0] || `เพื่อน ${idx + 1}`),
      emoji: String(arr[1] || '🍺'),
      color: String(arr[2] || '#f08000'),
      categories: cats,
    };
  });

  const items = compact.i.map((arr, idx) => {
    const payerIdx = Number(arr[5]);
    const cIdxs = Array.isArray(arr[6]) ? arr[6] : [];
    const consumerIds = cIdxs
      .filter((i) => members[i])
      .map((i) => members[i].id);
    return {
      id: `i_shared_${idx}`,
      name: String(arr[0] || 'รายการ'),
      detail: String(arr[1] || ''),
      category: catIds[Number(arr[2])] || 'food',
      unitPrice: Number(arr[3]) || 0,
      qty: Math.max(1, Number(arr[4]) || 1),
      payerId: payerIdx >= 0 && members[payerIdx] ? members[payerIdx].id : '',
      consumerIds: consumerIds.length > 0 ? consumerIds : members[0] ? [members[0].id] : [],
    };
  });

  const flags = Number(compact.f) || 0;
  return {
    partyTitle: String(compact.t || 'ร่วมกันกิน 🍻'),
    promptPay: String(compact.p || ''),
    serviceCharge: (flags & 1) !== 0,
    vat: (flags & 2) !== 0,
    roundUp: (flags & 4) !== 0,
    discount: Number(compact.d) || 0,
    members,
    items,
  };
}

async function shareLiveBillUrl() {
  const token = encodeStateToUrlToken(state);
  const baseUrl = window.location.href.split('#')[0];
  const fullUrl = `${baseUrl}#bill=${token}`;

  if (navigator.share && /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent)) {
    try {
      await navigator.share({
        title: `บิลร่วมกันกิน: ${state.partyTitle || 'วงเหล้า'}`,
        text: `กดลิงก์นี้เพื่อเปิดดู/แก้ไขบิล "${state.partyTitle || 'ร่วมกันกิน'}" บนมือถือได้เลย! 🍻`,
        url: fullUrl,
      });
      showToast('🔗 แชร์ลิงก์บิลให้เพื่อนเรียบร้อย!');
      return;
    } catch (err) {
      if (err && err.name === 'AbortError') return;
    }
  }

  try {
    await navigator.clipboard.writeText(fullUrl);
    showToast('🔗 คัดลอกลิงก์บิลแล้ว! ส่งให้เพื่อนเปิดดูบนมือถือเครื่องอื่นได้เลย');
  } catch {
    const ta = document.createElement('textarea');
    ta.value = fullUrl;
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    ta.remove();
    showToast('🔗 คัดลอกลิงก์บิลแล้ว! ส่งให้เพื่อนในแชทได้เลย');
  }
}

function tryLoadSharedBillFromHash() {
  const hash = window.location.hash || '';
  if (!hash.startsWith('#bill=')) return false;
  const token = hash.slice('#bill='.length);
  if (!token) return false;
  try {
    const importedState = decodeUrlTokenToState(token);
    state = importedState;
    uiState.activeMobileTab = 'summary';
    saveState();
    if (window.history && window.history.replaceState) {
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
    }
    return true;
  } catch (err) {
    console.warn('Could not decode shared bill hash:', err);
    return false;
  }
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

  // Segment cleanly for Thai + spaces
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
    const tCtx = t.getContext('2d');
    tCtx.drawImage(imgEl, 0, 0, 2, 2);
    t.toDataURL('image/png');
    return true;
  } catch {
    return false;
  }
}

function layoutAndDrawSummaryCard(ctx, measureCtx, summary, mode, heroImg) {
  const W = 640;
  const PAD = 28;
  const INNER_W = W - PAD * 2;
  const isDraw = !!ctx;
  let y = 28;

  // 1. Header Banner
  const titleFont = '800 28px "Kanit", sans-serif';
  measureCtx.font = titleFont;
  const partyTitle = state.partyTitle?.trim() || 'ร่วมกันกิน 🍻';
  const titleLines = wrapCanvasText(measureCtx, partyTitle, heroImg ? INNER_W - 140 : INNER_W - 36);
  const headerH = Math.max(122, 76 + titleLines.length * 34);

  if (isDraw) {
    const hGrad = ctx.createLinearGradient(PAD, y, PAD + INNER_W, y + headerH);
    hGrad.addColorStop(0, '#361952');
    hGrad.addColorStop(0.55, '#541e4d');
    hGrad.addColorStop(1, '#7a2540');
    roundRectPath(ctx, PAD, y, INNER_W, headerH, 22);
    ctx.fillStyle = hGrad;
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = 'rgba(255, 202, 58, 0.7)';
    ctx.stroke();

    // Badge
    roundRectPath(ctx, PAD + 20, y + 16, 232, 26, 13);
    ctx.fillStyle = 'rgba(255, 202, 58, 0.2)';
    ctx.fill();
    ctx.font = '700 12px "Kanit", sans-serif';
    ctx.fillStyle = '#ffda57';
    ctx.textBaseline = 'middle';
    ctx.fillText('🍻 เว็บร่วมกันกิน • สรุปบิลวงเหล้า', PAD + 32, y + 29);

    // Title
    ctx.font = titleFont;
    ctx.fillStyle = '#ffffff';
    ctx.textBaseline = 'top';
    titleLines.forEach((line, idx) => {
      ctx.fillText(line, PAD + 20, y + 50 + idx * 34);
    });

    // Timestamp
    const nowStr = new Date().toLocaleString('th-TH', {
      dateStyle: 'medium',
      timeStyle: 'short',
    });
    ctx.font = '500 12.5px "Prompt", sans-serif';
    ctx.fillStyle = 'rgba(255, 244, 219, 0.8)';
    ctx.fillText(`สรุปยอดเมื่อ ${nowStr} • สมาชิก ${state.members.length} คน (${state.items.length} รายการ)`, PAD + 20, y + headerH - 26);

    // Optional Hero Thumbnail on Right
    if (heroImg) {
      const thumbSize = 90;
      const tx = PAD + INNER_W - thumbSize - 18;
      const ty = y + (headerH - thumbSize) / 2;
      ctx.save();
      roundRectPath(ctx, tx, ty, thumbSize, thumbSize, 16);
      ctx.clip();
      const scale = Math.max(thumbSize / heroImg.naturalWidth, thumbSize / heroImg.naturalHeight);
      const sw = heroImg.naturalWidth * scale;
      const sh = heroImg.naturalHeight * scale;
      ctx.drawImage(heroImg, tx + (thumbSize - sw) / 2, ty + (thumbSize - sh) / 2, sw, sh);
      ctx.restore();
      roundRectPath(ctx, tx, ty, thumbSize, thumbSize, 16);
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = '#ffca3a';
      ctx.stroke();
    }
  }
  y += headerH + 16;

  // 2. Grand Total + Category Summary Card
  const activeCats = CATEGORIES.filter((c) => (summary.categoryStats[c.id]?.total || 0) > 0);
  const hasModifiers = state.serviceCharge || state.vat || summary.discountAmount > 0;
  const gtCardH = 92 + (hasModifiers ? 26 : 0) + (activeCats.length > 0 ? 44 : 0);

  if (isDraw) {
    roundRectPath(ctx, PAD, y, INNER_W, gtCardH, 20);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.1)';
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
    ctx.stroke();

    ctx.font = '600 15px "Kanit", sans-serif';
    ctx.fillStyle = '#ffe9b0';
    ctx.textBaseline = 'top';
    ctx.fillText('💰 ยอดสุทธิรวมทั้งโต๊ะ', PAD + 20, y + 18);

    ctx.font = '500 12.5px "Prompt", sans-serif';
    ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
    ctx.fillText(
      state.roundUp ? 'โหมดปัดเศษขึ้นให้โอนง่าย' : 'คิดตามสัดส่วนที่กินจริงแฟร์ๆ',
      PAD + 20,
      y + 42
    );

    // Big Grand Total on right
    const gtStr = `฿${formatMoney(summary.grandTotal)}`;
    ctx.font = '800 34px "Kanit", sans-serif';
    ctx.fillStyle = '#ffca3a';
    ctx.textAlign = 'right';
    ctx.fillText(gtStr, PAD + INNER_W - 20, y + 14);
    ctx.textAlign = 'left';

    let subY = y + 68;
    if (hasModifiers) {
      const modParts = [`ค่าอาหาร/เครื่องดื่ม ฿${formatMoney(summary.rawSubtotal)}`];
      if (state.serviceCharge) modParts.push(`SC 10% +฿${formatMoney(summary.serviceAmount)}`);
      if (state.vat) modParts.push(`VAT 7% +฿${formatMoney(summary.vatAmount)}`);
      if (summary.discountAmount > 0) modParts.push(`ส่วนลด -฿${formatMoney(summary.discountAmount)}`);
      ctx.font = '500 12px "Prompt", sans-serif';
      ctx.fillStyle = '#93f5c0';
      ctx.fillText(modParts.join('  •  '), PAD + 20, subY);
      subY += 26;
    }

    if (activeCats.length > 0) {
      // Divider
      ctx.beginPath();
      ctx.moveTo(PAD + 20, subY);
      ctx.lineTo(PAD + INNER_W - 20, subY);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
      ctx.lineWidth = 1;
      ctx.stroke();

      let chipX = PAD + 20;
      const chipY = subY + 10;
      ctx.font = '600 12px "Kanit", sans-serif';
      activeCats.forEach((cat) => {
        const amt = summary.categoryStats[cat.id].total;
        const label = `${cat.emoji} ${cat.short} ฿${formatMoney(amt)}`;
        const w = ctx.measureText(label).width + 16;
        if (chipX + w <= PAD + INNER_W - 16) {
          roundRectPath(ctx, chipX, chipY, w, 24, 12);
          ctx.fillStyle = 'rgba(255, 255, 255, 0.13)';
          ctx.fill();
          ctx.fillStyle = '#fff9eb';
          ctx.textBaseline = 'middle';
          ctx.fillText(label, chipX + 8, chipY + 12);
          chipX += w + 7;
        }
      });
      ctx.textBaseline = 'top';
    }
  }
  y += gtCardH + 20;

  // 3. Per-Person Section Heading
  if (isDraw) {
    ctx.font = '700 18px "Kanit", sans-serif';
    ctx.fillStyle = '#ffffff';
    ctx.textBaseline = 'top';
    ctx.fillText('👥 สรุปยอดแต่ละคนต้องจ่าย (แยกเฉพาะที่กิน)', PAD + 4, y);
  }
  y += 30;

  // Render Each Person Card
  summary.memberRecords.forEach((rec) => {
    const m = rec.member;
    let detailLinesCount = 0;
    let skippedLines = [];

    if (mode === 'detailed') {
      detailLinesCount = Math.max(1, rec.itemsJoined.length);
      if (rec.itemsSkipped.length > 0) {
        measureCtx.font = '500 11.5px "Prompt", sans-serif';
        skippedLines = wrapCanvasText(
          measureCtx,
          `🙌 ไม่ต้องหาร ${rec.itemsSkipped.length} เมนู: ${rec.itemsSkipped.join(', ')}`,
          INNER_W - 48
        );
      }
    }

    const baseRowH = 66;
    const detailsExtraH =
      mode === 'detailed'
        ? 14 + detailLinesCount * 22 + (skippedLines.length > 0 ? 10 + skippedLines.length * 17 + 8 : 4)
        : 0;
    const cardH = baseRowH + detailsExtraH;

    if (isDraw) {
      // White crisp card
      roundRectPath(ctx, PAD, y, INNER_W, cardH, 16);
      ctx.fillStyle = '#fffdf9';
      ctx.fill();

      // Colored accent bar on left
      ctx.save();
      roundRectPath(ctx, PAD, y, INNER_W, cardH, 16);
      ctx.clip();
      ctx.fillStyle = m.color || '#ff9f1c';
      ctx.fillRect(PAD, y, 8, cardH);
      ctx.restore();

      // Avatar badge
      roundRectPath(ctx, PAD + 18, y + 13, 40, 40, 12);
      ctx.fillStyle = m.color || '#ff9f1c';
      ctx.fill();
      ctx.font = '20px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(m.emoji || '🍺', PAD + 38, y + 34);

      // Name & Meta
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.font = '700 17px "Kanit", sans-serif';
      ctx.fillStyle = '#1f162b';
      ctx.fillText(m.name, PAD + 68, y + 12);

      const metaParts = [`ร่วมหาร ${rec.itemsJoined.length} เมนู`];
      if (rec.itemsSkipped.length > 0) {
        metaParts.push(`เว้น ${rec.itemsSkipped.length} เมนูที่ไม่ได้กิน`);
      }
      if (rec.paidUpfront > 0) {
        metaParts.push(`สำรองจ่ายก่อน ฿${formatMoney(rec.paidUpfront)}`);
      }
      ctx.font = '500 12px "Prompt", sans-serif';
      ctx.fillStyle = '#6d5f82';
      ctx.fillText(metaParts.join(' • '), PAD + 68, y + 36);

      // Payable Amount on Right
      ctx.textAlign = 'right';
      ctx.font = '800 22px "Kanit", sans-serif';
      ctx.fillStyle = '#e63946';
      ctx.fillText(`฿${formatMoney(rec.displayShare)}`, PAD + INNER_W - 18, y + 14);
      if (state.roundUp && Math.abs(rec.displayShare - rec.netShare) > 0.009) {
        ctx.font = '500 11px "Prompt", sans-serif';
        ctx.fillStyle = '#8b7da1';
        ctx.fillText(`(จริง ฿${formatExact(rec.netShare)})`, PAD + INNER_W - 18, y + 40);
      }
      ctx.textAlign = 'left';

      // Detailed Item Breakdown
      if (mode === 'detailed') {
        let dy = y + 64;
        ctx.beginPath();
        ctx.moveTo(PAD + 20, dy);
        ctx.lineTo(PAD + INNER_W - 20, dy);
        ctx.strokeStyle = '#eadbc0';
        ctx.lineWidth = 1;
        ctx.stroke();
        dy += 8;

        if (rec.itemsJoined.length === 0) {
          ctx.font = '400 12px "Prompt", sans-serif';
          ctx.fillStyle = '#888';
          ctx.fillText('ไม่ได้ร่วมหารรายการใด', PAD + 22, dy);
          dy += 22;
        } else {
          rec.itemsJoined.forEach((it) => {
            const cat = getCategory(it.category);
            ctx.font = '500 12.5px "Prompt", sans-serif';
            ctx.fillStyle = '#3f3450';
            const itemTitle = `${cat.emoji} ${it.name} (÷${it.headCount})`;
            ctx.fillText(itemTitle, PAD + 22, dy);

            ctx.textAlign = 'right';
            ctx.font = '600 12.5px "Kanit", sans-serif';
            ctx.fillStyle = '#1f162b';
            ctx.fillText(`฿${formatMoney(it.share)}`, PAD + INNER_W - 20, dy);
            ctx.textAlign = 'left';
            dy += 22;
          });
        }

        if (skippedLines.length > 0) {
          const boxH = skippedLines.length * 17 + 8;
          roundRectPath(ctx, PAD + 20, dy + 2, INNER_W - 40, boxH, 8);
          ctx.fillStyle = '#fff3db';
          ctx.fill();
          ctx.font = '500 11.5px "Prompt", sans-serif';
          ctx.fillStyle = '#9a5b00';
          skippedLines.forEach((sl, sIdx) => {
            ctx.fillText(sl, PAD + 28, dy + 6 + sIdx * 17);
          });
        }
      }
    }

    y += cardH + 10;
  });

  // 4. Settlement Section (Who Transfers to Whom)
  if (summary.settlements.length > 0) {
    y += 8;
    const setBoxH = 44 + summary.settlements.length * 36 + 10;
    if (isDraw) {
      roundRectPath(ctx, PAD, y, INNER_W, setBoxH, 18);
      ctx.fillStyle = 'rgba(255, 202, 58, 0.14)';
      ctx.fill();
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = 'rgba(255, 202, 58, 0.45)';
      ctx.stroke();

      ctx.font = '700 16px "Kanit", sans-serif';
      ctx.fillStyle = '#ffda57';
      ctx.fillText('🔄 สรุปใครโอนคืนใคร', PAD + 18, y + 13);

      let sy = y + 42;
      summary.settlements.forEach((s) => {
        roundRectPath(ctx, PAD + 14, sy, INNER_W - 28, 30, 9);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.11)';
        ctx.fill();

        ctx.font = '600 13.5px "Prompt", sans-serif';
        ctx.fillStyle = '#ffffff';
        ctx.fillText(`💸 ${s.from}  ➜  โอนให้ ${s.to}`, PAD + 24, sy + 6);

        ctx.textAlign = 'right';
        ctx.font = '700 15px "Kanit", sans-serif';
        ctx.fillStyle = '#ffdf6e';
        ctx.fillText(`฿${formatMoney(s.amount)}`, PAD + INNER_W - 24, sy + 5);
        ctx.textAlign = 'left';
        sy += 36;
      });
    }
    y += setBoxH + 14;
  }

  // 5. PromptPay / Bank Account Box
  if (state.promptPay?.trim()) {
    const ppH = 64;
    if (isDraw) {
      const ppGrad = ctx.createLinearGradient(PAD, y, PAD + INNER_W, y + ppH);
      ppGrad.addColorStop(0, '#059669');
      ppGrad.addColorStop(1, '#0d9488');
      roundRectPath(ctx, PAD, y, INNER_W, ppH, 16);
      ctx.fillStyle = ppGrad;
      ctx.fill();

      ctx.font = '600 12.5px "Kanit", sans-serif';
      ctx.fillStyle = 'rgba(255, 255, 255, 0.88)';
      ctx.fillText('📲 ช่องทางโอนเงิน / พร้อมเพย์', PAD + 18, y + 11);

      ctx.font = '800 18px "Kanit", sans-serif';
      ctx.fillStyle = '#ffffff';
      ctx.fillText(state.promptPay.trim(), PAD + 18, y + 31);
    }
    y += ppH + 14;
  }

  // 6. Footer Branding
  y += 4;
  if (isDraw) {
    ctx.textAlign = 'center';
    ctx.font = '600 13px "Kanit", sans-serif';
    ctx.fillStyle = 'rgba(255, 238, 199, 0.82)';
    ctx.fillText(
      '🍺 สร้างด้วยเว็บ "ร่วมกันกิน" • กินด้วยกัน หารแฟร์กัน มิตรภาพยืนยาว ✨',
      W / 2,
      y
    );
    ctx.textAlign = 'left';
  }
  y += 32;

  return y;
}

function generateSummaryReceiptCanvas(mode = 'compact') {
  const summary = computeBillSummary();
  const heroDomImg = document.querySelector('.hero-img');
  const safeHeroImg = canUseHeroImageUntainted(heroDomImg) ? heroDomImg : null;

  // Pass 1: Measure exact height
  const scratch = document.createElement('canvas');
  scratch.width = 10;
  scratch.height = 10;
  const mCtx = scratch.getContext('2d');
  const logicalW = 640;
  const logicalH = layoutAndDrawSummaryCard(null, mCtx, summary, mode, safeHeroImg);

  // Pass 2: High-DPI 2x Render
  const scale = 2;
  const canvas = document.createElement('canvas');
  canvas.width = logicalW * scale;
  canvas.height = logicalH * scale;
  const ctx = canvas.getContext('2d');
  ctx.scale(scale, scale);

  // Background Party Gradient
  const bg = ctx.createLinearGradient(0, 0, 0, logicalH);
  bg.addColorStop(0, '#1c1230');
  bg.addColorStop(0.5, '#271742');
  bg.addColorStop(1, '#181029');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, logicalW, logicalH);

  // Decorative Golden Bokeh Circles
  const bokeh = [
    { x: 60, y: 80, r: 90, c: 'rgba(255, 195, 40, 0.08)' },
    { x: 580, y: 210, r: 120, c: 'rgba(255, 89, 94, 0.08)' },
    { x: 90, y: logicalH - 140, r: 110, c: 'rgba(6, 182, 212, 0.08)' },
    { x: 550, y: logicalH - 90, r: 95, c: 'rgba(131, 56, 236, 0.1)' },
  ];
  bokeh.forEach((b) => {
    ctx.beginPath();
    ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
    ctx.fillStyle = b.c;
    ctx.fill();
  });

  layoutAndDrawSummaryCard(ctx, ctx, summary, mode, safeHeroImg);
  return canvas;
}

async function refreshImageModalPreview() {
  if (document.fonts && document.fonts.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // Ignore font wait issues
    }
  }
  currentSummaryCanvas = generateSummaryReceiptCanvas(currentImageMode);
  const previewImg = document.getElementById('generatedSummaryImg');
  previewImg.src = currentSummaryCanvas.toDataURL('image/png');
}

function openImageSummaryModal() {
  const modal = document.getElementById('imageSummaryModal');
  modal.classList.remove('hidden');
  refreshImageModalPreview();
}

function closeImageSummaryModal() {
  document.getElementById('imageSummaryModal').classList.add('hidden');
}

function setImageSummaryMode(mode) {
  currentImageMode = mode;
  document.getElementById('btnModeCompact').classList.toggle('active', mode === 'compact');
  document.getElementById('btnModeDetailed').classList.toggle('active', mode === 'detailed');
  refreshImageModalPreview();
}

function getSafeFileName() {
  const rawTitle = (state.partyTitle || 'ร่วมกันกิน').trim();
  const cleaned = rawTitle.replace(/[\\/:*?"<>|\s]+/g, '-').slice(0, 36) || 'ruam-kan-kin';
  return `สรุปบิล-${cleaned}.png`;
}

function canvasToBlobPromise(canvas) {
  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), 'image/png');
  });
}

function downloadSummaryImage() {
  if (!currentSummaryCanvas) {
    currentSummaryCanvas = generateSummaryReceiptCanvas(currentImageMode);
  }
  const link = document.createElement('a');
  link.download = getSafeFileName();
  link.href = currentSummaryCanvas.toDataURL('image/png');
  document.body.appendChild(link);
  link.click();
  link.remove();
  showToast('💾 บันทึกรูปสรุปบิลลงเครื่องเรียบร้อย!');
}

async function copySummaryImageToClipboard() {
  if (!currentSummaryCanvas) {
    currentSummaryCanvas = generateSummaryReceiptCanvas(currentImageMode);
  }
  try {
    const blob = await canvasToBlobPromise(currentSummaryCanvas);
    if (!blob || typeof ClipboardItem === 'undefined') {
      throw new Error('ClipboardItem unsupported');
    }
    await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
    showToast('📋 คัดลอกรูปภาพแล้ว! กดวาง (Paste) ส่งให้เพื่อนในแชทได้เลย');
  } catch {
    downloadSummaryImage();
    showToast('💡 เบราว์เซอร์นี้ไม่รองรับคัดลอกรูปตรงๆ ระบบจึงดาวน์โหลดรูปให้แทนครับ');
  }
}

async function nativeShareSummaryImage() {
  if (!currentSummaryCanvas) {
    currentSummaryCanvas = generateSummaryReceiptCanvas(currentImageMode);
  }
  try {
    const blob = await canvasToBlobPromise(currentSummaryCanvas);
    const file = new File([blob], getSafeFileName(), { type: 'image/png' });
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      await navigator.share({
        title: `สรุปบิล ${state.partyTitle || 'ร่วมกันกิน'}`,
        text: `สรุปยอดหารค่าอาหารและเครื่องดื่มจากเว็บ "ร่วมกันกิน" 🍻`,
        files: [file],
      });
      showToast('📤 แชร์รูปสรุปบิลเรียบร้อย!');
      return;
    }
  } catch (err) {
    if (err && err.name === 'AbortError') return;
  }
  // Fallback if desktop browser doesn't support file sharing
  await copySummaryImageToClipboard();
}

function resetExpenseForm() {
  document.getElementById('editingExpenseId').value = '';
  document.getElementById('expenseFormTitle').textContent = 'เพิ่มรายการอาหาร / เครื่องดื่ม';
  document.getElementById('btnSubmitExpense').textContent = '🍻 เพิ่มลงบิลร่วมกันกิน';
  document.getElementById('btnCancelEdit').classList.add('hidden');

  document.getElementById('itemNameInput').value = '';
  document.getElementById('itemUnitPriceInput').value = '';
  document.getElementById('itemQtyInput').value = '1';
  document.getElementById('itemDetailInput').value = '';

  syncFormConsumersByCategory(uiState.selectedCategoryInForm);
  renderFormCategorySelector();
  renderFormConsumerChips();
  updateLiveFormSubtotal();
}

// Initialize App
document.addEventListener('DOMContentLoaded', () => {
  const loadedFromLink = tryLoadSharedBillFromHash();
  if (!loadedFromLink) {
    loadState();
  }
  initAmbientBubbles();
  syncFormConsumersByCategory(uiState.selectedCategoryInForm);
  if (state.members.some((m) => m.id === 'm_ploy')) {
    uiState.expandedPersonIds.add('m_ploy');
  }
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeSavedBillsModal();
    }
  });
  bindEvents();
  renderAll();
  if (loadedFromLink) {
    showToast('🔗 เปิดข้อมูลบิลที่เพื่อนแชร์มาให้เรียบร้อยแล้ว!');
  }
});
