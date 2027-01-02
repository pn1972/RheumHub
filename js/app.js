import { getAllCriteria, getCriteriaById, loadRepoCustomCriteria } from './data/criteriaStore.js';
import { CALCULATOR_LIST } from './data/calculators.js';
import { store, esc, copyText, toast, formatDate, openModal, closeModal, ICONS } from './utils.js';
import { renderCriteriaList, renderCriteriaDetail } from './views/criteriaView.js';
import { renderCriteriaBuilder } from './views/criteriaBuilderView.js';
import { renderCalculatorList, renderCalculatorDetail } from './views/calculatorView.js';
import { renderUpdatesView, getAllUpdatesMerged, renderUpdateCard, bindUpdateCardActions, fetchLiveUpdates, loadStaticDailyFeed, isMorningSyncDue } from './views/updatesView.js';

let currentView = 'dashboard';
let currentParam = null;

function updateBadges() {
  document.getElementById('badge-criteria-count').textContent = getAllCriteria().length;
  document.getElementById('badge-calc-count').textContent = CALCULATOR_LIST.length;
  const savedTotal = store.getBookmarks().length + store.getHistory().length;
  document.getElementById('badge-saved-count').textContent = savedTotal;
}

function setActiveNav(view) {
  document.querySelectorAll('.nav-item, .bottom-nav-item').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.view === view);
  });
}

function navigate(view, param = null, pushHash = true) {
  currentView = view;
  currentParam = param;
  setActiveNav(view);

  if (pushHash) {
    const hash = param ? `#/${view}/${param}` : `#/${view}`;
    if (location.hash !== hash) history.pushState(null, '', hash);
  }

  const main = document.getElementById('main-content');
  if (view === 'dashboard') renderDashboard(main);
  else if (view === 'criteria') {
    if (!param) renderCriteriaList(main, navigate);
    else if (param === 'new' || param.startsWith('edit:') || param.startsWith('clone:')) renderCriteriaBuilder(main, param, navigate);
    else renderCriteriaDetail(main, param, navigate);
  }
  else if (view === 'calculators') param ? renderCalculatorDetail(main, param, navigate) : renderCalculatorList(main, navigate);
  else if (view === 'updates') renderUpdatesView(main);
  else if (view === 'saved') renderSavedView(main);

  updateBadges();
  window.scrollTo({ top: 0, behavior: 'instant' });
}

function parseHash() {
  const h = location.hash.replace(/^#\/?/, '');
  if (!h) return ['dashboard', null];
  const [view, param] = h.split('/');
  if (['dashboard', 'criteria', 'calculators', 'updates', 'saved'].includes(view)) {
    return [view, param || null];
  }
  return ['dashboard', null];
}

function renderDashboard(container) {
  const pins = store.getPins();
  const allCriteria = getAllCriteria();
  const pinnedItems = pins.map(p => {
    if (p.startsWith('crit:')) {
      const c = getCriteriaById(p.slice(5));
      return c ? { type: 'criteria', id: c.id, title: c.shortTitle, sub: c.disease, badge: `${c.year}` } : null;
    }
    if (p.startsWith('calc:')) {
      const c = CALCULATOR_LIST.find(x => x.id === p.slice(5));
      return c ? { type: 'calculators', id: c.id, title: c.title, sub: c.disease, badge: c.category } : null;
    }
    return null;
  }).filter(Boolean);

  const updates = getAllUpdatesMerged().slice(0, 3);
  const history = store.getHistory().slice(0, 4);
  const todayStr = new Date().toLocaleDateString('th-TH', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

  container.innerHTML = `
    <section class="hero-card">
      <div>
        <div class="hero-eyebrow">${esc(todayStr)}</div>
        <h1 class="hero-title">RheumHub · Clinical Workstation</h1>
        <p class="hero-sub">รวมเกณฑ์การวินิจฉัยและจำแนกโรค, เครื่องคำนวณ Disease Activity / Severity / Damage และสรุปอัปเดตงานวิจัยรายวันพร้อมลิงก์ต้นทางสำหรับแพทย์รูมาโตโลยี</p>
      </div>
      <div class="hero-actions">
        <button class="hero-btn hero-btn-solid" data-go="calculators/das28">เปิด DAS28</button>
        <button class="hero-btn hero-btn-outline" data-go="criteria/sle-2019">SLE 2019</button>
        <button class="hero-btn hero-btn-outline" data-go="updates">อ่านอัปเดตวันนี้ →</button>
      </div>
    </section>

    <div class="grid-4" style="margin-bottom:8px;">
      <div class="card card-interactive stat-card" data-go="criteria">
        <div class="stat-icon" style="background:var(--primary-soft);color:var(--primary-text);">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>
        </div>
        <div>
          <div class="stat-value">${allCriteria.length}</div>
          <div class="stat-label">Diagnostic &amp; Classification Criteria</div>
        </div>
      </div>
      <div class="card card-interactive stat-card" data-go="calculators">
        <div class="stat-icon" style="background:var(--teal-soft);color:var(--teal);">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="4" y="2" width="16" height="20" rx="2"/><line x1="8" y1="6" x2="16" y2="6"/><path d="M8 10h.01M12 10h.01M16 10h.01M8 14h.01M12 14h.01M16 14h.01"/></svg>
        </div>
        <div>
          <div class="stat-value">${CALCULATOR_LIST.length}</div>
          <div class="stat-label">Activity, Severity &amp; Damage Calculators</div>
        </div>
      </div>
      <div class="card card-interactive stat-card" data-go="updates">
        <div class="stat-icon" style="background:var(--green-soft);color:var(--green);">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 22h16a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v16a2 2 0 0 1-2 2Z"/><path d="M10 6h8v4h-8z"/><path d="M18 14h-8M15 18h-5"/></svg>
        </div>
        <div>
          <div class="stat-value">${getAllUpdatesMerged().length}</div>
          <div class="stat-label">Daily Literature &amp; Guidelines</div>
        </div>
      </div>
      <div class="card card-interactive stat-card" data-go="saved">
        <div class="stat-icon" style="background:var(--amber-soft);color:var(--amber);">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z"/></svg>
        </div>
        <div>
          <div class="stat-value">${store.getBookmarks().length + store.getHistory().length}</div>
          <div class="stat-label">Saved Articles &amp; Calc History</div>
        </div>
      </div>
    </div>

    ${pinnedItems.length > 0 ? `
      <div class="section-header">
        <h2 class="section-title">⭐ ที่ปักหมุดไว้ (Quick Access)</h2>
      </div>
      <div class="grid-4">
        ${pinnedItems.map(p => `
          <div class="card card-interactive tool-card" style="padding:14px 16px;" data-go="${p.type}/${p.id}">
            <div style="font-weight:650;font-size:14px;">${esc(p.title)}</div>
            <div class="tool-card-meta">
              <span class="badge badge-neutral">${esc(p.sub)}</span>
              <span class="badge ${p.type === 'criteria' ? 'badge-primary' : 'badge-teal'}">${p.type === 'criteria' ? 'Criteria' : 'Calc'}</span>
            </div>
          </div>
        `).join('')}
      </div>
    ` : ''}

    <div class="section-header">
      <h2 class="section-title">เข้าถึงด่วนตามกลุ่มโรค</h2>
    </div>
    <div class="disease-pill-grid">
      <button class="disease-pill" data-go="criteria/ra-2010">RA · 2010 Criteria</button>
      <button class="disease-pill" data-go="calculators/das28">RA · DAS28</button>
      <button class="disease-pill" data-go="criteria/sle-2019">SLE · 2019 Criteria</button>
      <button class="disease-pill" data-go="calculators/sledai-2k">SLE · SLEDAI-2K</button>
      <button class="disease-pill" data-go="calculators/sle-sfi">SLE · Flare Index (SFI)</button>
      <button class="disease-pill" data-go="calculators/bilag-2004">SLE · BILAG-2004</button>
      <button class="disease-pill" data-go="calculators/sdi">SLE · SLICC Damage</button>
      <button class="disease-pill" data-go="criteria/axspa-2009">axSpA · ASAS</button>
      <button class="disease-pill" data-go="criteria/mny-1984">AS · mNY 1984</button>
      <button class="disease-pill" data-go="calculators/asdas">axSpA · ASDAS</button>
      <button class="disease-pill" data-go="criteria/psa-caspar">PsA · CASPAR</button>
      <button class="disease-pill" data-go="calculators/pasdas">PsA · PASDAS (GRACE)</button>
      <button class="disease-pill" data-go="calculators/psa-mda">PsA · MDA / VLDA</button>
      <button class="disease-pill" data-go="criteria/gout-2015">Gout · 2015 ACR/EULAR</button>
      <button class="disease-pill" data-go="criteria/ssc-2013">SSc · 2013 Criteria</button>
      <button class="disease-pill" data-go="calculators/mrss">SSc · mRSS</button>
      <button class="disease-pill" data-go="criteria/iim-2017">Myositis · 2017 IIM</button>
      <button class="disease-pill" data-go="criteria/gpa-2022">GPA · 2022</button>
      <button class="disease-pill" data-go="criteria/icbd-2014">Behçet's · ICBD</button>
      <button class="disease-pill" data-go="calculators/ffs-2009">Vasculitis · FFS 2009</button>
      <button class="disease-pill" data-go="calculators/hscore">MAS / HLH · HScore</button>
      <button class="disease-pill" data-go="criteria/aps-2023">APS · 2023</button>
      <button class="disease-pill" data-go="calculators/steroid-conv">Steroid Converter</button>
    </div>

    <div class="section-header">
      <h2 class="section-title">อัปเดตสำคัญล่าสุด (Guidelines &amp; Landmarks)</h2>
      <button class="section-link" data-go="updates">ดูทั้งหมด →</button>
    </div>
    <div class="update-list">
      ${updates.map(a => renderUpdateCard(a, true)).join('')}
    </div>

    ${history.length > 0 ? `
      <div class="section-header">
        <h2 class="section-title">ประวัติการคำนวณล่าสุด</h2>
        <button class="section-link" data-go="saved">จัดการประวัติ →</button>
      </div>
      <div class="card" style="padding:0;overflow:hidden;">
        ${history.map(h => `
          <div class="history-row">
            <div class="history-main">
              <div class="history-title">${esc(h.title)}</div>
              <div class="history-meta">${esc(h.verdict)} · ${esc(formatDate(h.timestamp))}</div>
            </div>
            <div class="history-score" style="color:var(--${h.status === 'neutral' ? 'text' : h.status});">${esc(h.score)}</div>
          </div>
        `).join('')}
      </div>
    ` : ''}
  `;

  container.querySelectorAll('[data-go]').forEach(el => {
    el.addEventListener('click', () => {
      const [v, p] = el.dataset.go.split('/');
      navigate(v, p || null);
    });
  });

  bindUpdateCardActions(container);
}

function renderSavedView(container) {
  const bookmarks = store.getBookmarks();
  const history = store.getHistory();

  container.innerHTML = `
    <div class="page-header">
      <div>
        <h1 class="page-title">ที่บันทึกไว้ &amp; ประวัติการคำนวณ</h1>
        <p class="page-subtitle">เก็บไว้ในเบราว์เซอร์เครื่องนี้ (localStorage) — แนะนำไม่ใส่ชื่อ-นามสกุลจริงหรือ HN ของผู้ป่วย</p>
      </div>
    </div>

    <div class="section-header" style="margin-top:8px;">
      <h2 class="section-title">บทความและ Guideline ที่บันทึกไว้ (${bookmarks.length})</h2>
    </div>
    ${bookmarks.length === 0 ? `
      <div class="empty-state">
        <h4>ยังไม่มีบทความที่บันทึกไว้</h4>
        <p>กดปุ่ม "บันทึก" บนบทความในหน้าอัปเดตความรู้ใหม่เพื่อเก็บไว้อ่านภายหลัง</p>
      </div>
    ` : `
      <div class="update-list">
        ${bookmarks.map(a => renderUpdateCard(a)).join('')}
      </div>
    `}

    <div class="section-header">
      <h2 class="section-title">ประวัติการคำนวณ &amp; เกณฑ์ (${history.length})</h2>
      ${history.length > 0 ? `<button class="btn btn-danger-ghost btn-sm" id="btn-clear-history">ล้างประวัติทั้งหมด</button>` : ''}
    </div>
    ${history.length === 0 ? `
      <div class="empty-state">
        <h4>ยังไม่มีประวัติการคำนวณ</h4>
        <p>กด "บันทึก" ในหน้าเครื่องคำนวณหรือเกณฑ์การวินิจฉัยเพื่อเก็บผลสำหรับเปรียบเทียบในครั้งถัดไป</p>
      </div>
    ` : `
      <div class="card" style="padding:0;overflow:hidden;">
        ${history.map(h => `
          <div class="history-row">
            <div class="history-main">
              <div class="history-title">${esc(h.title)}</div>
              <div class="history-meta">${esc(h.verdict)} · ${esc(new Date(h.timestamp).toLocaleString('th-TH', { dateStyle: 'medium', timeStyle: 'short' }))}</div>
            </div>
            <div class="history-score" style="color:var(--${h.status === 'neutral' ? 'text' : h.status});">${esc(h.score)}</div>
            <div style="display:flex;gap:6px;">
              <button class="btn btn-secondary btn-sm" data-hcopy="${h.id}">${ICONS.copy}</button>
              <button class="btn btn-ghost btn-sm" data-hopen="${h.kind}:${h.itemId}">เปิด</button>
              <button class="btn btn-danger-ghost btn-sm" data-hdel="${h.id}">ลบ</button>
            </div>
          </div>
        `).join('')}
      </div>
    `}
  `;

  bindUpdateCardActions(container);

  container.querySelector('#btn-clear-history')?.addEventListener('click', () => {
    store.clearHistory();
    toast('ล้างประวัติแล้ว');
    updateBadges();
    renderSavedView(container);
  });

  container.querySelectorAll('[data-hcopy]').forEach(btn => btn.addEventListener('click', () => {
    const h = store.getHistory().find(x => x.id === btn.dataset.hcopy);
    if (h) copyText(h.note || `${h.title}: ${h.score} (${h.verdict})`, 'คัดลอกผลแล้ว');
  }));

  container.querySelectorAll('[data-hopen]').forEach(btn => btn.addEventListener('click', () => {
    const [kind, itemId] = btn.dataset.hopen.split(':');
    navigate(kind === 'criteria' ? 'criteria' : 'calculators', itemId);
  }));

  container.querySelectorAll('[data-hdel]').forEach(btn => btn.addEventListener('click', () => {
    store.removeHistory(btn.dataset.hdel);
    updateBadges();
    renderSavedView(container);
  }));
}

// Global Search Modal (Ctrl+K)
function openSearchModal() {
  const modal = document.getElementById('search-modal');
  const inp = document.getElementById('global-search-input');
  modal.classList.remove('hidden');
  inp.value = '';
  renderSearchResults('');
  setTimeout(() => inp.focus(), 20);
}

function closeSearchModal() {
  document.getElementById('search-modal').classList.add('hidden');
}

function renderSearchResults(q) {
  const term = q.trim().toLowerCase();
  const resEl = document.getElementById('global-search-results');

  const crits = getAllCriteria().filter(c => !term || (c.title + ' ' + c.disease + ' ' + c.summary).toLowerCase().includes(term)).slice(0, 5);
  const calcs = CALCULATOR_LIST.filter(c => !term || (c.title + ' ' + c.disease + ' ' + c.summary).toLowerCase().includes(term)).slice(0, 5);
  const upds = getAllUpdatesMerged().filter(a => !term || (a.title + ' ' + a.summary + ' ' + a.topic + ' ' + a.journal).toLowerCase().includes(term)).slice(0, 4);

  if (!crits.length && !calcs.length && !upds.length) {
    resEl.innerHTML = `<div style="padding:28px;text-align:center;color:var(--text-muted);">ไม่พบผลลัพธ์สำหรับ "${esc(q)}"</div>`;
    return;
  }

  let html = '';
  if (crits.length) {
    html += `<div class="search-group-label">เกณฑ์การวินิจฉัย &amp; จำแนกโรค</div>`;
    html += crits.map(c => `
      <button class="search-hit" data-hit="criteria/${c.id}">
        <div>
          <div class="search-hit-title">${esc(c.shortTitle)}</div>
          <div class="search-hit-sub">${esc(c.disease)}</div>
        </div>
        <span class="badge badge-primary">Criteria</span>
      </button>
    `).join('');
  }
  if (calcs.length) {
    html += `<div class="search-group-label">เครื่องคำนวณ</div>`;
    html += calcs.map(c => `
      <button class="search-hit" data-hit="calculators/${c.id}">
        <div>
          <div class="search-hit-title">${esc(c.title)}</div>
          <div class="search-hit-sub">${esc(c.disease)} · ${esc(c.category)}</div>
        </div>
        <span class="badge badge-teal">Calc</span>
      </button>
    `).join('');
  }
  if (upds.length) {
    html += `<div class="search-group-label">อัปเดตความรู้ใหม่</div>`;
    html += upds.map(a => `
      <button class="search-hit" data-hit-url="${esc(a.url)}">
        <div style="min-width:0;">
          <div class="search-hit-title" style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:460px;">${esc(a.title)}</div>
          <div class="search-hit-sub">${esc(a.journal)} · ${esc(formatDate(a.date))}</div>
        </div>
        <span class="badge badge-green">Article ↗</span>
      </button>
    `).join('');
  }
  resEl.innerHTML = html;

  resEl.querySelectorAll('[data-hit]').forEach(btn => btn.addEventListener('click', () => {
    const [v, p] = btn.dataset.hit.split('/');
    closeSearchModal();
    navigate(v, p);
  }));
  resEl.querySelectorAll('[data-hit-url]').forEach(btn => btn.addEventListener('click', () => {
    window.open(btn.dataset.hitUrl, '_blank', 'noopener,noreferrer');
    closeSearchModal();
  }));
}

// Theme & Init
function applyTheme(t) {
  document.documentElement.setAttribute('data-theme', t);
  store.setTheme(t);
  const metaTheme = document.querySelector('meta[name="theme-color"]');
  if (metaTheme) metaTheme.setAttribute('content', t === 'dark' ? '#0e1626' : '#0f766e');
}

function init() {
  applyTheme(store.getTheme());

  document.getElementById('theme-toggle').addEventListener('click', () => {
    const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    applyTheme(next);
  });

  const I18N_NAV = {
    th: { nav_dashboard: 'หน้าแรก', nav_criteria: 'เกณฑ์การวินิจฉัย', nav_calculators: 'เครื่องคำนวณ', nav_updates: 'อัปเดตความรู้ใหม่', nav_saved: 'ที่บันทึกไว้ & ประวัติ', search_placeholder: 'ค้นหาโรค, เกณฑ์, เครื่องคำนวณ, หรือบทความ...' },
    en: { nav_dashboard: 'Dashboard', nav_criteria: 'Criteria', nav_calculators: 'Calculators', nav_updates: 'Daily Updates', nav_saved: 'Saved & History', search_placeholder: 'Search disease, criteria, calculator, or article...' },
  };
  const applyLang = (lang) => {
    const dict = I18N_NAV[lang] || I18N_NAV.th;
    document.querySelectorAll('[data-i18n]').forEach(el => {
      const k = el.getAttribute('data-i18n');
      if (dict[k]) el.textContent = dict[k];
    });
    langLabel.textContent = lang === 'th' ? 'TH/EN' : 'EN';
  };

  const langBtn = document.getElementById('lang-toggle');
  const langLabel = document.getElementById('lang-label');
  applyLang(store.getLang());
  langBtn.addEventListener('click', () => {
    const cur = store.getLang();
    const next = cur === 'th' ? 'en' : 'th';
    store.setLang(next);
    applyLang(next);
    toast(next === 'th' ? 'สลับเป็นภาษาไทย + ศัพท์แพทย์อังกฤษ' : 'Switched navigation to English');
  });

  // Nav buttons
  document.querySelectorAll('.nav-item, .bottom-nav-item').forEach(btn => {
    btn.addEventListener('click', () => navigate(btn.dataset.view));
  });

  // Search modal
  document.getElementById('search-trigger').addEventListener('click', openSearchModal);
  document.getElementById('search-modal-close').addEventListener('click', closeSearchModal);
  document.getElementById('search-modal').addEventListener('click', e => {
    if (e.target.id === 'search-modal') closeSearchModal();
  });
  document.getElementById('global-search-input').addEventListener('input', e => renderSearchResults(e.target.value));

  // Detail modal
  document.getElementById('detail-modal-close').addEventListener('click', closeModal);
  document.getElementById('detail-modal').addEventListener('click', e => {
    if (e.target.id === 'detail-modal') closeModal();
  });

  // Keyboard shortcuts
  window.addEventListener('keydown', e => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      openSearchModal();
    } else if (e.key === 'Escape') {
      closeSearchModal();
      closeModal();
    }
  });

  window.addEventListener('popstate', () => {
    const [v, p] = parseHash();
    navigate(v, p, false);
  });

  window.addEventListener('rheumhub:history-updated', updateBadges);
  window.addEventListener('rheumhub:criteria-updated', updateBadges);
  window.addEventListener('rheumhub:saved-updated', () => {
    updateBadges();
    if (currentView === 'saved') renderSavedView(document.getElementById('main-content'));
  });

  // PWA Service Worker & Install Prompt
  setupPWA();

  // Initial route
  const [v, p] = parseHash();
  navigate(v, p, false);

  // Load optional repo-published custom criteria (data/custom_criteria.json)
  if (location.protocol.startsWith('http')) {
    loadRepoCustomCriteria().then(loaded => {
      if (loaded) {
        updateBadges();
        const main = document.getElementById('main-content');
        if (currentView === 'dashboard') renderDashboard(main);
        else if (currentView === 'criteria' && !currentParam) renderCriteriaList(main, navigate);
      }
    });
  }

  // Load static daily feed first (generated by GitHub Actions at 07:00), then auto-sync if morning run is due or cache is stale
  if (location.protocol.startsWith('http')) {
    loadStaticDailyFeed().then(loadedFeed => {
      const rerender = () => {
        if (currentView === 'updates' || currentView === 'dashboard') {
          const main = document.getElementById('main-content');
          if (currentView === 'updates') renderUpdatesView(main);
          else renderDashboard(main);
        }
      };
      if (loadedFeed) rerender();
      const cached = store.getCachedUpdates();
      const stale = !cached || !cached.fetchedAt || (Date.now() - new Date(cached.fetchedAt).getTime() > 6 * 3600 * 1000);
      if (isMorningSyncDue() || (!loadedFeed && stale)) {
        fetchLiveUpdates().then(rerender);
      }
    });
  }
}

init();

function setupPWA() {
  const installBtn = document.getElementById('btn-install-app');
  let deferredPrompt = null;

  const isStandalone = () =>
    window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
  const isIosSafari = () => {
    const ua = navigator.userAgent || '';
    return /iphone|ipad|ipod/i.test(ua) && /safari/i.test(ua) && !/crios|fxios|edgios/i.test(ua);
  };

  if (installBtn && !isStandalone() && isIosSafari()) {
    installBtn.classList.remove('hidden');
  }

  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e;
    if (installBtn && !isStandalone()) {
      installBtn.classList.remove('hidden');
    }
  });

  window.addEventListener('appinstalled', () => {
    deferredPrompt = null;
    installBtn?.classList.add('hidden');
    toast('ติดตั้ง RheumHub ลงเครื่องเรียบร้อยแล้ว');
  });

  installBtn?.addEventListener('click', async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const choice = await deferredPrompt.userChoice;
      if (choice.outcome === 'accepted') {
        installBtn.classList.add('hidden');
      }
      deferredPrompt = null;
      return;
    }
    if (isIosSafari()) {
      openModal(
        'ติดตั้ง RheumHub บน iPhone / iPad',
        `
          <p style="margin-top:0;">ทำตาม 3 ขั้นตอนสั้นๆ เพื่อเพิ่ม RheumHub ลงหน้าจอโฮม (ใช้งานแบบเต็มหน้าจอและออฟไลน์ได้):</p>
          <ol style="padding-left:20px;line-height:1.9;margin:0;">
            <li>กดปุ่ม <strong>Share</strong> (ไอคอนสี่เหลี่ยมมีลูกศรชี้ขึ้น) ด้านล่างของ Safari</li>
            <li>เลื่อนลงแล้วเลือก <strong>Add to Home Screen</strong> (เพิ่มไปยังหน้าจอโฮม)</li>
            <li>กด <strong>Add</strong> ที่มุมขวาบน</li>
          </ol>
        `,
        `<button class="btn btn-primary btn-sm" id="ios-install-ok">เข้าใจแล้ว</button>`
      );
      document.getElementById('ios-install-ok')?.addEventListener('click', closeModal);
    }
  });

  // Update sync indicator on offline/online transitions
  const updateOnline = () => {
    const dot = document.querySelector('#sync-status .status-dot');
    const lbl = document.getElementById('sync-status-text');
    if (!dot || !lbl) return;
    if (!navigator.onLine) {
      dot.className = 'status-dot offline';
      lbl.textContent = 'Offline mode (cached)';
    }
  };
  window.addEventListener('offline', updateOnline);
  window.addEventListener('online', () => {
    const dot = document.querySelector('#sync-status .status-dot');
    const lbl = document.getElementById('sync-status-text');
    if (dot && lbl && lbl.textContent.includes('Offline')) {
      dot.className = 'status-dot';
      lbl.textContent = 'Online';
    }
  });

  // Register Service Worker over HTTP/HTTPS (relative path works on GitHub Pages subpath!)
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    window.addEventListener('load', () => {
      navigator.serviceWorker
        .register('./sw.js', { scope: './' })
        .then((reg) => {
          reg.addEventListener('updatefound', () => {
            const newWorker = reg.installing;
            if (!newWorker) return;
            newWorker.addEventListener('statechange', () => {
              if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
                toast('มีเวอร์ชันใหม่ของ RheumHub พร้อมใช้งาน (รีเฟรชเพื่ออัปเดต)');
              }
            });
          });
        })
        .catch(() => {
          // ignore SW registration failure in restricted environments
        });
    });
  }
}
