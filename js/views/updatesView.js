import { CURATED_UPDATES, UPDATE_TOPICS, UPDATE_TYPES } from '../data/updates.js';
import { esc, store, copyText, toast, formatDate, openModal, ICONS } from '../utils.js';

const PAGE_STEP = 30;

const PUBMED_JOURNALS = [
  '"Ann Rheum Dis"[ta]',
  '"Arthritis Rheumatol"[ta]',
  '"Lancet Rheumatol"[ta]',
  '"Nat Rev Rheumatol"[ta]',
  '"Rheumatology (Oxford)"[ta]',
  '"RMD Open"[ta]',
  '"Arthritis Care Res (Hoboken)"[ta]',
  '"Arthritis Res Ther"[ta]',
  '"Semin Arthritis Rheum"[ta]',
  '"J Rheumatol"[ta]',
  '"Autoimmun Rev"[ta]',
  '"Clin Exp Rheumatol"[ta]',
  '"Lupus Sci Med"[ta]',
  '"Lupus"[ta]',
  '"Joint Bone Spine"[ta]',
  '"Rheumatol Adv Pract"[ta]',
  '"BMC Rheumatol"[ta]',
  '"Best Pract Res Clin Rheumatol"[ta]',
];

const PUBMED_GUIDELINE_QUERY =
  '(("N Engl J Med"[ta] OR "Lancet"[ta] OR "JAMA"[ta] OR "BMJ"[ta] OR ' +
  '"Ann Intern Med"[ta] OR "JAMA Intern Med"[ta]) AND ' +
  '(rheumatoid arthritis[tiab] OR systemic lupus[tiab] OR lupus nephritis[tiab] OR ' +
  'spondyloarthritis[tiab] OR ankylosing spondylitis[tiab] OR psoriatic arthritis[tiab] OR ' +
  'vasculitis[tiab] OR giant cell arteritis[tiab] OR polymyalgia rheumatica[tiab] OR ' +
  'takayasu[tiab] OR behcet[tiab] OR systemic sclerosis[tiab] OR scleroderma[tiab] OR ' +
  'myositis[tiab] OR dermatomyositis[tiab] OR sjogren[tiab] OR antiphospholipid[tiab] OR ' +
  'gout[tiab] OR "adult-onset Still"[tiab] OR ("CAR T"[tiab] AND autoimmune[tiab])))';

const EUROPE_PMC_JOURNALS = [
  '"Annals of the rheumatic diseases"',
  '"Arthritis & rheumatology"',
  '"The Lancet. Rheumatology"',
  '"Nature reviews. Rheumatology"',
  '"Rheumatology (Oxford, England)"',
  '"RMD open"',
  '"Arthritis care & research"',
  '"Arthritis research & therapy"',
  '"Seminars in arthritis and rheumatism"',
  '"The Journal of rheumatology"',
  '"Autoimmunity reviews"',
  '"Clinical and experimental rheumatology"',
  '"Lupus science & medicine"',
  '"Lupus"',
  '"Joint bone spine"',
  '"Rheumatology advances in practice"',
  '"BMC rheumatology"',
];

const MONTH_MAP = {
  jan: '01', feb: '02', mar: '03', apr: '04',
  may: '05', jun: '06', jul: '07', aug: '08',
  sep: '09', oct: '10', nov: '11', dec: '12',
};

let activeTopic = 'all';
let activeType = 'all';
let searchQuery = '';
let visibleCount = PAGE_STEP;
let liveArticles = [];
let lastFetchedAt = null;
let lastSourceLabel = 'Curated Verified Guidelines & Landmarks';
let lastStats = null;
let isLoading = false;
let hasBackendApi = null; // null = unknown, true = local/backend server.py, false = static hosting

let scheduleCfg = {
  ...store.getSchedule(),
  next_auto_sync: null,
};
let daysWindow = Number(scheduleCfg.days_window) || 30;
let fetchLimit = Number(scheduleCfg.fetch_limit) || 150;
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
        lastSourceLabel = data.source || 'Daily Static Feed (PubMed + Europe PMC)';
        lastStats = data.stats || null;
        store.setCachedUpdates({
          items: data.items,
          fetchedAt: lastFetchedAt,
          source: lastSourceLabel,
          stats: lastStats,
        });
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
        if (scheduleCfg.days_window) daysWindow = Number(scheduleCfg.days_window);
        if (scheduleCfg.fetch_limit) fetchLimit = Number(scheduleCfg.fetch_limit);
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
    if (cached.stats) lastStats = cached.stats;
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
  if (/\bcar[\s-]?t\b|cellular therapy|bispecific|t-cell engager/.test(t)) return 'CAR-T';
  if (/\blupus\b|\bsle\b|lupus nephritis/.test(t)) return 'SLE';
  if (/rheumatoid arthritis|\bra\b/.test(t)) return 'RA';
  if (/spondyloarthritis|psoriatic arthritis|\baxspa\b|\bpsa\b|ankylosing spondylitis/.test(t)) return 'SpA';
  if (/vasculitis|arteritis|polymyalgia|\bpmr\b|\banca\b|\bgpa\b|\bmpa\b|\begpa\b|takayasu|beh[cç]et/.test(t)) return 'Vasculitis';
  if (/systemic sclerosis|scleroderma|\bild\b|interstitial lung|myositis|dermatomyositis|sj[oö]gren/.test(t)) return 'SSc/ILD';
  if (/\bgout\b|hyperuricemia|urate|cppd|pseudogout|calcium pyrophosphate/.test(t)) return 'Gout';
  if (/antiphospholipid|\baps\b|anticardiolipin|beta-2-glycoprotein/.test(t)) return 'APS';
  return 'Other';
}

function classifyTypeClient(title, pubType) {
  const s = (title + ' ' + (pubType || '')).toLowerCase();
  if (/guideline|recommendation|consensus|points to consider|practice guideline/.test(s)) return 'guideline';
  if (/randomized|randomised|phase 3|phase 2|clinical trial|placebo-controlled|double-blind/.test(s)) return 'trial';
  if (/systematic review|meta-analysis|\breview\b/.test(s)) return 'review';
  return 'article';
}

function extractTakeawayFromSections(sections) {
  if (!sections || !sections.length) {
    return { summary: 'คลิก "เปิดอ่านต้นทาง" เพื่อดูบทคัดย่อและรายละเอียดฉบับเต็มจากวารสาร', implication: '' };
  }
  const cleanSections = sections
    .map(([lbl, txt]) => [String(lbl || '').trim().toLowerCase(), String(txt || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()])
    .filter(([, txt]) => txt);
  if (!cleanSections.length) {
    return { summary: 'คลิก "เปิดอ่านต้นทาง" เพื่อดูบทคัดย่อและรายละเอียดฉบับเต็มจากวารสาร', implication: '' };
  }

  let summary = '';
  let implication = '';
  for (const [lbl, txt] of cleanSections) {
    if (!summary && /(result|finding)/.test(lbl)) summary = txt;
    else if (!implication && /(conclusion|interpretation|clinical relevance)/.test(lbl)) implication = txt;
  }
  if (!summary) {
    const full = cleanSections.map(([, txt]) => txt).join(' ');
    const sentences = full.split(/(?<=[.!?])\s+/);
    summary = sentences[0] || full;
    if (sentences.length > 1 && !implication) {
      implication = sentences[sentences.length - 1];
    }
  }
  if (summary.length > 340) summary = summary.slice(0, 337).replace(/\s+\S*$/, '') + '…';
  if (implication.length > 240) implication = implication.slice(0, 237).replace(/\s+\S*$/, '') + '…';
  return { summary, implication };
}

function normTitle(title) {
  return String(title || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
}

function mergeUpdateLists(pubmedItems, epmcItems) {
  const merged = [];
  const byKey = new Map();

  for (const item of [...pubmedItems, ...epmcItems]) {
    const keys = [];
    if (item.doi) keys.push('doi:' + String(item.doi).trim().toLowerCase());
    if (item.pmid) keys.push('pmid:' + String(item.pmid).trim());
    const nt = normTitle(item.title);
    if (nt) keys.push('title:' + nt);

    let existingIdx = undefined;
    for (const k of keys) {
      if (byKey.has(k)) {
        existingIdx = byKey.get(k);
        break;
      }
    }

    if (existingIdx === undefined) {
      const idx = merged.length;
      merged.push({ ...item, sources: [...(item.sources || [])] });
      for (const k of keys) byKey.set(k, idx);
    } else {
      const cur = merged[existingIdx];
      const srcSet = new Set([...(cur.sources || []), ...(item.sources || [])]);
      cur.sources = Array.from(srcSet);

      if (!cur.pmid && item.pmid) {
        cur.pmid = item.pmid;
        cur.url = item.url;
      }
      if (!cur.doi && item.doi) cur.doi = item.doi;
      if ((item.abstract || '').length > (cur.abstract || '').length) {
        cur.abstract = item.abstract;
        if (item.summary) cur.summary = item.summary;
        if (item.implication) cur.implication = item.implication;
      }
      if (!cur.authors && item.authors) cur.authors = item.authors;
      if ((item.date || '').length > (cur.date || '').length) cur.date = item.date;

      for (const k of keys) byKey.set(k, existingIdx);
    }
  }

  return merged.sort((a, b) => (b.date || '').localeCompare(a.date || ''));
}

async function fetchPubMedDirect(days, maxItems) {
  const sinceDate = new Date(Date.now() - days * 86400000);
  const toDate = new Date(Date.now() + 2 * 86400000);
  const fmt = (d) => `${d.getFullYear()}/${String(d.getMonth() + 1).padStart(2, '0')}/${String(d.getDate()).padStart(2, '0')}`;
  const term = `((${PUBMED_JOURNALS.join(' OR ')}) OR ${PUBMED_GUIDELINE_QUERY}) AND (${fmt(sinceDate)}:${fmt(toDate)}[dp])`;

  const searchBody = new URLSearchParams({
    db: 'pubmed',
    term,
    retmode: 'json',
    retmax: String(Math.min(400, maxItems)),
    sort: 'pub+date',
  });
  const sRes = await fetch('https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esearch.fcgi', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: searchBody.toString(),
  });
  if (!sRes.ok) throw new Error('PubMed search HTTP ' + sRes.status);
  const sJson = await sRes.json();
  const es = sJson?.esearchresult || {};
  const pmids = es.idlist || [];
  const totalAvailable = Number(es.count || pmids.length || 0);
  if (!pmids.length) return { items: [], totalAvailable };

  const parser = new DOMParser();
  const items = [];
  const batchSize = 60;
  for (let i = 0; i < pmids.length; i += batchSize) {
    const chunk = pmids.slice(i, i + batchSize);
    const fBody = new URLSearchParams({ db: 'pubmed', id: chunk.join(','), retmode: 'xml' });
    const fRes = await fetch('https://eutils.ncbi.nlm.nih.gov/entrez/eutils/efetch.fcgi', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: fBody.toString(),
    });
    if (!fRes.ok) continue;
    const xmlText = await fRes.text();
    const doc = parser.parseFromString(xmlText, 'text/xml');
    const nodes = doc.querySelectorAll('PubmedArticle');
    nodes.forEach(art => {
      const pmid = art.querySelector('MedlineCitation > PMID')?.textContent?.trim() || '';
      const title = (art.querySelector('Article > ArticleTitle')?.textContent || '').trim().replace(/\.$/, '');
      if (!title) return;
      const journal = (
        art.querySelector('Journal > Title')?.textContent
        || art.querySelector('MedlineJournalInfo > MedlineTA')?.textContent
        || 'Journal'
      ).trim();

      let dateStr = '';
      const artDate = art.querySelector('Article > ArticleDate');
      if (artDate) {
        const y = artDate.querySelector('Year')?.textContent || '';
        const m = (artDate.querySelector('Month')?.textContent || '01').padStart(2, '0');
        const d = (artDate.querySelector('Day')?.textContent || '01').padStart(2, '0');
        dateStr = y ? `${y}-${m}-${d}` : '';
      } else {
        const pd = art.querySelector('JournalIssue > PubDate');
        const y = pd?.querySelector('Year')?.textContent || '';
        const mRaw = (pd?.querySelector('Month')?.textContent || '01').trim();
        const m = MONTH_MAP[mRaw.toLowerCase().slice(0, 3)] || (/^\d+$/.test(mRaw) ? mRaw.padStart(2, '0') : '01');
        const d = (pd?.querySelector('Day')?.textContent || '01').padStart(2, '0');
        dateStr = y ? `${y}-${m}-${d}` : '';
      }

      const authorNodes = Array.from(art.querySelectorAll('AuthorList > Author'));
      const authors = authorNodes.slice(0, 4).map(au => {
        const ln = au.querySelector('LastName')?.textContent || '';
        const ini = au.querySelector('Initials')?.textContent || '';
        return `${ln} ${ini}`.trim();
      }).filter(Boolean);
      const authorStr = authors.join(', ') + (authorNodes.length > 4 ? ', et al.' : '');

      let doi = null;
      art.querySelectorAll('PubmedData > ArticleIdList > ArticleId').forEach(el => {
        if (el.getAttribute('IdType') === 'doi' && el.textContent) doi = el.textContent.trim();
      });

      const pubTypes = Array.from(art.querySelectorAll('PublicationTypeList > PublicationType'))
        .map(el => el.textContent?.trim() || '').filter(Boolean);

      const absSections = Array.from(art.querySelectorAll('Abstract > AbstractText')).map(el => [
        el.getAttribute('Label') || '',
        el.textContent?.trim() || '',
      ]).filter(([, t]) => t);
      const fullAbs = absSections.map(([l, t]) => (l ? `${l}: ${t}` : t)).join('\n');
      const { summary, implication } = extractTakeawayFromSections(absSections);

      items.push({
        id: 'pmid_' + pmid,
        type: classifyTypeClient(title, pubTypes.join(' ')),
        topic: classifyTopicClient(title + ' ' + fullAbs),
        title,
        authors: authorStr,
        journal,
        date: dateStr,
        doi,
        pmid: pmid || null,
        url: pmid ? `https://pubmed.ncbi.nlm.nih.gov/${pmid}/` : (doi ? `https://doi.org/${doi}` : ''),
        summary,
        implication,
        abstract: fullAbs,
        sources: ['PubMed'],
        isLive: true,
      });
    });

    if (i + batchSize < pmids.length) {
      await new Promise(r => setTimeout(r, 320));
    }
  }
  return { items, totalAvailable };
}

async function fetchEuropePmcDirect(days, maxItems) {
  const since = new Date(Date.now() - days * 86400000).toISOString().slice(0, 10);
  const journalExpr = EUROPE_PMC_JOURNALS.map(j => `JOURNAL:${j}`).join(' OR ');
  const q =
    `((${journalExpr}) OR TITLE:(("ACR" OR "EULAR" OR "ASAS" OR "GRAPPA") ` +
    `AND ("guideline" OR "guidelines" OR "recommendation" OR "recommendations" OR "consensus"))) ` +
    `AND FIRST_PDATE:[${since} TO 2099-12-31]`;

  const items = [];
  let cursor = '*';
  let totalAvailable = 0;

  while (items.length < maxItems) {
    const pageSize = Math.min(100, maxItems - items.length);
    const params = new URLSearchParams({
      query: q,
      format: 'json',
      pageSize: String(pageSize),
      resultType: 'core',
      sort: 'FIRST_PDATE_D desc',
      cursorMark: cursor,
    });
    const res = await fetch(`https://www.ebi.ac.uk/europepmc/webservices/rest/search?${params.toString()}`);
    if (!res.ok) throw new Error('Europe PMC HTTP ' + res.status);
    const json = await res.json();
    if (!totalAvailable) totalAvailable = Number(json?.hitCount || 0);
    const rows = json?.resultList?.result || [];
    if (!rows.length) break;

    for (const r of rows) {
      const title = (r.title || '').replace(/\.$/, '');
      if (!title) continue;
      const absTxt = (r.abstractText || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
      const { summary, implication } = extractTakeawayFromSections(absTxt ? [['', absTxt]] : []);
      const doi = r.doi || null;
      const pmid = r.pmid || null;
      const link = pmid
        ? `https://pubmed.ncbi.nlm.nih.gov/${pmid}/`
        : doi ? `https://doi.org/${doi}` : `https://europepmc.org/article/${r.source}/${r.id}`;
      items.push({
        id: 'epmc_' + (pmid || doi || r.id),
        type: classifyTypeClient(title, r.pubType || ''),
        topic: classifyTopicClient(title + ' ' + absTxt),
        title,
        authors: r.authorString || '',
        journal: r.journalTitle || r.journalInfo?.journal?.title || 'Journal',
        date: r.firstPublicationDate || String(r.pubYear || ''),
        doi,
        pmid,
        url: link,
        summary,
        implication,
        abstract: absTxt,
        sources: ['Europe PMC'],
        isLive: true,
      });
      if (items.length >= maxItems) break;
    }

    const nextCursor = json?.nextCursorMark;
    if (!nextCursor || nextCursor === cursor) break;
    cursor = nextCursor;
  }

  return { items, totalAvailable };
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
  setSyncIndicator('loading', `Syncing PubMed + Europe PMC (${fetchLimit})…`);

  try {
    let items = null;
    let sourceName = '';
    let stats = null;

    // 1. Try local Python backend proxy if present (handles PubMed + Europe PMC concurrently + server cache)
    const backend = await detectBackend();
    if (backend) {
      try {
        const res = await fetch(
          `/api/updates?days=${daysWindow}&limit=${fetchLimit}${force ? '&refresh=1' : ''}`,
          { cache: 'no-store' }
        );
        if (res.ok) {
          const data = await res.json();
          if (data && Array.isArray(data.items) && data.items.length > 0) {
            items = data.items;
            sourceName = data.source || 'PubMed + Europe PMC (Live Merged)';
            stats = data.stats || null;
          }
        }
      } catch {
        // fall through to direct browser dual-source fetch
      }
    }

    // 2. Direct browser dual-source fetch (PubMed + Europe PMC in parallel, merged & deduplicated)
    if (!items) {
      const perSource = Math.min(400, Math.max(fetchLimit, 100));
      const [pmRes, epRes] = await Promise.allSettled([
        fetchPubMedDirect(daysWindow, perSource),
        fetchEuropePmcDirect(daysWindow, perSource),
      ]);
      const pmItems = pmRes.status === 'fulfilled' ? pmRes.value.items : [];
      const pmTotal = pmRes.status === 'fulfilled' ? pmRes.value.totalAvailable : 0;
      const epItems = epRes.status === 'fulfilled' ? epRes.value.items : [];
      const epTotal = epRes.status === 'fulfilled' ? epRes.value.totalAvailable : 0;

      const merged = mergeUpdateLists(pmItems, epItems);
      const truncated = merged.length > fetchLimit;
      items = truncated ? merged.slice(0, fetchLimit) : merged;

      const activeSources = [];
      if (pmItems.length) activeSources.push('PubMed');
      if (epItems.length) activeSources.push('Europe PMC');
      sourceName = activeSources.length ? `${activeSources.join(' + ')} (Live Merged)` : 'Unavailable';
      stats = {
        pubmedCount: pmItems.length,
        pubmedTotal: pmTotal,
        europePmcCount: epItems.length,
        europePmcTotal: epTotal,
        mergedCount: items.length,
        truncated,
      };
    }

    if (items && items.length > 0) {
      liveArticles = items;
      visibleCount = PAGE_STEP;
      lastFetchedAt = new Date().toISOString();
      lastSourceLabel = sourceName;
      lastStats = stats;
      store.setCachedUpdates({ items, fetchedAt: lastFetchedAt, source: sourceName, stats });
      const prevCfg = store.getSchedule();
      const updatedCfg = {
        ...prevCfg,
        days_window: daysWindow,
        fetch_limit: fetchLimit,
        last_auto_sync: lastFetchedAt,
        last_auto_sync_count: items.length,
        last_auto_sync_status: 'ok',
      };
      store.setSchedule(updatedCfg);
      scheduleCfg = { ...scheduleCfg, ...updatedCfg };
      setSyncIndicator('ok', `Synced · ${items.length} live`);
      toast(`ซิงค์บทความใหม่สำเร็จ ${items.length} รายการ (${sourceName.replace(' (Live Merged)', '')})`);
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

  const srcBadge = Array.isArray(a.sources) && a.sources.length
    ? (a.sources.length > 1 ? 'PubMed + EPMC' : a.sources[0])
    : (a.isLive ? 'LIVE' : '');

  return `
    <article class="update-card" data-art-id="${esc(a.id)}">
      <div class="update-card-head">
        <span class="badge ${typeMeta.cls}">${typeMeta.label}</span>
        ${a.topic && a.topic !== 'Other' ? `<span class="badge badge-neutral">${esc(a.topic)}</span>` : ''}
        ${srcBadge ? `<span class="badge badge-primary">${esc(srcBadge)}</span>` : ''}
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
  const shown = filtered.slice(0, visibleCount);
  const remaining = filtered.length - shown.length;

  const statsHtml = lastStats
    ? `<span style="color:var(--text-muted);">· PubMed <strong>${lastStats.pubmedCount}</strong>${lastStats.pubmedTotal ? `/${lastStats.pubmedTotal}` : ''} · Europe PMC <strong>${lastStats.europePmcCount}</strong>${lastStats.europePmcTotal ? `/${lastStats.europePmcTotal}` : ''}${lastStats.truncated ? ' (ตัดตามจำนวนสูงสุด)' : ''}</span>`
    : '';

  container.innerHTML = `
    <div class="page-header">
      <div>
        <h1 class="page-title">อัปเดตความรู้ใหม่รายวัน</h1>
        <p class="page-subtitle">ซิงค์แบบคู่ขนานจาก <strong>PubMed (18+6 วารสาร)</strong> และ <strong>Europe PMC (17 วารสาร)</strong> พร้อมรวมและตัดซ้ำอัตโนมัติ</p>
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
        <select class="inline-select" id="upd-days" title="ช่วงเวลาย้อนหลัง">
          <option value="7" ${daysWindow === 7 ? 'selected' : ''}>7 วันล่าสุด</option>
          <option value="30" ${daysWindow === 30 ? 'selected' : ''}>30 วันล่าสุด</option>
          <option value="90" ${daysWindow === 90 ? 'selected' : ''}>90 วันล่าสุด</option>
          <option value="180" ${daysWindow === 180 ? 'selected' : ''}>180 วันล่าสุด</option>
          <option value="365" ${daysWindow === 365 ? 'selected' : ''}>1 ปีล่าสุด</option>
        </select>
        <select class="inline-select" id="upd-limit" title="จำนวนบทความสูงสุด">
          <option value="50" ${fetchLimit === 50 ? 'selected' : ''}>สูงสุด 50</option>
          <option value="100" ${fetchLimit === 100 ? 'selected' : ''}>สูงสุด 100</option>
          <option value="150" ${fetchLimit === 150 ? 'selected' : ''}>สูงสุด 150</option>
          <option value="250" ${fetchLimit === 250 ? 'selected' : ''}>สูงสุด 250</option>
          <option value="400" ${fetchLimit === 400 ? 'selected' : ''}>สูงสุด 400</option>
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
          <span class="badge badge-primary">${filtered.length === all.length ? `${all.length} รายการ` : `พบ ${filtered.length} / ${all.length} รายการ`}</span>
          <span>แหล่งข้อมูล: <strong>${esc(lastSourceLabel)}</strong></span>
          ${statsHtml}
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
            : 'โหมด Static Hosting: เมื่อเปิดเว็บหลังเวลาที่ตั้ง ระบบจะซิงค์บทความล่าสุดจาก PubMed + Europe PMC อัตโนมัติ (หรือใช้ GitHub Actions เพื่ออัปเดต <code>data/daily_feed.json</code> ทุก 07:00 น.)'}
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
        <p>ลองเลือกหัวข้อ "ทั้งหมด", ขยายช่วงเวลาย้อนหลัง หรือกดปุ่ม "ดึงอัปเดตล่าสุด" เพื่อดึงข้อมูลจาก PubMed &amp; Europe PMC</p>
      </div>
    ` : `
      <div class="update-list">
        ${shown.map(a => renderUpdateCard(a)).join('')}
      </div>
      ${remaining > 0 ? `
        <div style="display:flex;justify-content:center;gap:10px;margin-top:20px;flex-wrap:wrap;">
          <button class="btn btn-secondary" id="btn-load-more">แสดงเพิ่มอีก ${Math.min(PAGE_STEP, remaining)} รายการ (เหลืออีก ${remaining})</button>
          <button class="btn btn-ghost" id="btn-show-all">แสดงทั้งหมด (${filtered.length})</button>
        </div>
      ` : ''}
    `}
  `;

  container.querySelector('#upd-days')?.addEventListener('change', e => {
    daysWindow = Number(e.target.value);
  });
  container.querySelector('#upd-limit')?.addEventListener('change', e => {
    fetchLimit = Number(e.target.value);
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
      await saveSchedule({
        auto_sync_enabled: enabled,
        auto_sync_time: timeVal,
        days_window: daysWindow,
        fetch_limit: fetchLimit,
      });
      toast(enabled ? `ตั้งเวลาดึงอัปเดตอัตโนมัติทุกเช้า ${timeVal} น. แล้ว` : 'ปิดการดึงอัปเดตอัตโนมัติแล้ว');
      renderUpdatesView(container);
    } catch {
      toast('บันทึกเวลาไม่สำเร็จ');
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
    visibleCount = PAGE_STEP;
    renderUpdatesView(container);
    const inp = container.querySelector('#upd-search');
    inp.focus();
    inp.setSelectionRange(inp.value.length, inp.value.length);
  });

  container.querySelectorAll('[data-utopic]').forEach(btn => btn.addEventListener('click', () => {
    activeTopic = btn.dataset.utopic;
    visibleCount = PAGE_STEP;
    renderUpdatesView(container);
  }));

  container.querySelectorAll('[data-utype]').forEach(btn => btn.addEventListener('click', () => {
    activeType = btn.dataset.utype;
    visibleCount = PAGE_STEP;
    renderUpdatesView(container);
  }));

  container.querySelector('#btn-load-more')?.addEventListener('click', () => {
    visibleCount += PAGE_STEP;
    renderUpdatesView(container);
  });

  container.querySelector('#btn-show-all')?.addEventListener('click', () => {
    visibleCount = filtered.length;
    renderUpdatesView(container);
  });

  bindUpdateCardActions(container);
}
