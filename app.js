/* ============================================================
   SOLEIL — app.js
   Lógica Financeira Bancária, Onboarding, Perfil & Balanço %
   ============================================================ */

const MONTHS_SHORT = ['JAN', 'FEV', 'MAR', 'ABR', 'MAI', 'JUN', 'JUL', 'AGO', 'SET', 'OUT', 'NOV', 'DEZ'];
const MONTHS_FULL = [
  'JANEIRO', 'FEVEREIRO', 'MARÇO', 'ABRIL', 'MAIO', 'JUNHO',
  'JULHO', 'AGOSTO', 'SETEMBRO', 'OUTUBRO', 'NOVEMBRO', 'DEZEMBRO'
];

const EXPENSE_CATEGORIES = [
  { name: 'Moradia', icon: '🏠', color: '#FF6B35' },
  { name: 'Alimentação', icon: '🍔', color: '#FFD600' },
  { name: 'Transporte', icon: '🚗', color: '#246BFD' },
  { name: 'Contas', icon: '💡', color: '#7C3AED' },
  { name: 'Lazer', icon: '🎮', color: '#00B865' },
  { name: 'Saúde', icon: '🏥', color: '#E83131' },
  { name: 'Educação', icon: '📚', color: '#06B6D4' },
  { name: 'Compras', icon: '🛍', color: '#EC4899' }
];

const INCOME_CATEGORIES = [
  { name: 'Salário', icon: '💼', color: '#00B865' },
  { name: 'Freela', icon: '💻', color: '#246BFD' },
  { name: 'Rendimento', icon: '📈', color: '#7C3AED' },
  { name: 'Presente', icon: '🎁', color: '#FFD600' },
  { name: 'Transferência', icon: '🏦', color: '#06B6D4' },
  { name: 'Outros', icon: '✦', color: '#FF6B35' }
];

const CATEGORY_COLORS = {
  'Moradia': '#FF6B35',
  'Alimentação': '#FFD600',
  'Transporte': '#246BFD',
  'Contas': '#7C3AED',
  'Lazer': '#00B865',
  'Saúde': '#E83131',
  'Educação': '#06B6D4',
  'Compras': '#EC4899'
};

const BRAZILIAN_BANKS = [
  { id: 'nubank',      name: 'Nubank',          short: 'Nu',   bg: '#820AD1', fg: '#FFFFFF', domain: 'nubank.com.br' },
  { id: 'itau',        name: 'Itaú',            short: 'itaú', bg: '#EC7000', fg: '#FFFFFF', domain: 'itau.com.br' },
  { id: 'bb',          name: 'Banco do Brasil', short: 'BB',   bg: '#F9DD16', fg: '#0038A8', domain: 'bb.com.br' },
  { id: 'bradesco',    name: 'Bradesco',        short: 'Brad', bg: '#CC092F', fg: '#FFFFFF', domain: 'bradesco.com.br' },
  { id: 'santander',   name: 'Santander',       short: 'Sant', bg: '#EC0000', fg: '#FFFFFF', domain: 'santander.com.br' },
  { id: 'caixa',       name: 'Caixa',           short: 'CEF',  bg: '#005CA9', fg: '#FFFFFF', domain: 'caixa.gov.br' },
  { id: 'inter',       name: 'Inter',           short: 'intr', bg: '#FF7A00', fg: '#FFFFFF', domain: 'inter.co' },
  { id: 'c6',          name: 'C6 Bank',         short: 'C6',   bg: '#1A1A1A', fg: '#FFFFFF', domain: 'c6bank.com.br' },
  { id: 'mercadopago', name: 'Mercado Pago',    short: 'MP',   bg: '#009EE3', fg: '#FFFFFF', domain: 'mercadopago.com.br' },
  { id: 'picpay',      name: 'PicPay',          short: 'Pic',  bg: '#11C76F', fg: '#0D0D0D', domain: 'picpay.com' },
  { id: 'pagbank',     name: 'PagBank',         short: 'Pag',  bg: '#00A859', fg: '#FFFFFF', domain: 'pagbank.com.br' },
  { id: 'neon',        name: 'Neon',            short: 'Neon', bg: '#00A5F0', fg: '#FFFFFF', domain: 'neon.com.br' },
  { id: 'xp',          name: 'XP',              short: 'XP',   bg: '#111111', fg: '#FFD600', domain: 'xpi.com.br' },
  { id: 'btg',         name: 'BTG Pactual',     short: 'BTG',  bg: '#0B1E3D', fg: '#FFFFFF', domain: 'btgpactual.com' },
  { id: 'sicredi',     name: 'Sicredi',         short: 'Sicr', bg: '#32A041', fg: '#FFFFFF', domain: 'sicredi.com.br' },
  { id: 'sicoob',      name: 'Sicoob',          short: 'Sico', bg: '#003641', fg: '#78BE20', domain: 'sicoob.com.br' },
  { id: 'carteira',    name: 'Dinheiro',        short: '💵',   bg: '#00B865', fg: '#FFFFFF', domain: null },
  { id: 'outro',       name: 'Outro Banco',     short: '🏦',   bg: '#555555', fg: '#FFFFFF', domain: null }
];

function getBankInfo(bankId) {
  return BRAZILIAN_BANKS.find((b) => b.id === bankId) || BRAZILIAN_BANKS[BRAZILIAN_BANKS.length - 1];
}

function renderBankBadgeHtml(bankId) {
  const b = getBankInfo(bankId);
  if (b.domain) {
    const logoUrl = `https://www.google.com/s2/favicons?domain=${encodeURIComponent(b.domain)}&sz=128`;
    return `
      <span class="bank-mini-badge bank-mini-logo">
        <img src="${logoUrl}" alt="${escapeHtml(b.name)}" loading="lazy" onerror="this.style.display='none'; if(this.nextElementSibling) this.nextElementSibling.style.display='inline-flex';" />
        <span class="bank-mini-fallback" style="display:none;background:${b.bg};color:${b.fg};">${escapeHtml(b.short)}</span>
      </span>
    `;
  }
  return `<span class="bank-mini-badge" style="background:${b.bg};color:${b.fg};">${escapeHtml(b.short)}</span>`;
}

// ─── ESTADO GLOBAL ───
const nowDate = new Date();

const State = {
  user: null,
  profile: null,
  profileLoaded: false,
  transactions: [],
  investments: [],
  currentPage: 'inicio',
  currentMonth: nowDate.getMonth(),
  currentYear: nowDate.getFullYear(),
  txFilter: 'todos',
  showAllMonths: false,
  txModalType: 'gasto',
  privacyMasked: localStorage.getItem('soleil_privacy') === '1',
  pendingOnbLogo: null,
  pendingProfLogo: null,
  pendingOnbAvatar: null,
  pendingProfAvatar: null,
  fortknoxUnlocked: false,
  fortknoxAllowClose: false
};

async function hashPin(uid, pin) {
  const input = `soleil-fortknox:${uid}:${pin}`;
  if (window.crypto && window.crypto.subtle) {
    const data = new TextEncoder().encode(input);
    const hashBuf = await window.crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(hashBuf))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return `fk_${(h >>> 0).toString(16)}`;
}

// ─── UTILITÁRIOS ───
function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatBRL(value, showSign = false) {
  const num = Number(value || 0);
  const absFormatted = Math.abs(num).toLocaleString('pt-BR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
  if (num < 0) return `- R$ ${absFormatted}`;
  if (showSign && num > 0) return `+ R$ ${absFormatted}`;
  return `R$ ${absFormatted}`;
}

function getMonthKey(year, monthIndex) {
  return `${year}-${String(monthIndex + 1).padStart(2, '0')}`;
}

function todayISO() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function formatDateBR(isoDate) {
  if (!isoDate || !isoDate.includes('-')) return isoDate || '';
  const [y, m, d] = isoDate.split('-');
  return `${d}/${m}/${y}`;
}

function getAccountNumberFromUid(uid) {
  if (!uid) return '0000-1';
  let hash = 0;
  for (let i = 0; i < uid.length; i++) {
    hash = (hash * 31 + uid.charCodeAt(i)) % 90000;
  }
  const num = String(10000 + hash).slice(0, 4);
  const digit = hash % 10;
  return `${num}-${digit}`;
}

function showToast(message, type = 'info') {
  const container = document.getElementById('toast-container');
  if (!container) return;
  const el = document.createElement('div');
  el.className = `toast toast-${type}`;
  el.textContent = message;
  container.appendChild(el);
  setTimeout(() => {
    el.style.opacity = '0';
    el.style.transition = 'opacity 0.25s';
    setTimeout(() => el.remove(), 260);
  }, 3400);
}

function getTimeGreeting() {
  const hr = new Date().getHours();
  if (hr < 12) return { text: 'Bom dia', emoji: '☀' };
  if (hr < 18) return { text: 'Boa tarde', emoji: '🌤' };
  return { text: 'Boa noite', emoji: '🌙' };
}

function spawnSolarBurst(palette = ['#FFD600', '#00B865', '#246BFD', '#FFFDF7']) {
  const layer = document.getElementById('solar-burst-layer');
  if (!layer) return;
  const cx = window.innerWidth / 2;
  const cy = window.innerHeight * 0.42;

  for (let i = 0; i < 16; i++) {
    const p = document.createElement('span');
    p.className = 'solar-particle';
    const angle = (Math.PI * 2 * i) / 16 + (Math.random() - 0.5) * 0.35;
    const dist = 70 + Math.random() * 110;
    p.style.left = `${cx}px`;
    p.style.top = `${cy}px`;
    p.style.background = palette[i % palette.length];
    p.style.setProperty('--tx', `${Math.round(Math.cos(angle) * dist)}px`);
    p.style.setProperty('--ty', `${Math.round(Math.sin(angle) * dist)}px`);
    p.style.setProperty('--rot', `${Math.round((Math.random() - 0.5) * 360)}deg`);
    layer.appendChild(p);
    setTimeout(() => p.remove(), 900);
  }
}

function animateMoneyCounter(el, targetValue, showSign = false) {
  if (!el) return;
  const target = Number(targetValue || 0);
  const prev = Number(el.dataset.lastVal ?? target);
  if (Math.abs(target - prev) < 0.01) {
    el.textContent = formatBRL(target, showSign);
    el.dataset.lastVal = String(target);
    return;
  }
  const start = performance.now();
  const duration = 420;
  function step(now) {
    const progress = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    const current = prev + (target - prev) * eased;
    el.textContent = formatBRL(current, showSign);
    if (progress < 1) {
      requestAnimationFrame(step);
    } else {
      el.textContent = formatBRL(target, showSign);
      el.dataset.lastVal = String(target);
    }
  }
  requestAnimationFrame(step);
}

// Comprime foto de logotipo da empresa para salvar leve no Firestore
function compressImageFile(file, maxSize = 200) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Falha ao ler arquivo.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Imagem inválida.'));
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let w = img.width;
        let h = img.height;
        if (w > h && w > maxSize) {
          h = Math.round((h * maxSize) / w);
          w = maxSize;
        } else if (h >= w && h > maxSize) {
          w = Math.round((w * maxSize) / h);
          h = maxSize;
        }
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        ctx.clearRect(0, 0, w, h);
        ctx.drawImage(img, 0, 0, w, h);
        // Preserva transparência se for PNG pequeno, ou usa PNG/WebP compacto
        const dataUrl = canvas.toDataURL('image/png', 0.85);
        resolve(dataUrl);
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

// ─── NAVEGAÇÃO & MODAIS ───
const PAGES = ['inicio', 'transacoes', 'investimentos', 'balanco'];
let navLoaderTimer = null;

function applyPageSwitch(page) {
  State.currentPage = page;
  PAGES.forEach((p) => {
    const el = document.getElementById(`page-${p}`);
    if (el) el.classList.toggle('active', p === page);
    const nav = document.getElementById(`nav-${p}`);
    if (nav) nav.classList.toggle('active', p === page);
    const dnav = document.getElementById(`dnav-${p}`);
    if (dnav) dnav.classList.toggle('active', p === page);
  });
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function navigate(page) {
  if (page === State.currentPage) {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    return;
  }

  const loader = document.getElementById('tab-loader');
  const loaderText = document.getElementById('tab-loader-text');
  if (!loader) {
    applyPageSwitch(page);
    return;
  }

  if (navLoaderTimer) clearTimeout(navLoaderTimer);

  const isBalanco = page === 'balanco';
  const delay = isBalanco ? 650 : 240;
  if (loaderText) {
    loaderText.textContent = isBalanco ? 'Calculando seu balanço...' : 'Carregando...';
  }
  loader.classList.remove('hidden');

  navLoaderTimer = setTimeout(() => {
    applyPageSwitch(page);
    loader.classList.add('hidden');
  }, delay);
}

function openModal(id) {
  if (id === 'modal-novo-invest') {
    prepareInvestModal();
  }
  if (id === 'modal-perfil') {
    populateProfileModal();
  }
  const modal = document.getElementById(id);
  if (modal) {
    modal.classList.add('open');
    document.body.style.overflow = 'hidden';
  }
}

function closeModal(id) {
  // Não permite fechar onboarding ou setup obrigatório do Fortknox
  if (id === 'modal-onboarding') return;
  if (id === 'modal-fortknox-setup' && !State.fortknoxAllowClose) return;
  const modal = document.getElementById(id);
  if (modal) {
    modal.classList.remove('open');
    document.body.style.overflow = '';
  }
}

// Fecha modais ao clicar fora (exceto obrigatórios)
document.addEventListener('click', (e) => {
  if (e.target.classList.contains('modal-overlay')) {
    closeModal(e.target.id);
  }
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    document.querySelectorAll('.modal-overlay.open').forEach((m) => {
      closeModal(m.id);
    });
  }
});

function selectCat(btn) {
  const grid = btn.closest('.category-grid');
  if (grid) {
    grid.querySelectorAll('.cat-btn').forEach((b) => b.classList.remove('selected'));
  }
  btn.classList.add('selected');
}

// ─── MODAL DE TRANSAÇÕES (GASTO / ENTRADA) ───
function openTransactionModal(type = 'gasto') {
  switchTxModalType(type);
  const dateInput = document.getElementById('tx-date');
  if (dateInput && !dateInput.value) {
    dateInput.value = todayISO();
  }
  openModal('modal-tx');
  setTimeout(() => {
    const amt = document.getElementById('tx-amount');
    if (amt) amt.focus();
  }, 150);
}

function switchTxModalType(type) {
  State.txModalType = type;
  const isGasto = type === 'gasto';

  document.getElementById('modal-tx-title').textContent = isGasto ? '↓ REGISTRAR GASTO' : '↑ REGISTRAR ENTRADA';
  document.getElementById('tab-tx-gasto').className = `tx-tab-btn ${isGasto ? 'active-red' : ''}`;
  document.getElementById('tab-tx-entrada').className = `tx-tab-btn ${!isGasto ? 'active-green' : ''}`;

  const prefix = document.getElementById('tx-prefix');
  prefix.className = `input-prefix ${isGasto ? '' : 'green-prefix'}`;

  const submitBtn = document.getElementById('tx-submit-btn');
  submitBtn.className = `btn-confirm ${isGasto ? 'btn-red-solid' : 'btn-green-solid'}`;
  submitBtn.textContent = isGasto ? 'REGISTRAR GASTO ↓' : 'REGISTRAR ENTRADA ↑';

  document.getElementById('tx-desc').placeholder = isGasto
    ? 'Ex: Supermercado, Aluguel, Uber...'
    : 'Ex: Salário, Freela, Dividendos...';

  const cats = isGasto ? EXPENSE_CATEGORIES : INCOME_CATEGORIES;
  const grid = document.getElementById('tx-category-grid');
  grid.innerHTML = cats
    .map(
      (c, idx) =>
        `<button type="button" class="cat-btn ${idx === 0 ? 'selected' : ''}" data-cat="${escapeHtml(c.name)}" data-icon="${escapeHtml(c.icon)}" onclick="selectCat(this)">${c.icon} ${escapeHtml(c.name)}</button>`
    )
    .join('');

  const bankLabel = document.getElementById('tx-bank-label');
  if (bankLabel) {
    bankLabel.textContent = isGasto ? 'DE QUAL BANCO SAIU? *' : 'EM QUAL BANCO ENTROU? *';
  }
  renderBankSelector();
}

function renderBankSelector(selectedBankId = 'nubank') {
  const grid = document.getElementById('tx-bank-grid');
  if (!grid) return;
  grid.innerHTML = BRAZILIAN_BANKS.map(
    (b) => `
      <button type="button" class="bank-option-btn ${b.id === selectedBankId ? 'selected' : ''}" data-bank-id="${b.id}" data-bank-name="${escapeHtml(b.name)}" onclick="selectBank(this)">
        ${renderBankBadgeHtml(b.id)}
        <span>${escapeHtml(b.name)}</span>
      </button>
    `
  ).join('');
}

function selectBank(btn) {
  document.querySelectorAll('#tx-bank-grid .bank-option-btn').forEach((b) => b.classList.remove('selected'));
  btn.classList.add('selected');
}

function selectMethod(btn) {
  document.querySelectorAll('#tx-method-row .method-pill').forEach((b) => b.classList.remove('selected'));
  btn.classList.add('selected');
}

// ─── FILTROS & SELETOR DE MÊS ───
function setFilter(btn, type) {
  State.txFilter = type;
  document.querySelectorAll('.filter-row .filter-btn').forEach((b) => b.classList.remove('active'));
  if (btn) btn.classList.add('active');
  renderTransactionsPage();
}

function toggleAllMonthsFilter() {
  State.showAllMonths = !State.showAllMonths;
  const btn = document.getElementById('btn-toggle-all-months');
  if (btn) {
    btn.classList.toggle('active', State.showAllMonths);
    btn.textContent = State.showAllMonths ? 'FILTRAR POR MÊS' : 'VER TODOS OS MESES';
  }
  renderTransactionsPage();
}

function changeMonth(dir) {
  State.currentMonth += dir;
  if (State.currentMonth < 0) {
    State.currentMonth = 11;
    State.currentYear--;
  }
  if (State.currentMonth > 11) {
    State.currentMonth = 0;
    State.currentYear++;
  }
  if (State.showAllMonths) {
    State.showAllMonths = false;
    const btn = document.getElementById('btn-toggle-all-months');
    if (btn) {
      btn.classList.remove('active');
      btn.textContent = 'VER TODOS OS MESES';
    }
  }
  renderAll();
}

// ─── MODO PRIVACIDADE ───
function applyPrivacyState() {
  document.body.classList.toggle('privacy-masked', State.privacyMasked);
  const icon = document.getElementById('privacy-icon');
  if (icon) icon.textContent = State.privacyMasked ? '🙈' : '👁';
}

function togglePrivacy() {
  State.privacyMasked = !State.privacyMasked;
  localStorage.setItem('soleil_privacy', State.privacyMasked ? '1' : '0');
  applyPrivacyState();
}

// ─── CÁLCULOS FINANCEIROS ───
function computeSummary() {
  const initialBalance = Number((State.profile && State.profile.initialBalance) || 0);
  const selectedKey = getMonthKey(State.currentYear, State.currentMonth);

  let totalInAll = 0;
  let totalOutAll = 0;
  let totalInvAll = 0;

  let monthIn = 0;
  let monthOut = 0;
  let monthInv = 0;

  const expenseByCategory = {};

  State.transactions.forEach((tx) => {
    const amt = Number(tx.amount || 0);
    const mKey = tx.monthKey || (tx.date ? tx.date.slice(0, 7) : '');

    if (tx.type === 'entrada') totalInAll += amt;
    if (tx.type === 'gasto') totalOutAll += amt;
    if (tx.type === 'invest') totalInvAll += amt;

    if (mKey === selectedKey) {
      if (tx.type === 'entrada') monthIn += amt;
      if (tx.type === 'gasto') {
        monthOut += amt;
        const cat = tx.category || 'Outros';
        expenseByCategory[cat] = (expenseByCategory[cat] || 0) + amt;
      }
      if (tx.type === 'invest') monthInv += amt;
    }
  });

  const accountBalance = initialBalance + totalInAll - totalOutAll - totalInvAll;
  const monthNet = monthIn - monthOut;

  let totalInvestedCurrent = 0;
  let totalInvestedApplied = 0;
  State.investments.forEach((inv) => {
    totalInvestedCurrent += Number(inv.currentValue || 0);
    totalInvestedApplied += Number(inv.investedAmount || 0);
  });

  return {
    selectedKey,
    accountBalance,
    monthIn,
    monthOut,
    monthInv,
    monthNet,
    expenseByCategory,
    totalInvestedCurrent,
    totalInvestedApplied,
    totalInvestedYield: totalInvestedCurrent - totalInvestedApplied
  };
}

// ─── RENDERIZAÇÃO GLOBAL ───
function renderAll() {
  if (!State.user || !State.profile || !State.profile.onboardingComplete) return;

  const summary = computeSummary();
  renderHeaderAndBankCard(summary);
  renderHomePage(summary);
  renderTransactionsPage();
  renderInvestmentsPage(summary);
  renderBalancoPage(summary);
}

function renderHeaderAndBankCard(summary) {
  const p = State.profile;
  const displayName = p.displayName || State.user.displayName || 'Titular Soleil';

  // Header
  document.getElementById('header-saldo').textContent = formatBRL(summary.accountBalance);
  const avatarImg = document.getElementById('header-avatar-img');
  const avatarInitials = document.getElementById('header-avatar-initials');
  const photo = p.customPhotoURL || State.user.photoURL || p.photoURL;
  if (photo) {
    avatarImg.src = photo;
    avatarImg.classList.remove('hidden');
    avatarInitials.classList.add('hidden');
  } else {
    avatarImg.classList.add('hidden');
    avatarInitials.classList.remove('hidden');
    avatarInitials.textContent = displayName.slice(0, 2).toUpperCase();
  }

  // Cartão Principal Soleil (sem jargão bancário)
  animateMoneyCounter(document.getElementById('card-saldo-disponivel'), summary.accountBalance);
  document.getElementById('card-total-investido').textContent = formatBRL(summary.totalInvestedCurrent);
  document.getElementById('card-holder-name').textContent = displayName;
  document.getElementById('card-holder-role').textContent = p.roleOrAccountType || 'Carteira Pessoal';

  // Saudação Solar Carismática
  const firstName = displayName.split(' ')[0];
  const greet = getTimeGreeting();
  const greetSub = document.getElementById('home-greeting-sub');
  const greetTitle = document.getElementById('home-greeting-title');
  const moodSticker = document.getElementById('home-mood-sticker');
  const mascotCore = document.querySelector('.sun-mascot-core');

  if (greetSub) greetSub.textContent = `${greet.text}, ${firstName}!`;
  if (mascotCore) mascotCore.textContent = greet.emoji;

  if (greetTitle && moodSticker) {
    const customBudget = Number(p.monthlyBudget || 0);
    const baseRef = customBudget > 0 ? customBudget : summary.monthIn;
    const pctUsed = baseRef > 0 ? Math.round((summary.monthOut / baseRef) * 100) : 0;

    moodSticker.className = 'mood-sticker';
    if (State.transactions.length === 0) {
      greetTitle.textContent = 'Pronto para começar!';
      moodSticker.textContent = '☀ NOVO DIA';
    } else if (summary.monthNet < 0 || pctUsed >= 90) {
      greetTitle.textContent = 'Fique de olho nos gastos';
      moodSticker.textContent = '🔥 ALERTA';
      moodSticker.classList.add('mood-alert');
    } else if (pctUsed >= 65) {
      greetTitle.textContent = 'Mês caminhando bem';
      moodSticker.textContent = '⚡ MODERADO';
      moodSticker.classList.add('mood-warn');
    } else if (summary.monthInv > 0) {
      greetTitle.textContent = 'Patrimônio crescendo!';
      moodSticker.textContent = '◆ POUPADOR';
    } else {
      greetTitle.textContent = 'Suas finanças no azul';
      moodSticker.textContent = '✦ NO AZUL';
    }
  }

  const companyNameEl = document.getElementById('card-company-name');
  const companyLogoEl = document.getElementById('card-company-logo');
  const companyFallbackEl = document.getElementById('card-company-fallback');

  companyNameEl.textContent = p.companyName || 'Adicionar empresa';
  if (p.companyLogo) {
    companyLogoEl.src = p.companyLogo;
    companyLogoEl.classList.remove('hidden');
    companyFallbackEl.classList.add('hidden');
  } else {
    companyLogoEl.classList.add('hidden');
    companyFallbackEl.classList.remove('hidden');
  }
}

function renderHomePage(summary) {
  document.getElementById('home-month-label').textContent = MONTHS_FULL[State.currentMonth];
  document.getElementById('home-entradas').textContent = formatBRL(summary.monthIn);
  document.getElementById('home-gastos').textContent = formatBRL(summary.monthOut);
  document.getElementById('home-invest-mes').textContent = formatBRL(summary.monthInv);
  document.getElementById('home-saldo-mes').textContent = formatBRL(summary.monthNet, true);

  // Barra de % de orçamento / renda
  const customBudget = Number(State.profile.monthlyBudget || 0);
  const baseReference = customBudget > 0 ? customBudget : summary.monthIn;
  const pct = baseReference > 0 ? Math.round((summary.monthOut / baseReference) * 100) : 0;
  const clampedPct = Math.min(pct, 100);

  document.getElementById('home-budget-title').textContent =
    customBudget > 0 ? 'USO DA META MENSAL' : 'GASTOS SOBRE ENTRADAS DO MÊS';
  document.getElementById('home-budget-pct').textContent = `${pct}%`;

  const fillEl = document.getElementById('home-budget-fill');
  fillEl.style.width = `${clampedPct}%`;
  fillEl.className = 'progress-fill';
  if (pct >= 85) fillEl.classList.add('danger');
  else if (pct >= 60) fillEl.classList.add('warn');

  const noteEl = document.getElementById('home-budget-note');
  if (baseReference <= 0) {
    noteEl.innerHTML = 'Registre uma entrada ou defina uma meta mensal no perfil para ver sua porcentagem.';
  } else {
    const labelBase = customBudget > 0 ? 'meta' : 'renda do mês';
    noteEl.innerHTML = `Você gastou <strong>${formatBRL(summary.monthOut)}</strong> de ${labelBase} de <strong>${formatBRL(baseReference)}</strong> (${pct}%).`;
  }

  // Preview de Gastos por Categoria (%)
  const pctPreviewBox = document.getElementById('home-pct-preview');
  const pctPreviewList = document.getElementById('home-pct-list');
  const entries = Object.entries(summary.expenseByCategory).sort((a, b) => b[1] - a[1]);

  if (entries.length > 0 && summary.monthOut > 0) {
    pctPreviewBox.classList.remove('hidden');
    pctPreviewList.innerHTML = entries
      .slice(0, 3)
      .map(([cat, val]) => buildPctBarHtml(cat, val, summary.monthOut))
      .join('');
  } else {
    pctPreviewBox.classList.add('hidden');
  }

  // Extrato Recente (5 últimos lançamentos)
  const recentContainer = document.getElementById('home-recent-list');
  const recent = State.transactions.slice(0, 5);
  if (recent.length === 0) {
    recentContainer.innerHTML = `<div class="empty-state">Nenhuma movimentação ainda. Use os botões acima para registrar!</div>`;
  } else {
    recentContainer.innerHTML = recent.map((tx) => buildTransactionItemHtml(tx, false)).join('');
  }

  renderHomeBanksSummary(summary.selectedKey);
  renderHealthCard(summary, baseReference, pct);
}

function renderHomeBanksSummary(selectedKey) {
  const card = document.getElementById('home-banks-card');
  const grid = document.getElementById('home-banks-grid');
  if (!card || !grid) return;

  const byBank = {};
  State.transactions.forEach((tx) => {
    const mKey = tx.monthKey || (tx.date ? tx.date.slice(0, 7) : '');
    if (mKey !== selectedKey || !tx.bankId) return;
    const amt = Number(tx.amount || 0);
    if (!byBank[tx.bankId]) byBank[tx.bankId] = 0;
    if (tx.type === 'entrada') byBank[tx.bankId] += amt;
    else byBank[tx.bankId] -= amt;
  });

  const entries = Object.entries(byBank);
  if (entries.length === 0) {
    card.classList.add('hidden');
    return;
  }

  card.classList.remove('hidden');
  grid.innerHTML = entries
    .map(([bankId, net]) => {
      const b = getBankInfo(bankId);
      const cls = net >= 0 ? 'text-green' : 'text-red';
      return `
        <div class="home-bank-chip">
          ${renderBankBadgeHtml(bankId)}
          <div class="home-bank-info">
            <p class="home-bank-name">${escapeHtml(b.name)}</p>
            <p class="home-bank-net ${cls} money-val">${formatBRL(net, true)}</p>
          </div>
        </div>
      `;
    })
    .join('');
}

function renderHealthCard(summary, baseReference, pctUsed) {
  const badge = document.getElementById('health-status-badge');
  const verdict = document.getElementById('health-verdict');
  const dailyEl = document.getElementById('health-daily-limit');
  const spentEl = document.getElementById('health-spent-pct');
  const savedEl = document.getElementById('health-saved-pct');
  if (!badge || !verdict) return;

  // Dias restantes no mês atual (ou total de dias se outro mês)
  const today = new Date();
  const daysInMonth = new Date(State.currentYear, State.currentMonth + 1, 0).getDate();
  const isCurrentMonth =
    State.currentYear === today.getFullYear() && State.currentMonth === today.getMonth();
  const daysLeft = isCurrentMonth ? Math.max(daysInMonth - today.getDate() + 1, 1) : daysInMonth;

  const availableForMonth = summary.accountBalance > 0 ? summary.accountBalance : 0;
  const dailyLimit = availableForMonth / daysLeft;

  const savedBase = summary.monthIn > 0 ? summary.monthIn : baseReference;
  const savedPct =
    savedBase > 0
      ? Math.max(0, Math.round(((summary.monthInv + Math.max(summary.monthNet - summary.monthInv, 0)) / savedBase) * 100))
      : 0;
  const investOnlyPct = savedBase > 0 ? Math.round((summary.monthInv / savedBase) * 100) : 0;

  dailyEl.textContent = formatBRL(dailyLimit);
  spentEl.textContent = `${pctUsed}%`;
  savedEl.textContent = `${summary.monthInv > 0 ? investOnlyPct : savedPct}%`;

  badge.className = 'health-score-badge';

  if (summary.monthIn === 0 && summary.monthOut === 0 && summary.accountBalance <= 0) {
    badge.textContent = 'INICIANDO';
    verdict.textContent =
      'Registre seu salário ou saldo inicial para saber exatamente quanto você pode gastar por dia sem aperto.';
    return;
  }

  if (summary.monthNet < 0 || pctUsed >= 90) {
    badge.textContent = 'ATENÇÃO';
    badge.classList.add('status-alert');
    verdict.textContent =
      pctUsed >= 90
        ? `Você já comprometeu ${pctUsed}% do orçamento. Segure gastos não essenciais nos próximos ${daysLeft} dias.`
        : `Seus gastos superaram as entradas deste mês. Limite diário sugerido: ${formatBRL(dailyLimit)}/dia.`;
  } else if (pctUsed >= 65) {
    badge.textContent = 'EQUILIBRADO';
    badge.classList.add('status-warn');
    verdict.textContent = `Você usou ${pctUsed}% da sua base mensal e tem ${formatBRL(dailyLimit)}/dia disponíveis nos próximos ${daysLeft} dias.`;
  } else {
    badge.textContent = 'SAUDÁVEL';
    badge.classList.add('status-good');
    verdict.textContent =
      summary.monthInv > 0
        ? `Ótimo ritmo! Só ${pctUsed}% comprometido, ${investOnlyPct}% investido e ${formatBRL(dailyLimit)}/dia livre neste mês.`
        : `Tudo sob controle! Só ${pctUsed}% comprometido até agora. Você tem ${formatBRL(dailyLimit)}/dia livre neste mês.`;
  }
}

function renderTransactionsPage() {
  document.getElementById('tx-month-display').textContent = `${MONTHS_SHORT[State.currentMonth]} / ${State.currentYear}`;
  const selectedKey = getMonthKey(State.currentYear, State.currentMonth);
  const query = (document.getElementById('tx-search').value || '').trim().toLowerCase();

  const filtered = State.transactions.filter((tx) => {
    const mKey = tx.monthKey || (tx.date ? tx.date.slice(0, 7) : '');
    if (!State.showAllMonths && mKey !== selectedKey) return false;
    if (State.txFilter !== 'todos' && tx.type !== State.txFilter) return false;
    if (query) {
      const text = `${tx.description || ''} ${tx.category || ''} ${tx.bankName || ''} ${tx.paymentMethod || ''}`.toLowerCase();
      if (!text.includes(query)) return false;
    }
    return true;
  });

  let sumIn = 0;
  let sumOut = 0;
  let sumInv = 0;
  filtered.forEach((tx) => {
    const amt = Number(tx.amount || 0);
    if (tx.type === 'entrada') sumIn += amt;
    if (tx.type === 'gasto') sumOut += amt;
    if (tx.type === 'invest') sumInv += amt;
  });

  document.getElementById('tx-sum-in').textContent = formatBRL(sumIn);
  document.getElementById('tx-sum-out').textContent = formatBRL(sumOut);
  document.getElementById('tx-sum-inv').textContent = formatBRL(sumInv);

  const listEl = document.getElementById('lista-transacoes');
  if (filtered.length === 0) {
    listEl.innerHTML = `<div class="empty-state">Nenhum lançamento encontrado para este filtro.</div>`;
  } else {
    listEl.innerHTML = filtered.map((tx) => buildTransactionItemHtml(tx, true)).join('');
  }
}

function buildTransactionItemHtml(tx, allowDelete) {
  let iconClass = 'tx-out';
  let symbol = '↓';
  let valClass = 'out';
  let formattedAmount = `- ${formatBRL(tx.amount)}`;
  let tagClass = '';

  if (tx.type === 'entrada') {
    iconClass = 'tx-in';
    symbol = '↑';
    valClass = 'in';
    formattedAmount = `+ ${formatBRL(tx.amount)}`;
    tagClass = 'tag-income';
  } else if (tx.type === 'invest') {
    iconClass = 'tx-invest';
    symbol = '◆';
    valClass = 'invest';
    formattedAmount = `◆ ${formatBRL(tx.amount)}`;
    tagClass = 'tag-invest';
  }

  const delBtn = allowDelete
    ? `<button type="button" class="btn-delete-mini" onclick="event.stopPropagation(); handleDeleteTx('${escapeHtml(tx.id)}')" title="Excluir lançamento" aria-label="Excluir lançamento">🗑</button>`
    : '';

  const bankHtml = tx.bankId
    ? `<span class="bank-inline-pill">${renderBankBadgeHtml(tx.bankId)}<span>${escapeHtml(tx.bankName || getBankInfo(tx.bankId).name)}</span></span>`
    : '';

  return `
    <div class="tx-item tx-item-clickable" onclick="openTxDetail('${escapeHtml(tx.id)}')" role="button" tabindex="0">
      <div class="tx-icon ${iconClass}">${escapeHtml(tx.categoryIcon || symbol)}</div>
      <div class="tx-info">
        <p class="tx-name">${escapeHtml(tx.description)}</p>
        <p class="tx-meta">
          <span class="tag ${tagClass}">#${escapeHtml(tx.category || 'Geral')}</span>
          ${bankHtml}
          <span>· ${formatDateBR(tx.date)}</span>
        </p>
      </div>
      <div class="tx-right">
        <p class="tx-value ${valClass} money-val">${formattedAmount}</p>
        ${delBtn}
      </div>
    </div>
  `;
}

function openTxDetail(txId) {
  const tx = State.transactions.find((t) => t.id === txId);
  if (!tx) return;

  const typeLabels = { entrada: '↑ ENTRADA', gasto: '↓ GASTO', invest: '◆ INVESTIMENTO' };
  const pill = document.getElementById('detail-type-pill');
  pill.textContent = typeLabels[tx.type] || 'LANÇAMENTO';
  pill.className = `onboarding-pill ${tx.type === 'entrada' ? 'chip-green' : tx.type === 'invest' ? 'chip-blue' : 'chip-yellow'}`;

  const valEl = document.getElementById('detail-amount-val');
  valEl.textContent =
    tx.type === 'entrada'
      ? `+ ${formatBRL(tx.amount)}`
      : tx.type === 'invest'
        ? `◆ ${formatBRL(tx.amount)}`
        : `- ${formatBRL(tx.amount)}`;
  valEl.className = `detail-amount-val money-val ${tx.type === 'entrada' ? 'text-green' : tx.type === 'invest' ? 'text-blue' : 'text-red'}`;

  document.getElementById('detail-desc-text').textContent = tx.description || '—';

  const bankRow = document.getElementById('detail-bank-row');
  if (tx.bankId) {
    const b = getBankInfo(tx.bankId);
    bankRow.innerHTML = `${renderBankBadgeHtml(tx.bankId)} <span>${escapeHtml(tx.bankName || b.name)}</span>`;
  } else {
    bankRow.textContent = 'Não informado';
  }

  document.getElementById('detail-method-val').textContent = tx.paymentMethod || (tx.type === 'invest' ? 'Aporte' : 'Pix / Outros');
  document.getElementById('detail-cat-val').textContent = `${tx.categoryIcon || ''} ${tx.category || 'Geral'}`.trim();
  document.getElementById('detail-date-val').textContent = formatDateBR(tx.date);

  // Calcula impacto percentual no mês do lançamento
  const mKey = tx.monthKey || (tx.date ? tx.date.slice(0, 7) : '');
  const totalSameType = State.transactions
    .filter((t) => t.type === tx.type && (t.monthKey || (t.date ? t.date.slice(0, 7) : '')) === mKey)
    .reduce((acc, t) => acc + Number(t.amount || 0), 0);
  const pctImpact = totalSameType > 0 ? ((Number(tx.amount || 0) / totalSameType) * 100).toFixed(1).replace('.', ',') : '0,0';

  const impactBox = document.getElementById('detail-impact-box');
  const labelKind = tx.type === 'entrada' ? 'das entradas' : tx.type === 'invest' ? 'dos aportes' : 'dos gastos';
  impactBox.innerHTML = `Representa <strong>${pctImpact}%</strong> ${labelKind} deste mês.`;

  const delBtn = document.getElementById('detail-delete-btn');
  delBtn.onclick = () => {
    closeModal('modal-tx-detail');
    handleDeleteTx(tx.id);
  };

  openModal('modal-tx-detail');
}

function renderInvestmentsPage(summary) {
  document.getElementById('invest-patrimonio-total').textContent = formatBRL(summary.totalInvestedCurrent);

  const yieldEl = document.getElementById('invest-patrimonio-yield');
  const yieldSign = summary.totalInvestedYield >= 0 ? '+' : '';
  yieldEl.textContent = `Aplicado: ${formatBRL(summary.totalInvestedApplied)} · Rendimento: ${yieldSign}${formatBRL(summary.totalInvestedYield)}`;
  yieldEl.style.color = summary.totalInvestedYield >= 0 ? 'var(--green)' : 'var(--red)';

  const listEl = document.getElementById('invest-list');
  if (State.investments.length === 0) {
    listEl.innerHTML = `<div class="empty-state">Você ainda não cadastrou nenhum investimento. Toque em <strong>+ APORTE</strong> para começar!</div>`;
    return;
  }

  listEl.innerHTML = State.investments
    .map((inv) => {
      const applied = Number(inv.investedAmount || 0);
      const current = Number(inv.currentValue || 0);
      const diff = current - applied;
      const diffPct = applied > 0 ? ((diff / applied) * 100).toFixed(1) : '0.0';
      const goal = Number(inv.goalAmount || 0);
      const goalPct = goal > 0 ? Math.min(Math.round((current / goal) * 100), 100) : 0;

      return `
        <div class="invest-card">
          <div class="invest-card-top">
            <div>
              <p class="invest-name">${escapeHtml(inv.name)}</p>
              <p class="invest-type">${escapeHtml(inv.type || 'Investimento')}${inv.yieldText ? ` · ${escapeHtml(inv.yieldText)}` : ''}</p>
            </div>
            <span class="invest-badge">${diff >= 0 ? 'POSITIVO' : 'OSCILAÇÃO'}</span>
          </div>
          <div class="invest-card-nums">
            <div>
              <p class="invest-num-label">Aplicado</p>
              <p class="invest-num-val money-val">${formatBRL(applied)}</p>
            </div>
            <div>
              <p class="invest-num-label">Rendimento</p>
              <p class="invest-num-val ${diff >= 0 ? 'green' : 'red'} money-val">${formatBRL(diff, true)} (${diff >= 0 ? '+' : ''}${diffPct}%)</p>
            </div>
            <div>
              <p class="invest-num-label">Total Atual</p>
              <p class="invest-num-val money-val">${formatBRL(current)}</p>
            </div>
          </div>
          ${
            goal > 0
              ? `
            <div class="invest-progress-track">
              <div class="invest-progress-fill" style="width: ${goalPct}%;"></div>
            </div>
          `
              : ''
          }
          <div class="invest-card-footer">
            <p class="invest-progress-note">
              ${goal > 0 ? `Meta: ${formatBRL(goal)} — <strong>${goalPct}%</strong> atingido` : 'Sem meta definida'}
            </p>
            <div class="invest-actions">
              <button type="button" class="btn-mini" onclick="quickTopUpInvest('${escapeHtml(inv.id)}')">+ APORTE</button>
              <button type="button" class="btn-mini" onclick="openEditInvestModal('${escapeHtml(inv.id)}')">✎ VALOR</button>
              <button type="button" class="btn-mini" onclick="handleDeleteInvest('${escapeHtml(inv.id)}')">🗑</button>
            </div>
          </div>
        </div>
      `;
    })
    .join('');
}

function renderBalancoPage(summary) {
  document.getElementById('month-display').textContent = `${MONTHS_SHORT[State.currentMonth]} / ${State.currentYear}`;

  const resEl = document.getElementById('balanco-result-value');
  resEl.textContent = formatBRL(summary.monthNet, true);
  resEl.className = `balanco-result-value money-val ${summary.monthNet >= 0 ? 'green' : 'red'}`;

  const subEl = document.getElementById('balanco-result-sub');
  const balancoMood = document.getElementById('balanco-mood-sticker');
  if (balancoMood) balancoMood.className = 'mood-sticker mood-sticker-dark';

  if (summary.monthIn === 0 && summary.monthOut === 0) {
    subEl.textContent = 'Sem lançamentos registrados neste mês.';
    if (balancoMood) balancoMood.textContent = '☀ SEM DADOS';
  } else if (summary.monthNet >= 0) {
    const savePct = summary.monthIn > 0 ? Math.round(((summary.monthNet - summary.monthInv) / summary.monthIn) * 100) : 0;
    subEl.textContent = `Mês positivo! Sobraram ${formatBRL(summary.monthNet)} após os gastos (${Math.max(savePct, 0)}% livre).`;
    if (balancoMood) balancoMood.textContent = '✦ MÊS NO AZUL';
  } else {
    subEl.textContent = `Atenção: os gastos superaram as entradas em ${formatBRL(Math.abs(summary.monthNet))}.`;
    if (balancoMood) {
      balancoMood.textContent = '🔥 ATENÇÃO';
      balancoMood.classList.add('mood-alert');
    }
  }

  document.getElementById('balanco-kpi-in').textContent = formatBRL(summary.monthIn);
  document.getElementById('balanco-kpi-out').textContent = formatBRL(summary.monthOut);
  document.getElementById('balanco-kpi-inv').textContent = formatBRL(summary.monthInv);

  // Barra empilhada: Divisão da Renda (%)
  const baseIncome = summary.monthIn > 0 ? summary.monthIn : summary.monthOut + summary.monthInv;
  let pctOut = 0;
  let pctInv = 0;
  let pctFree = 100;

  if (baseIncome > 0) {
    pctOut = Math.round((summary.monthOut / baseIncome) * 100);
    pctInv = Math.round((summary.monthInv / baseIncome) * 100);
    pctFree = Math.max(0, 100 - pctOut - pctInv);
  }

  const totalBar = pctOut + pctInv + pctFree || 100;
  document.getElementById('seg-out').style.width = `${(pctOut / totalBar) * 100}%`;
  document.getElementById('seg-inv').style.width = `${(pctInv / totalBar) * 100}%`;
  document.getElementById('seg-free').style.width = `${(pctFree / totalBar) * 100}%`;

  document.getElementById('leg-out-pct').textContent = `${pctOut}%`;
  document.getElementById('leg-inv-pct').textContent = `${pctInv}%`;
  document.getElementById('leg-free-pct').textContent = `${pctFree}%`;

  // Gráfico 6 meses (calculado dinamicamente dos lançamentos reais)
  renderSixMonthChart();

  // Lista de Gastos por Categoria em %
  const pctListEl = document.getElementById('balanco-pct-list');
  const entries = Object.entries(summary.expenseByCategory).sort((a, b) => b[1] - a[1]);

  if (entries.length === 0 || summary.monthOut <= 0) {
    pctListEl.innerHTML = `<div class="empty-state">Sem gastos registrados neste mês para calcular porcentagens.</div>`;
  } else {
    pctListEl.innerHTML = entries.map(([cat, val]) => buildPctBarHtml(cat, val, summary.monthOut)).join('');
  }
}

function buildPctBarHtml(category, value, totalOut) {
  const pct = totalOut > 0 ? (value / totalOut) * 100 : 0;
  const pctFormatted = pct.toFixed(1).replace('.', ',');
  const color = CATEGORY_COLORS[category] || '#FFD600';

  return `
    <div class="pct-item">
      <div class="pct-label-row">
        <span class="pct-dot" style="background: ${color};"></span>
        <span class="pct-cat">${escapeHtml(category)}</span>
        <span class="pct-val">${pctFormatted}% · <span class="money-val">${formatBRL(value)}</span></span>
      </div>
      <div class="pct-track">
        <div class="pct-fill" style="width: ${Math.min(pct, 100)}%; background: ${color};"></div>
      </div>
    </div>
  `;
}

function renderSixMonthChart() {
  const chartEl = document.getElementById('balanco-bar-chart');
  const buckets = [];

  for (let offset = 5; offset >= 0; offset--) {
    let m = State.currentMonth - offset;
    let y = State.currentYear;
    while (m < 0) {
      m += 12;
      y--;
    }
    const key = getMonthKey(y, m);
    let mIn = 0;
    let mOut = 0;

    State.transactions.forEach((tx) => {
      const txKey = tx.monthKey || (tx.date ? tx.date.slice(0, 7) : '');
      if (txKey === key) {
        if (tx.type === 'entrada') mIn += Number(tx.amount || 0);
        if (tx.type === 'gasto') mOut += Number(tx.amount || 0);
      }
    });

    buckets.push({
      label: MONTHS_SHORT[m],
      net: mIn - mOut,
      isCurrent: offset === 0
    });
  }

  const maxAbs = Math.max(...buckets.map((b) => Math.abs(b.net)), 100);

  chartEl.innerHTML = buckets
    .map((b) => {
      const h = Math.max(8, Math.round((Math.abs(b.net) / maxAbs) * 95));
      const classes = ['bar-fill'];
      if (b.net < 0) classes.push('negative');
      else if (b.isCurrent) classes.push('active');

      return `
        <div class="bar-group">
          <div class="bar-wrapper">
            <div class="${classes.join(' ')}" style="height: ${h}%;" data-val="${escapeHtml(formatBRL(b.net, true))}"></div>
          </div>
          <p class="bar-label">${b.label}${b.isCurrent ? ' ✦' : ''}</p>
        </div>
      `;
    })
    .join('');
}

// ─── ONBOARDING (PRIMEIRO CADASTRO) ───
function openOnboardingModal() {
  const user = State.user;
  const p = State.profile || {};

  State.pendingOnbLogo = p.companyLogo || null;
  State.pendingOnbAvatar = p.customPhotoURL || null;
  document.getElementById('onb-name').value = p.displayName || user.displayName || '';
  document.getElementById('onb-role').value = p.roleOrAccountType || '';
  document.getElementById('onb-company').value = p.companyName || '';
  document.getElementById('onb-initial-balance').value = p.initialBalance != null ? p.initialBalance : 0;
  document.getElementById('onb-budget').value = p.monthlyBudget || '';
  document.getElementById('onb-pin').value = '';
  document.getElementById('onb-pin-confirm').value = '';

  updateOnboardingPreview();
  document.getElementById('modal-onboarding').classList.add('open');
  document.body.style.overflow = 'hidden';
}

function updateOnboardingPreview() {
  const name = document.getElementById('onb-name').value.trim() || 'Seu Nome';
  const role = document.getElementById('onb-role').value.trim() || 'Carteira Soleil';
  const company = document.getElementById('onb-company').value.trim() || 'Sua Empresa';

  document.getElementById('onb-preview-name').textContent = name;
  document.getElementById('onb-preview-role').textContent = role;
  document.getElementById('onb-preview-company-name').textContent = company;

  const avatarPrev = document.getElementById('onb-avatar-preview');
  const clearAvatarBtn = document.getElementById('onb-clear-avatar');
  const avatarSrc = State.pendingOnbAvatar || (State.user && State.user.photoURL) || 'images/soleil_O_black.png';
  if (avatarPrev) avatarPrev.src = avatarSrc;
  if (clearAvatarBtn) clearAvatarBtn.classList.toggle('hidden', !State.pendingOnbAvatar);

  const logoImg = document.getElementById('onb-preview-company-logo');
  const logoFallback = document.getElementById('onb-preview-company-fallback');
  const clearBtn = document.getElementById('onb-clear-logo');

  if (State.pendingOnbLogo) {
    logoImg.src = State.pendingOnbLogo;
    logoImg.classList.remove('hidden');
    logoFallback.classList.add('hidden');
    clearBtn.classList.remove('hidden');
  } else {
    logoImg.classList.add('hidden');
    logoFallback.classList.remove('hidden');
    clearBtn.classList.add('hidden');
  }
}

// ─── PERFIL & EMPRESA MODAL ───
function populateProfileModal() {
  const p = State.profile || {};
  const u = State.user;

  State.pendingProfLogo = p.companyLogo || null;
  State.pendingProfAvatar = p.customPhotoURL || null;

  const photoEl = document.getElementById('prof-google-photo');
  if (u && u.photoURL) {
    photoEl.src = u.photoURL;
    photoEl.classList.remove('hidden');
  } else {
    photoEl.classList.add('hidden');
  }

  document.getElementById('prof-google-email').textContent = (u && u.email) || '';
  document.getElementById('prof-name').value = p.displayName || (u && u.displayName) || '';
  document.getElementById('prof-role').value = p.roleOrAccountType || '';
  document.getElementById('prof-company').value = p.companyName || '';
  document.getElementById('prof-initial-balance').value = Number(p.initialBalance || 0);
  document.getElementById('prof-budget').value = p.monthlyBudget ? Number(p.monthlyBudget) : '';

  const fkStatus = document.getElementById('prof-fortknox-status');
  const lockBtn = document.getElementById('btn-lock-now');
  if (fkStatus) fkStatus.textContent = p.pinHash ? 'PIN de 4 dígitos ativo' : 'PIN não configurado';
  if (lockBtn) lockBtn.classList.toggle('hidden', !p.pinHash);

  refreshProfAvatarPreview();
  refreshProfLogoPreview();
}

function refreshProfAvatarPreview() {
  const img = document.getElementById('prof-avatar-preview');
  const empty = document.getElementById('prof-avatar-empty');
  const clearBtn = document.getElementById('prof-clear-avatar');
  const previewSrc = State.pendingProfAvatar || (State.user && State.user.photoURL) || '';

  if (previewSrc) {
    img.src = previewSrc;
    img.classList.remove('hidden');
    empty.classList.add('hidden');
  } else {
    img.classList.add('hidden');
    empty.classList.remove('hidden');
  }
  clearBtn.classList.toggle('hidden', !State.pendingProfAvatar);
}

function refreshProfLogoPreview() {
  const img = document.getElementById('prof-company-logo-preview');
  const empty = document.getElementById('prof-company-logo-empty');
  const clearBtn = document.getElementById('prof-clear-logo');

  if (State.pendingProfLogo) {
    img.src = State.pendingProfLogo;
    img.classList.remove('hidden');
    empty.classList.add('hidden');
    clearBtn.classList.remove('hidden');
  } else {
    img.classList.add('hidden');
    empty.classList.remove('hidden');
    clearBtn.classList.add('hidden');
  }
}

// ─── INVESTIMENTOS MODAIS ───
function prepareInvestModal(preselectId = '') {
  const selectWrap = document.getElementById('existing-invest-wrap');
  const select = document.getElementById('inv-existing-select');

  if (State.investments.length > 0) {
    selectWrap.classList.remove('hidden');
    select.innerHTML =
      `<option value="">+ Criar novo investimento</option>` +
      State.investments
        .map((inv) => `<option value="${escapeHtml(inv.id)}">Aportar em: ${escapeHtml(inv.name)} (${formatBRL(inv.currentValue)})</option>`)
        .join('');
    select.value = preselectId || '';
  } else {
    selectWrap.classList.add('hidden');
    select.value = '';
  }

  document.getElementById('inv-date').value = todayISO();
  onSelectExistingInvest();
}

function onSelectExistingInvest() {
  const existingId = document.getElementById('inv-existing-select').value;
  const newFields = document.getElementById('inv-new-fields');
  newFields.classList.toggle('hidden', Boolean(existingId));
}

function quickTopUpInvest(invId) {
  prepareInvestModal(invId);
  const modal = document.getElementById('modal-novo-invest');
  modal.classList.add('open');
  document.body.style.overflow = 'hidden';
}

function openEditInvestModal(invId) {
  const inv = State.investments.find((i) => i.id === invId);
  if (!inv) return;
  document.getElementById('edit-inv-id').value = inv.id;
  document.getElementById('edit-inv-title').textContent = `✎ ${inv.name}`;
  document.getElementById('edit-inv-current').value = Number(inv.currentValue || 0);
  document.getElementById('edit-inv-goal').value = Number(inv.goalAmount || 0);
  openModal('modal-edit-invest');
}

// ─── AÇÕES FIRESTORE ───
async function handleDeleteTx(txId) {
  if (!State.user || !txId) return;
  if (!confirm('Remover este lançamento do extrato?')) return;
  try {
    await FirebaseService.deleteTransaction(State.user.uid, txId);
    showToast('Lançamento removido!', 'info');
  } catch (err) {
    showToast(`Erro ao remover: ${err.message}`, 'error');
  }
}

async function handleDeleteInvest(invId) {
  if (!State.user || !invId) return;
  if (!confirm('Excluir este investimento da sua carteira?')) return;
  try {
    await FirebaseService.deleteInvestment(State.user.uid, invId);
    showToast('Investimento removido!', 'info');
  } catch (err) {
    showToast(`Erro ao excluir: ${err.message}`, 'error');
  }
}

// ─── MODO CLARO / ESCURO ───
function applyTheme(theme) {
  const safeTheme = theme === 'dark' ? 'dark' : 'light';
  document.documentElement.setAttribute('data-theme', safeTheme);
  localStorage.setItem('soleil_theme', safeTheme);
  const icon = document.getElementById('theme-icon');
  if (icon) icon.textContent = safeTheme === 'dark' ? '☀' : '🌙';
}

function toggleTheme() {
  const current = document.documentElement.getAttribute('data-theme') || 'light';
  applyTheme(current === 'dark' ? 'light' : 'dark');
}

// ─── SOLEIL FORTKNOX (PIN 4 DÍGITOS) ───
const Fortknox = {
  entered: '',
  attempts: 0,
  lockedUntil: 0,

  showLockScreen() {
    const screen = document.getElementById('fortknox-screen');
    const appShell = document.getElementById('app-shell');
    if (appShell) appShell.classList.add('hidden');
    document.getElementById('modal-onboarding').classList.remove('open');
    document.getElementById('modal-fortknox-setup').classList.remove('open');

    const p = State.profile || {};
    const u = State.user || {};
    const name = p.displayName || u.displayName || 'Titular Soleil';
    const photo = p.customPhotoURL || p.photoURL || u.photoURL;

    document.getElementById('fk-user-name').textContent = name;
    const avatarImg = document.getElementById('fk-user-avatar');
    const avatarFallback = document.getElementById('fk-user-initials');
    if (photo) {
      avatarImg.src = photo;
      avatarImg.classList.remove('hidden');
      avatarFallback.classList.add('hidden');
    } else {
      avatarImg.classList.add('hidden');
      avatarFallback.classList.remove('hidden');
      avatarFallback.textContent = name.slice(0, 2).toUpperCase();
    }

    this.entered = '';
    this.hideError();
    this.renderDots();
    screen.classList.remove('hidden');
  },

  hideLockScreen() {
    document.getElementById('fortknox-screen').classList.add('hidden');
  },

  renderDots() {
    const dots = document.querySelectorAll('#fk-pin-dots .pin-dot');
    dots.forEach((d, idx) => d.classList.toggle('filled', idx < this.entered.length));
  },

  showError(msg) {
    const el = document.getElementById('fk-error');
    const dotsRow = document.getElementById('fk-pin-dots');
    if (el) {
      el.textContent = msg;
      el.classList.remove('hidden');
    }
    if (dotsRow) {
      dotsRow.classList.remove('shake');
      void dotsRow.offsetWidth;
      dotsRow.classList.add('shake');
    }
  },

  hideError() {
    const el = document.getElementById('fk-error');
    if (el) el.classList.add('hidden');
  },

  pressDigit(digit) {
    if (Date.now() < this.lockedUntil) {
      const secs = Math.ceil((this.lockedUntil - Date.now()) / 1000);
      this.showError(`Muitas tentativas. Aguarde ${secs}s.`);
      return;
    }
    if (this.entered.length >= 4) return;
    this.hideError();
    this.entered += String(digit);
    this.renderDots();

    if (this.entered.length === 4) {
      this.verifyPin();
    }
  },

  backspace() {
    if (this.entered.length === 0) return;
    this.entered = this.entered.slice(0, -1);
    this.renderDots();
  },

  clearPin() {
    this.entered = '';
    this.hideError();
    this.renderDots();
  },

  async verifyPin() {
    if (!State.user || !State.profile || !State.profile.pinHash) return;
    const candidateHash = await hashPin(State.user.uid, this.entered);

    if (candidateHash === State.profile.pinHash) {
      this.attempts = 0;
      this.entered = '';
      State.fortknoxUnlocked = true;
      this.hideLockScreen();
      document.getElementById('app-shell').classList.remove('hidden');
      renderAll();
      spawnSolarBurst(['#FFD600', '#00B865']);
    } else {
      this.attempts++;
      this.entered = '';
      this.renderDots();
      if (this.attempts >= 5) {
        this.lockedUntil = Date.now() + 15000;
        this.attempts = 0;
        this.showError('5 erros seguidos. Cofre pausado por 15s.');
      } else {
        this.showError(`PIN incorreto (${this.attempts}/5).`);
      }
    }
  },

  openSetup(allowClose = true) {
    State.fortknoxAllowClose = allowClose;
    const closeBtn = document.getElementById('fk-setup-close-btn');
    if (closeBtn) closeBtn.classList.toggle('hidden', !allowClose);

    const desc = document.getElementById('fk-setup-desc');
    if (desc) {
      desc.innerHTML = allowClose
        ? 'Digite um novo PIN pessoal de <strong>4 dígitos numéricos</strong> para o Soleil Fortknox.'
        : 'Sua conta ainda não tem PIN. Crie um PIN de <strong>4 dígitos numéricos</strong> para proteger o acesso ao seu Soleil.';
    }

    document.getElementById('fk-new-pin').value = '';
    document.getElementById('fk-new-pin-confirm').value = '';
    if (allowClose) closeModal('modal-perfil');
    document.getElementById('modal-fortknox-setup').classList.add('open');
    document.body.style.overflow = 'hidden';
    setTimeout(() => document.getElementById('fk-new-pin').focus(), 140);
  },

  lockNow() {
    closeModal('modal-perfil');
    State.fortknoxUnlocked = false;
    this.showLockScreen();
    showToast('Soleil Fortknox bloqueado 🔒', 'info');
  }
};

// ─── CONTROLADOR PRINCIPAL & EVENTOS ───
const SoleilApp = {
  splashElapsed: false,
  deferredInstallPrompt: null,

  init() {
    applyTheme(localStorage.getItem('soleil_theme') || 'light');
    applyPrivacyState();
    this.registerPWA();

    // Splash Screen simples sempre dura 4,5 segundos
    const bootEl = document.getElementById('boot-screen');
    setTimeout(() => {
      this.splashElapsed = true;
      if (bootEl) {
        bootEl.classList.add('fade-out');
        setTimeout(() => bootEl.classList.add('hidden'), 420);
      }
    }, 4500);

    if (window.location.protocol === 'file:') {
      document.getElementById('file-protocol-warning').classList.remove('hidden');
    }

    try {
      FirebaseService.init();
    } catch (err) {
      document.getElementById('auth-screen').classList.remove('hidden');
      this.showAuthError(err.message);
      return;
    }

    this.bindEvents();

    FirebaseService.onAuthChange((user) => {
      if (!user) {
        State.user = null;
        State.profile = null;
        State.profileLoaded = false;
        State.fortknoxUnlocked = false;
        State.transactions = [];
        State.investments = [];
        FirebaseService.clearListeners();

        document.getElementById('app-shell').classList.add('hidden');
        document.getElementById('fortknox-screen').classList.add('hidden');
        document.getElementById('modal-fortknox-setup').classList.remove('open');
        document.getElementById('modal-onboarding').classList.remove('open');
        document.getElementById('auth-screen').classList.remove('hidden');
        return;
      }

      State.user = user;
      document.getElementById('auth-screen').classList.add('hidden');
      this.startListening(user.uid);
    });
  },

  startListening(uid) {
    FirebaseService.listenUserData(uid, {
      onProfile: (profile) => {
        State.profile = profile;
        State.profileLoaded = true;

        if (!profile || !profile.onboardingComplete) {
          document.getElementById('app-shell').classList.add('hidden');
          document.getElementById('fortknox-screen').classList.add('hidden');
          openOnboardingModal();
        } else if (!profile.pinHash) {
          document.getElementById('modal-onboarding').classList.remove('open');
          document.getElementById('app-shell').classList.add('hidden');
          document.getElementById('fortknox-screen').classList.add('hidden');
          Fortknox.openSetup(false);
        } else if (!State.fortknoxUnlocked) {
          document.getElementById('modal-onboarding').classList.remove('open');
          document.getElementById('modal-fortknox-setup').classList.remove('open');
          document.body.style.overflow = '';
          Fortknox.showLockScreen();
        } else {
          document.getElementById('modal-onboarding').classList.remove('open');
          document.getElementById('modal-fortknox-setup').classList.remove('open');
          Fortknox.hideLockScreen();
          document.body.style.overflow = '';
          document.getElementById('app-shell').classList.remove('hidden');
          renderAll();
        }
      },
      onTransactions: (items) => {
        State.transactions = items;
        renderAll();
      },
      onInvestments: (items) => {
        State.investments = items;
        renderAll();
      },
      onError: (err) => {
        console.error('Erro Firestore:', err);
        State.listenersNeedReattach = true;
        if (err && err.code === 'permission-denied') {
          showToast('Permissão negada no Firestore. Publique as Regras e recarregue (F5).', 'error');
        } else {
          showToast('Erro de sincronização com o banco.', 'error');
        }
      }
    });
  },

  showAuthError(msg) {
    const box = document.getElementById('auth-error-box');
    box.textContent = msg;
    box.classList.remove('hidden');
  },

  registerPWA() {
    if ('serviceWorker' in navigator && (window.location.protocol === 'https:' || window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')) {
      navigator.serviceWorker.register('./sw.js').then((reg) => {
        reg.update();
      }).catch((err) => {
        console.warn('SW registro:', err);
      });
    }

    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      this.deferredInstallPrompt = e;
      const btn = document.getElementById('btn-install-pwa');
      if (btn) btn.classList.remove('hidden');
    });

    window.addEventListener('appinstalled', () => {
      this.deferredInstallPrompt = null;
      const btn = document.getElementById('btn-install-pwa');
      if (btn) btn.classList.add('hidden');
      showToast('Soleil instalado como app!', 'success');
    });
  },

  async installPWA() {
    if (!this.deferredInstallPrompt) return;
    this.deferredInstallPrompt.prompt();
    const { outcome } = await this.deferredInstallPrompt.userChoice;
    if (outcome === 'accepted') {
      this.deferredInstallPrompt = null;
      const btn = document.getElementById('btn-install-pwa');
      if (btn) btn.classList.add('hidden');
    }
  },

  async logout() {
    try {
      await FirebaseService.logout();
      document.getElementById('modal-perfil').classList.remove('open');
      document.body.style.overflow = '';
      showToast('Você saiu da conta.', 'info');
    } catch (err) {
      showToast('Erro ao sair da conta.', 'error');
    }
  },

  bindEvents() {
    // Login Google
    document.getElementById('btn-google-login').addEventListener('click', async () => {
      const btn = document.getElementById('btn-google-login');
      document.getElementById('auth-error-box').classList.add('hidden');
      btn.disabled = true;
      try {
        await FirebaseService.loginWithGoogle();
      } catch (err) {
        let msg = err.message || 'Não foi possível entrar com o Google.';
        if (err.code === 'auth/popup-closed-by-user') {
          msg = 'Login cancelado. Tente novamente quando quiser.';
        } else if (err.code === 'auth/operation-not-allowed') {
          msg = 'Ative o provedor "Google" em Firebase Console > Authentication > Sign-in method.';
        } else if (err.code === 'auth/unauthorized-domain') {
          msg = `Domínio "${window.location.hostname}" não autorizado no Firebase Auth. Adicione-o em Authentication > Settings > Authorized domains.`;
        }
        this.showAuthError(msg);
      } finally {
        btn.disabled = false;
      }
    });

    // Botões de tema, privacidade & avatar
    const themeBtn = document.getElementById('btn-toggle-theme');
    if (themeBtn) themeBtn.addEventListener('click', toggleTheme);
    document.getElementById('btn-toggle-privacy').addEventListener('click', togglePrivacy);
    document.getElementById('btn-perfil').addEventListener('click', () => openModal('modal-perfil'));

    // Preview ao vivo no onboarding
    ['onb-name', 'onb-role', 'onb-company'].forEach((id) => {
      document.getElementById(id).addEventListener('input', updateOnboardingPreview);
    });

    document.getElementById('onb-company-logo-file').addEventListener('change', async (e) => {
      const file = e.target.files[0];
      if (!file) return;
      try {
        State.pendingOnbLogo = await compressImageFile(file);
        updateOnboardingPreview();
      } catch (err) {
        showToast(err.message, 'error');
      }
    });

    document.getElementById('onb-clear-logo').addEventListener('click', () => {
      State.pendingOnbLogo = null;
      document.getElementById('onb-company-logo-file').value = '';
      updateOnboardingPreview();
    });

    // Teclado físico para Soleil Fortknox quando bloqueado
    document.addEventListener('keydown', (e) => {
      const fkScreen = document.getElementById('fortknox-screen');
      if (!fkScreen || fkScreen.classList.contains('hidden')) return;
      if (/^[0-9]$/.test(e.key)) {
        e.preventDefault();
        Fortknox.pressDigit(e.key);
      } else if (e.key === 'Backspace') {
        e.preventDefault();
        Fortknox.backspace();
      }
    });

    // Foto de perfil no Onboarding
    document.getElementById('onb-avatar-file').addEventListener('change', async (e) => {
      const file = e.target.files[0];
      if (!file) return;
      try {
        State.pendingOnbAvatar = await compressImageFile(file, 220);
        updateOnboardingPreview();
      } catch (err) {
        showToast(err.message, 'error');
      }
    });

    document.getElementById('onb-clear-avatar').addEventListener('click', () => {
      State.pendingOnbAvatar = null;
      document.getElementById('onb-avatar-file').value = '';
      updateOnboardingPreview();
    });

    // Submit Onboarding (Primeiro Cadastro + PIN Fortknox 4 dígitos)
    document.getElementById('form-onboarding').addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!State.user) return;

      const displayName = document.getElementById('onb-name').value.trim();
      if (!displayName) {
        showToast('Digite seu nome completo.', 'error');
        return;
      }

      const pin = document.getElementById('onb-pin').value.trim();
      const pinConfirm = document.getElementById('onb-pin-confirm').value.trim();
      if (!/^\d{4}$/.test(pin)) {
        showToast('O PIN Soleil Fortknox deve ter exatamente 4 números.', 'error');
        document.getElementById('onb-pin').focus();
        return;
      }
      if (pin !== pinConfirm) {
        showToast('Os dois PINs digitados não conferem.', 'error');
        document.getElementById('onb-pin-confirm').focus();
        return;
      }

      const pinHash = await hashPin(State.user.uid, pin);
      const payload = {
        uid: State.user.uid,
        email: State.user.email || '',
        photoURL: State.user.photoURL || '',
        customPhotoURL: State.pendingOnbAvatar || '',
        displayName,
        roleOrAccountType: document.getElementById('onb-role').value.trim() || 'Carteira Soleil',
        companyName: document.getElementById('onb-company').value.trim(),
        companyLogo: State.pendingOnbLogo || '',
        initialBalance: Number(document.getElementById('onb-initial-balance').value || 0),
        monthlyBudget: Number(document.getElementById('onb-budget').value || 0),
        pinHash,
        fortknoxEnabled: true,
        onboardingComplete: true
      };

      State.fortknoxUnlocked = true;
      try {
        await FirebaseService.saveProfile(State.user.uid, payload);
        spawnSolarBurst();
        showToast('Bem-vindo(a) ao Soleil! Fortknox ativado 🔐', 'success');
      } catch (err) {
        showToast(`Erro ao salvar cadastro: ${err.message}`, 'error');
      }
    });

    // Configurar / Alterar PIN Soleil Fortknox
    document.getElementById('form-fortknox-setup').addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!State.user) return;

      const pin = document.getElementById('fk-new-pin').value.trim();
      const pinConfirm = document.getElementById('fk-new-pin-confirm').value.trim();

      if (!/^\d{4}$/.test(pin)) {
        showToast('O PIN precisa ter exatamente 4 dígitos numéricos.', 'error');
        document.getElementById('fk-new-pin').focus();
        return;
      }
      if (pin !== pinConfirm) {
        showToast('A confirmação do PIN não confere.', 'error');
        document.getElementById('fk-new-pin-confirm').focus();
        return;
      }

      const pinHash = await hashPin(State.user.uid, pin);
      State.fortknoxUnlocked = true;
      document.getElementById('modal-fortknox-setup').classList.remove('open');
      document.body.style.overflow = '';

      try {
        await FirebaseService.saveProfile(State.user.uid, {
          pinHash,
          fortknoxEnabled: true
        });
        spawnSolarBurst(['#FFD600', '#00B865']);
        showToast('PIN Soleil Fortknox salvo com sucesso! 🔐', 'success');
      } catch (err) {
        showToast(`Erro ao salvar PIN: ${err.message}`, 'error');
      }
    });

    // Foto de perfil no modal de Perfil
    document.getElementById('prof-avatar-file').addEventListener('change', async (e) => {
      const file = e.target.files[0];
      if (!file) return;
      try {
        State.pendingProfAvatar = await compressImageFile(file, 220);
        refreshProfAvatarPreview();
      } catch (err) {
        showToast(err.message, 'error');
      }
    });

    document.getElementById('prof-clear-avatar').addEventListener('click', () => {
      State.pendingProfAvatar = null;
      document.getElementById('prof-avatar-file').value = '';
      refreshProfAvatarPreview();
    });

    // Logo no modal de Perfil
    document.getElementById('prof-company-logo-file').addEventListener('change', async (e) => {
      const file = e.target.files[0];
      if (!file) return;
      try {
        State.pendingProfLogo = await compressImageFile(file);
        refreshProfLogoPreview();
      } catch (err) {
        showToast(err.message, 'error');
      }
    });

    document.getElementById('prof-clear-logo').addEventListener('click', () => {
      State.pendingProfLogo = null;
      document.getElementById('prof-company-logo-file').value = '';
      refreshProfLogoPreview();
    });

    // Submit Perfil (fecha imediatamente após validar)
    document.getElementById('form-perfil').addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!State.user) return;
      const payload = {
        displayName: document.getElementById('prof-name').value.trim(),
        customPhotoURL: State.pendingProfAvatar || '',
        roleOrAccountType: document.getElementById('prof-role').value.trim() || 'Carteira Pessoal',
        companyName: document.getElementById('prof-company').value.trim(),
        companyLogo: State.pendingProfLogo || '',
        initialBalance: Number(document.getElementById('prof-initial-balance').value || 0),
        monthlyBudget: Number(document.getElementById('prof-budget').value || 0),
        onboardingComplete: true
      };
      closeModal('modal-perfil');
      try {
        await FirebaseService.saveProfile(State.user.uid, payload);
        showToast('Perfil e empresa atualizados!', 'success');
      } catch (err) {
        showToast(`Erro ao atualizar: ${err.message}`, 'error');
      }
    });

    // Submit Transação (Gasto / Entrada — fecha imediatamente ao concluir)
    document.getElementById('form-tx').addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!State.user) {
        showToast('Faça login com o Google primeiro.', 'error');
        return;
      }

      const txType = State.txModalType || 'gasto';
      const rawAmount = document.getElementById('tx-amount').value;
      const amount = parseFloat(String(rawAmount || '').replace(',', '.'));
      const description = document.getElementById('tx-desc').value.trim();
      const date = document.getElementById('tx-date').value || todayISO();
      const selectedCatBtn = document.querySelector('#tx-category-grid .cat-btn.selected');
      const category = (selectedCatBtn && selectedCatBtn.dataset.cat) || 'Outros';
      const categoryIcon = (selectedCatBtn && selectedCatBtn.dataset.icon) || '✦';
      const selectedBankBtn = document.querySelector('#tx-bank-grid .bank-option-btn.selected');
      const bankId = (selectedBankBtn && selectedBankBtn.dataset.bankId) || 'outro';
      const bankName = (selectedBankBtn && selectedBankBtn.dataset.bankName) || 'Outro Banco';
      const selectedMethodBtn = document.querySelector('#tx-method-row .method-pill.selected');
      const paymentMethod = (selectedMethodBtn && selectedMethodBtn.dataset.method) || 'Pix';

      if (!Number.isFinite(amount) || amount <= 0) {
        showToast('Digite um valor maior que zero.', 'error');
        document.getElementById('tx-amount').focus();
        return;
      }

      if (!description) {
        showToast('Digite uma descrição para o lançamento.', 'error');
        document.getElementById('tx-desc').focus();
        return;
      }

      // Fecha a janela imediatamente e atualiza o mês selecionado
      const [yr, mo] = date.split('-').map(Number);
      if (yr && mo) {
        State.currentYear = yr;
        State.currentMonth = mo - 1;
      }
      document.getElementById('form-tx').reset();
      document.getElementById('tx-date').value = todayISO();
      closeModal('modal-tx');

      if (txType === 'entrada') {
        spawnSolarBurst(['#00B865', '#FFD600', '#D4F5E6']);
      }

      try {
        await FirebaseService.addTransaction(State.user.uid, {
          type: txType,
          amount: Number(amount.toFixed(2)),
          description,
          category,
          categoryIcon,
          bankId,
          bankName,
          paymentMethod,
          date,
          monthKey: date.slice(0, 7)
        });

        if (State.listenersNeedReattach) {
          State.listenersNeedReattach = false;
          SoleilApp.startListening(State.user.uid);
        }

        showToast(txType === 'entrada' ? 'Entrada registrada! ↑' : 'Gasto registrado! ↓', 'success');
      } catch (err) {
        console.error('Erro addTransaction:', err);
        const msg = err && err.code === 'permission-denied'
          ? 'Firestore bloqueou o registro (permission-denied). Publique as regras!'
          : `Erro ao salvar: ${err.message}`;
        showToast(msg, 'error');
      }
    });

    // Submit Investimento / Aporte (fecha imediatamente ao concluir)
    document.getElementById('form-invest').addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!State.user) return;

      const existingId = document.getElementById('inv-existing-select').value;
      const amount = Number(document.getElementById('inv-amount').value);
      const date = document.getElementById('inv-date').value || todayISO();
      const debitBalance = document.getElementById('inv-debit-balance').checked;

      let name = '';
      let type = 'Renda Fixa';
      let yieldText = '';
      let goalAmount = 0;

      if (!existingId) {
        name = document.getElementById('inv-name').value.trim();
        if (!name) {
          showToast('Informe o nome do investimento.', 'error');
          return;
        }
        const selectedType = document.querySelector('#inv-type-grid .cat-btn.selected');
        type = (selectedType && selectedType.dataset.cat) || 'Renda Fixa';
        yieldText = document.getElementById('inv-yield').value.trim();
        goalAmount = Number(document.getElementById('inv-goal').value || 0);
      }

      if (!amount || amount <= 0) {
        showToast('Informe um valor de aporte válido.', 'error');
        return;
      }

      document.getElementById('form-invest').reset();
      document.getElementById('inv-debit-balance').checked = true;
      closeModal('modal-novo-invest');
      spawnSolarBurst(['#246BFD', '#FFD600', '#7C3AED']);

      try {
        await FirebaseService.addInvestmentAporte(State.user.uid, {
          existingId,
          name,
          type,
          yieldText,
          goalAmount,
          amount,
          date,
          debitBalance
        });
        showToast('Aporte registrado com sucesso! ◆', 'success');
      } catch (err) {
        showToast(`Erro no aporte: ${err.message}`, 'error');
      }
    });

    // Submit Edição de Valor do Investimento
    document.getElementById('form-edit-invest').addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!State.user) return;
      const invId = document.getElementById('edit-inv-id').value;
      const currentValue = Number(document.getElementById('edit-inv-current').value || 0);
      const goalAmount = Number(document.getElementById('edit-inv-goal').value || 0);

      closeModal('modal-edit-invest');
      try {
        await FirebaseService.updateInvestment(State.user.uid, invId, {
          currentValue,
          goalAmount
        });
        showToast('Valor do ativo atualizado!', 'success');
      } catch (err) {
        showToast(`Erro ao atualizar ativo: ${err.message}`, 'error');
      }
    });
  }
};

document.addEventListener('DOMContentLoaded', () => {
  SoleilApp.init();
});
