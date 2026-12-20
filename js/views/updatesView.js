import { CURATED_UPDATES, UPDATE_TOPICS, UPDATE_TYPES } from '../data/updates.js';
import { esc, store, copyText, toast, formatDate, openModal, ICONS } from '../utils.js';

let activeTopic = 'all';
let activeType = 'all';
let searchQuery = '';
let daysWindow = 30;
let liveArticles = [];
let lastFetchedAt = null;
let lastSourceLabel = 'Curated Verified Guidelines & Landmarks';
let isLoading = false;
let hasBackendApi = null; // null = unknown, true = local/backend server.py, false = static hosting
let scheduleCfg = {
  ...store.getSchedule(),
  next_auto_sync: null,
};
let scheduleLoaded = false;

function isKnownStaticHost() {
  const h = (location.hostname || '').toLowerCase();
  return !location.protocol.startsWith('http')
    || h.endsWith('.github.io')
    || h.endsWith('.netlify.app')
    || h.endsWith('.pages.dev')
    || h.endsWith('.web.app')
    || h.endsWith('.firebaseapp.com')
    || h.endsWith('.vercel.app');
}

function computeNextLocalRunIso(timeHHMM) {
  const [hh, mm] = String(timeHHMM || '07:00').split(':').map(Number);
  const now = new Date();
  const next = new Date(now);
  next.setHours(isNaN(hh) ? 7 : hh, isNaN(mm) ? 0 : mm, 0, 0);
  if (next <= now) next.setDate(next.getDate() + 1);
  return next.toISOString();
}

async function detectBackend() {
  if (hasBackendApi !== null) return hasBackendApi;
  if (isKnownStaticHost()) {
    hasBackendApi = false;
    return false;
  }
  try {
    const res = await fetch('/api/health', { cache: 'no-store' });
    hasBackendApi = res.ok;
  } catch {
    hasBackendApi = false;
  }
  return hasBackendApi;
}

export async function loadStaticDailyFeed() {
  if (!location.protocol.startsWith('http')) return false;
  try {
    const res = await fetch('./data/daily_feed.json', { cache: 'no-store' });
    if (!res.ok) return false;
    const data = await res.json();
    if (data && Array.isArray(data.items) && data.items.length > 0) {
      const cached = store.getCachedUpdates();
      const feedTime = data.fetchedAt ? new Date(data.fetchedAt).getTime() : 0;
      const cacheTime = cached?.fetchedAt ? new Date(cached.fetchedAt).getTime() : 0;
      if (feedTime >= cacheTime || !cached?.items?.length) {
        liveArticles = data.items;
        lastFetchedAt = data.fetchedAt || null;
        lastSourceLabel = data.source || 'Daily Static Feed (PubMed / Europe PMC)';
        store.setCachedUpdates({ items: data.items, fetchedAt: lastFetchedAt, source: lastSourceLabel });
        setSyncIndicator('ok', `Daily feed · ${data.items.length} items`);
        return true;
      }
    }
  } catch {
    // no daily_feed.json yet — fine
  }
  return false;
}

export function isMorningSyncDue() {
  const cfg = store.getSchedule();
  if (!cfg.auto_sync_enabled) return false;
  const [hh, mm] = String(cfg.auto_sync_time || '07:00').split(':').map(Number);
  const now = new Date();
  const targetToday = new Date(now);
  targetToday.setHours(isNaN(hh) ? 7 : hh, isNaN(mm) ? 0 : mm, 0, 0);
  if (now < targetToday) return false;
  const last = cfg.last_auto_sync ? new Date(cfg.last_auto_sync).getTime() : 0;
  return last < targetToday.getTime();
}

async function loadSchedule() {
  const backend = await detectBackend();
  if (backend) {
    try {
      const res = await fetch('/api/schedule', { cache: 'no-store' });
      if (res.ok) {
        scheduleCfg = { ...scheduleCfg, ...(await res.json()) };
        store.setSchedule(scheduleCfg);
        scheduleLoaded = true;
        return;
      }
    } catch {
      // fall through to static mode
    }
  }
  const local = store.getSchedule();
  scheduleCfg = {
    ...local,
    next_auto_sync: local.auto_sync_enabled ? computeNextLocalRunIso(local.auto_sync_time) : null,
  };
  scheduleLoaded = true;
}

async function saveSchedule(patch) {
  const backend = await detectBackend();
  if (backend) {
    const res = await fetch('/api/schedule', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(patch),
    });
    if (res.ok) {
      scheduleCfg = { ...scheduleCfg, ...(await res.json()) };
      store.setSchedule(scheduleCfg);
      return scheduleCfg;
    }
  }
  const merged = {
    ...store.getSchedule(),
    ...patch,
  };
  merged.next_auto_sync = merged.auto_sync_enabled ? computeNextLocalRunIso(merged.auto_sync_time) : null;
  store.setSchedule(merged);
  scheduleCfg = merged;
  return scheduleCfg;
}

function initCache() {
  const cached = store.getCachedUpdates();
  if (cached && Array.isArray(cached.items)) {
    liveArticles = cached.items;
    lastFetchedAt = cached.fetchedAt || null;
    if (cached.source) lastSourceLabel = cached.source;
  }
}
initCache();

export function getAllUpdatesMerged() {
  const seen = new Set();
  const out = [];
  for (const item of [...liveArticles, ...CURATED_UPDATES]) {
    const key = (item.doi || item.pmid || item.title || '').toLowerCase().trim();
    if (!key || seen.has(key)) continue;
    seen.add(key);
    out.push(item);
  }
  return out.sort((a, b) => (b.date || '').localeCompare(a.date || ''));
}

function classifyTopicClient(text) {
  const t = text.toLowerCase();
  if (/car[\s-]?t|cellular therapy|bispecific/.test(t)) return 'CAR-T';
  if (/lupus|sle\b|nephritis/.test(t)) return 'SLE';
  if (/rheumatoid arthritis|\bra\b/.test(t)) return 'RA';
  if (/spondyloarthritis|psoriatic|axspa|\bpsa\b|ankylosing/.test(t)) return 'SpA';
  if (/vasculitis|arteritis|polymyalgia|pmr\b|anca|gpa\b|mpa\b|egpa/.test(t)) return 'Vasculitis';
  if (/systemic sclerosis|scleroderma|ild\b|interstitial lung|myositis|sjogren/.test(t)) return 'SSc/ILD';
  return 'Other';
}

function classifyTypeClient(title, pubType) {
  const s = (title + ' ' + (pubType || '')).toLowerCase();
  if (/guideline|recommendation|consensus|points to consider/.test(s)) return 'guideline';
  if (/randomized|randomised|phase 3|phase 2|trial|placebo-controlled|double-blind/.test(s)) return 'trial';
  if (/systematic review|meta-analysis|review/.test(s)) return 'review';
  return 'article';
}

function summarizeAbstract(absText) {
  if (!absText) return { summary: 'คลิก "เปิดอ่านต้นทาง" เพื่อดูบทคัดย่อและรายละเอียดฉบับเต็มจากวารสาร', implication: '' };
  const clean = absText.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  const sentences = clean.split(/(?<=[.!?])\s+/);
  const conclusionIdx = sentences.findIndex(s => /^(conclusions?|interpretation|findings|in conclusion|summary)\b/i.test(s));
  const resultIdx = sentences.findIndex(s => /^(results?|findings)\b/i.test(s));
  const pick = [];
  if (resultIdx >= 0) pick.push(sentences[resultIdx]);
  else if (sentences[0]) pick.push(sentences[0]);
  const summary = pick.join(' ').slice(0, 320) + (pick.join(' ').length > 320 ? '…' : '');
  const implication = conclusionIdx >= 0 && conclusionIdx !== resultIdx
    ? sentences[conclusionIdx].replace(/^(conclusions?|interpretation)[:\s-]*/i, '').slice(0, 220)
    : (sentences.length > 2 ? sentences[sentences.length - 1].slice(0, 220) : '');
  return { summary, implication };
}

function setSyncIndicator(state, text) {
  const dot = document.querySelector('#sync-status .status-dot');
  const label = document.getElementById('sync-status-text');
  if (!dot || !label) return;
  dot.className = 'status-dot' + (state === 'loading' ? ' loading' : state === 'offline' ? ' offline' : '');
  label.textContent = text;
}

export async function fetchLiveUpdates({ force = false } = {}) {
  if (isLoading) return;
  isLoading = true;
  setSyncIndicator('loading', 'Syncing PubMed / Europe PMC…');

  try {
    // 1. Try local Python backend proxy only if detected (avoids 404 on static hosts)
    let items = null;
    let sourceName = '';
    const backend = await detectBackend();
    if (backend) {
      try {
        const res = await fetch(`/api/updates?days=${daysWindow}${force ? '&refresh=1' : ''}`, { cache: 'no-store' });
        if (res.ok) {
          const data = await res.json();
          if (data && Array.isArray(data.items) && data.items.length > 0) {
            items = data.items;
            sourceName = data.source || 'PubMed + Europe PMC (Live)';
          }
        }
      } catch {
        // fall through to direct Europe PMC call
      }
    }

    // 2. Fallback: Direct browser fetch to Europe PMC REST API (supports CORS)
    if (!items) {
      const since = new Date(Date.now() - daysWindow * 86400000).toISOString().slice(0, 10);
      const q = encodeURIComponent(
        `((JOURNAL:"Annals of the rheumatic diseases" OR JOURNAL:"Arthritis & rheumatology" OR JOURNAL:"The Lancet. Rheumatology" OR JOURNAL:"Rheumatology (Oxford, England)" OR JOURNAL:"RMD open" OR TITLE:(ACR EULAR guideline)) AND FIRST_PDATE:[${since} TO 2099-12-31])`
      );
      const url = `https://www.ebi.ac.uk/europepmc/webservices/rest/search?query=${q}&format=json&pageSize=20&resultType=core&sort=FIRST_PDATE_D%20desc`;
      const res = await fetch(url);
      if (res.ok) {
        const json = await res.json();
        const rows = json?.resultList?.result || [];
        items = rows.map(r => {
          const { summary, implication } = summarizeAbstract(r.abstractText || '');
          const doi = r.doi || null;
          const pmid = r.pmid || null;
          const link = pmid
            ? `https://pubmed.ncbi.nlm.nih.gov/${pmid}/`
            : doi ? `https://doi.org/${doi}` : `https://europepmc.org/article/${r.source}/${r.id}`;
          return {
            id: 'epmc_' + (pmid || doi || r.id),
            type: classifyTypeClient(r.title || '', r.pubType || ''),
            topic: classifyTopicClient((r.title || '') + ' ' + (r.abstractText || '')),
            title: (r.title || 'Untitled').replace(/\.$/, ''),
            authors: r.authorString || '',
            journal: r.journalTitle || r.journalInfo?.journal?.title || 'Journal',
            date: r.firstPublicationDate || r.pubYear || '',
            doi,
            pmid,
            url: link,
            summary,
            implication,
            abstract: r.abstractText || '',
            isLive: true,
          };
        });
        sourceName = 'Europe PMC (Live)';
      }
    }

    if (items && items.length > 0) {
      liveArticles = items;
      lastFetchedAt = new Date().toISOString();
      lastSourceLabel = sourceName;
      store.setCachedUpdates({ items, fetchedAt: lastFetchedAt, source: sourceName });
      const prevCfg = store.getSchedule();
      store.setSchedule({
        ...prevCfg,
        last_auto_sync: lastFetchedAt,
        last_auto_sync_count: items.length,
        last_auto_sync_status: 'ok',
      });
      scheduleCfg = {
        ...scheduleCfg,
        last_auto_sync: lastFetchedAt,
        last_auto_sync_count: items.length,
        last_auto_sync_status: 'ok',
      };
      setSyncIndicator('ok', `Synced · ${items.length} live`);
      toast(`อัปเดตงานวิจัยใหม่แล้ว ${items.length} รายการ`);
    } else {
      setSyncIndicator('offline', 'Using curated feed');
      toast('ไม่พบรายการใหม่ในช่วงเวลาที่เลือก — แสดงรายการคัดสรร');
    }
  } catch {
    setSyncIndicator('offline', 'Offline · Curated');
    toast('เชื่อมต่อฐานข้อมูลออนไลน์ไม่ได้ — แสดงรายการคัดสรรที่มีอยู่');
  } finally {
    isLoading = false;
  }
}

export function renderUpdateCard(a, compact = false) {
  const bookmarked = store.isBookmarked(a.id);
  const typeMeta = {
    guideline: { label: 'Guideline', cls: 'badge-green' },
    trial: { label: 'Clinical Trial', cls: 'badge-purple' },
    review: { label: 'Review / Meta', cls: 'badge-teal' },
    article: { label: 'Article / Abstract', cls: 'badge-accent' },
  }[a.type] || { label: 'Article', cls: 'badge-neutral' };

  return `
    <article class="update-card" data-art-id="${esc(a.id)}">
      <div class="update-card-head">
        <span class="badge ${typeMeta.cls}">${typeMeta.label}</span>
        ${a.topic && a.topic !== 'Other' ? `<span class="badge badge-neutral">${esc(a.topic)}</span>` : ''}
        ${a.isLive ? `<span class="badge badge-primary">LIVE</span>` : ''}
        ${a.isLandmark ? `<span class="badge badge-amber">Landmark</span>` : ''}
        <span class="update-date">${esc(formatDate(a.date))}</span>
      </div>
      <h3 class="update-title">
        <a href="${esc(a.url)}" target="_blank" rel="noopener noreferrer">${esc(a.title)}</a>
      </h3>
      <div class="update-journal">
        <strong>${esc(a.journal)}</strong>
        ${a.authors ? ` · ${esc(a.authors.length > 90 ? a.authors.slice(0, 90) + '…' : a.authors)}` : ''}
      </div>
      <div class="update-summary">
        <div>${esc(a.summary)}</div>
        ${!compact && a.implication ? `<div class="update-implication"><strong>Key takeaway:</strong> ${esc(a.implication)}</div>` : ''}
      </div>
      <div class="update-actions">
        <a class="source-link-btn" href="${esc(a.url)}" target="_blank" rel="noopener noreferrer">
          เปิดอ่านต้นทาง ${ICONS.ext}
        </a>
        ${a.abstract ? `<button class="btn btn-secondary btn-sm" data-abs="${esc(a.id)}">ดู Abstract</button>` : ''}
        <button class="btn btn-ghost btn-sm" data-bm="${esc(a.id)}">
          ${bookmarked ? ICONS.bookmarkFilled : ICONS.bookmark} ${bookmarked ? 'บันทึกแล้ว' : 'บันทึก'}
        </button>
        <button class="btn btn-ghost btn-sm" data-cite="${esc(a.id)}">
          ${ICONS.copy} คัดลอกอ้างอิง
        </button>
      </div>
    </article>
  `;
}

export function bindUpdateCardActions(container) {
  const all = getAllUpdatesMerged();
  const findById = (id) => all.find(x => x.id === id) || store.getBookmarks().find(x => x.id === id);

  container.querySelectorAll('[data-bm]').forEach(btn => {
    btn.addEventListener('click', () => {
      const art = findById(btn.dataset.bm);
      if (!art) return;
      const saved = store.toggleBookmark(art);
      btn.innerHTML = `${saved ? ICONS.bookmarkFilled : ICONS.bookmark} ${saved ? 'บันทึกแล้ว' : 'บันทึก'}`;
      toast(saved ? 'บันทึกบทความไว้อ่านภายหลังแล้ว' : 'นำออกจากรายการที่บันทึกแล้ว');
      window.dispatchEvent(new CustomEvent('rheumhub:saved-updated'));
    });
  });

  container.querySelectorAll('[data-cite]').forEach(btn => {
    btn.addEventListener('click', () => {
      const art = findById(btn.dataset.cite);
      if (!art) return;
      const cite = `${art.authors ? art.authors + '. ' : ''}${art.title}. ${art.journal}. ${art.date || ''}.${art.doi ? ' doi:' + art.doi : ''}${art.pmid ? ' PMID:' + art.pmid : ''}\n${art.url}`;
      copyText(cite, 'คัดลอก citation พร้อมลิงก์แล้ว');
    });
  });

  container.querySelectorAll('[data-abs]').forEach(btn => {
    btn.addEventListener('click', () => {
      const art = findById(btn.dataset.abs);
      if (!art) return;
      openModal(
        art.title,
        `
          <p style="font-size:12.5px;color:var(--text-muted);margin-top:0;"><strong>${esc(art.journal)}</strong> · ${esc(formatDate(art.date))}${art.pmid ? ` · PMID: ${esc(art.pmid)}` : ''}${art.doi ? ` · DOI: ${esc(art.doi)}` : ''}</p>
          <div class="update-summary" style="margin-bottom:14px;"><strong>สรุปย่อ:</strong> ${esc(art.summary)}</div>
          <h4 style="margin:0 0 8px;font-size:14px;">Abstract / รายละเอียด</h4>
          <p style="margin:0;white-space:pre-line;color:var(--text-secondary);">${esc(art.abstract.replace(/<[^>]+>/g, ''))}</p>
        `,
        `<a class="btn btn-primary btn-sm" href="${esc(art.url)}" target="_blank" rel="noopener noreferrer">เปิดต้นทางเต็ม ${ICONS.ext}</a>`
      );
    });
  });
}

export function renderUpdatesView(container) {
  const all = getAllUpdatesMerged();
  const q = searchQuery.trim().toLowerCase();
  const filtered = all.filter(a => {
    if (activeTopic !== 'all' && a.topic !== activeTopic) return false;
    if (activeType !== 'all' && a.type !== activeType) return false;
    if (q && !(a.title + ' ' + a.summary + ' ' + a.journal + ' ' + (a.authors || '')).toLowerCase().includes(q)) return false;
    return true;
  });

  container.innerHTML = `
    <div class="page-header">
      <div>
        <h1 class="page-title">อัปเดตความรู้ใหม่รายวัน</h1>
        <p class="page-subtitle">สรุปสั้นๆ จาก Guidelines, Clinical Trials, Reviews และ Abstracts พร้อมลิงก์ตรงสู่ต้นทาง (PubMed / DOI)</p>
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
        <select class="inline-select" id="upd-days">
          <option value="7" ${daysWindow === 7 ? 'selected' : ''}>7 วันล่าสุด</option>
          <option value="30" ${daysWindow === 30 ? 'selected' : ''}>30 วันล่าสุด</option>
          <option value="90" ${daysWindow === 90 ? 'selected' : ''}>90 วันล่าสุด</option>
        </select>
        <button class="btn btn-primary" id="btn-refresh-updates" ${isLoading ? 'disabled' : ''}>
          ${ICONS.refresh} ${isLoading ? 'กำลังดึงข้อมูล…' : 'ดึงอัปเดตล่าสุด'}
        </button>
      </div>
    </div>

    <div class="digest-banner">
      <div>
        <div style="font-weight:700;font-size:15px;">Daily Rheumatology Digest · ${esc(new Date().toLocaleDateString('th-TH', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }))}</div>
        <div class="digest-meta">
          <span class="badge badge-primary">${all.length} รายการ</span>
          <span>แหล่งข้อมูล: <strong>${esc(lastSourceLabel)}</strong></span>
          ${lastFetchedAt ? `<span>· ซิงค์ล่าสุด: ${esc(new Date(lastFetchedAt).toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' }))} น.</span>` : ''}
        </div>
      </div>
      <input type="search" class="inline-input" id="upd-search" placeholder="ค้นหาคำสำคัญ เช่น obinutuzumab, JAKi, ILD..." value="${esc(searchQuery)}" style="min-width:240px;" />
    </div>

    <div class="card" style="margin-bottom:16px;padding:15px 18px;">
      <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px;">
        <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
          <span class="badge ${scheduleCfg.auto_sync_enabled ? 'badge-green' : 'badge-neutral'}">
            ${scheduleCfg.auto_sync_enabled ? '⏰ Auto-Sync ON' : '⏸ Auto-Sync OFF'}
          </span>
          <strong style="font-size:13.75px;">ตั้งดึงอัปเดตอัตโนมัติทุกเช้า</strong>
          <span style="font-size:12.5px;color:var(--text-muted);" id="sched-next-text">
            ${scheduleCfg.auto_sync_enabled && scheduleCfg.next_auto_sync
              ? `รอบถัดไป: ${esc(new Date(scheduleCfg.next_auto_sync).toLocaleString('th-TH', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }))} น.`
              : `เวลาเริ่มต้น ${esc(scheduleCfg.auto_sync_time)} น.`}
          </span>
        </div>
        <div style="display:flex;flex-wrap:wrap;align-items:center;gap:8px;">
          <label style="display:inline-flex;align-items:center;gap:6px;font-size:13px;cursor:pointer;">
            <input type="checkbox" id="sched-enabled" ${scheduleCfg.auto_sync_enabled ? 'checked' : ''} style="accent-color:var(--primary);" />
            เปิดใช้งาน
          </label>
          <input type="time" class="inline-input" id="sched-time" value="${esc(scheduleCfg.auto_sync_time || '07:00')}" style="padding:5px 9px;" />
          <button class="btn btn-secondary btn-sm" id="btn-save-sched">บันทึกเวลา</button>
          ${hasBackendApi ? `<button class="btn btn-ghost btn-sm" id="btn-copy-win-task" title="คัดลอกคำสั่งตั้ง Windows Task Scheduler">${ICONS.copy} ตั้งใน Windows</button>` : ''}
        </div>
      </div>
      ${scheduleCfg.last_auto_sync ? `
        <div style="font-size:12px;color:var(--text-muted);margin-top:8px;">
          Auto-sync ล่าสุด: ${esc(new Date(scheduleCfg.last_auto_sync).toLocaleString('th-TH', { dateStyle: 'medium', timeStyle: 'short' }))} น.
          (${scheduleCfg.last_auto_sync_count || 0} รายการ · ${esc(scheduleCfg.last_auto_sync_status || '')})
        </div>
      ` : `
        <div style="font-size:12px;color:var(--text-muted);margin-top:8px;">
          ${hasBackendApi
            ? 'ขณะเปิด <code>python server.py</code> ระบบจะซิงค์อัตโนมัติตามเวลาที่ตั้ง หรือกด "ตั้งใน Windows" เพื่อคัดลอกคำสั่ง Task Scheduler'
            : 'โหมด Static Hosting: เมื่อเปิดเว็บหลังเวลาที่ตั้ง ระบบจะซิงค์บทความล่าสุดจาก Europe PMC อัตโนมัติ (หรือใช้ GitHub Actions เพื่ออัปเดต <code>data/daily_feed.json</code> ทุก 07:00 น.)'}
        </div>
      `}
    </div>

    <div class="filter-bar" style="margin-bottom:10px;">
      ${UPDATE_TOPICS.map(t => `<button class="chip ${activeTopic === t.id ? 'active' : ''}" data-utopic="${t.id}">${esc(t.label)}</button>`).join('')}
    </div>
    <div class="filter-bar">
      ${UPDATE_TYPES.map(t => `<button class="chip ${activeType === t.id ? 'active' : ''}" data-utype="${t.id}">${esc(t.label)}</button>`).join('')}
    </div>

    ${isLoading ? `
      <div class="update-list">
        <div class="skeleton-card"></div>
        <div class="skeleton-card"></div>
        <div class="skeleton-card"></div>
      </div>
    ` : filtered.length === 0 ? `
      <div class="empty-state">
        <h4>ไม่พบบทความตามตัวกรองที่เลือก</h4>
        <p>ลองเลือกหัวข้อ "ทั้งหมด" หรือกดปุ่ม "ดึงอัปเดตล่าสุด" เพื่อค้นหาบทความใหม่จาก PubMed / Europe PMC</p>
      </div>
    ` : `
      <div class="update-list">
        ${filtered.map(a => renderUpdateCard(a)).join('')}
      </div>
    `}
  `;

  container.querySelector('#upd-days')?.addEventListener('change', e => {
    daysWindow = Number(e.target.value);
  });

  if (!scheduleLoaded && location.protocol.startsWith('http')) {
    loadSchedule().then(() => {
      if (scheduleLoaded && container.querySelector('#sched-time')) {
        renderUpdatesView(container);
      }
    });
  }

  container.querySelector('#btn-save-sched')?.addEventListener('click', async () => {
    const enabled = Boolean(container.querySelector('#sched-enabled')?.checked);
    const timeVal = container.querySelector('#sched-time')?.value || '07:00';
    try {
      await saveSchedule({ auto_sync_enabled: enabled, auto_sync_time: timeVal, days_window: daysWindow });
      toast(enabled ? `ตั้งเวลาดึงอัปเดตอัตโนมัติทุกเช้า ${timeVal} น. แล้ว` : 'ปิดการดึงอัปเดตอัตโนมัติแล้ว');
      renderUpdatesView(container);
    } catch {
      toast('บันทึกเวลาไม่สำเร็จ (กรุณาเปิดผ่าน python server.py)');
    }
  });

  container.querySelector('#btn-copy-win-task')?.addEventListener('click', () => {
    const timeVal = container.querySelector('#sched-time')?.value || scheduleCfg.auto_sync_time || '07:00';
    const cmd = `powershell -ExecutionPolicy Bypass -File .\\setup_morning_sync.ps1 -Time "${timeVal}"`;
    copyText(cmd, 'คัดลอกคำสั่ง Windows Task Scheduler แล้ว');
  });
  container.querySelector('#btn-refresh-updates')?.addEventListener('click', async () => {
    const p = fetchLiveUpdates({ force: true });
    renderUpdatesView(container); // show loading skeleton immediately
    await p;
    renderUpdatesView(container);
  });
  container.querySelector('#upd-search')?.addEventListener('input', e => {
    searchQuery = e.target.value;
    renderUpdatesView(container);
    const inp = container.querySelector('#upd-search');
    inp.focus();
    inp.setSelectionRange(inp.value.length, inp.value.length);
  });
  container.querySelectorAll('[data-utopic]').forEach(btn => btn.addEventListener('click', () => {
    activeTopic = btn.dataset.utopic;
    renderUpdatesView(container);
  }));
  container.querySelectorAll('[data-utype]').forEach(btn => btn.addEventListener('click', () => {
    activeType = btn.dataset.utype;
    renderUpdatesView(container);
  }));

  bindUpdateCardActions(container);
}
