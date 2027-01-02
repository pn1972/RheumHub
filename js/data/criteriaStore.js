// Custom / Future Published Criteria Store & Validator
// Merges: built-in CRITERIA_LIST + repo-published data/custom_criteria.json + browser localStorage custom criteria

import { CRITERIA_LIST, CRITERIA_CATEGORIES } from './criteria.js';
import { store } from '../utils.js';

let repoCustomCriteria = [];

const VALID_CATEGORIES = new Set(CRITERIA_CATEGORIES.map(c => c.id).filter(id => id !== 'all'));

export function slugifyId(text) {
  const s = String(text || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
  return s || ('custom-' + Date.now().toString(36));
}

export function sanitizeUrl(url) {
  const u = String(url || '').trim();
  if (!u) return '';
  if (/^https?:\/\//i.test(u)) return u;
  if (/^10\.\d{4,9}\//i.test(u)) return 'https://doi.org/' + u;
  return '';
}

export function validateCriteriaObject(raw, { preserveId = true } = {}) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return { ok: false, error: 'ข้อมูลต้องเป็น JSON object ของเกณฑ์การวินิจฉัย' };
  }

  const title = String(raw.title || raw.shortTitle || '').trim();
  if (!title) {
    return { ok: false, error: 'กรุณาระบุชื่อเกณฑ์ (title)' };
  }

  const shortTitle = String(raw.shortTitle || title).trim();
  const disease = String(raw.disease || shortTitle).trim();
  const category = VALID_CATEGORIES.has(raw.category) ? raw.category : 'crystal';
  const yearNum = Number(raw.year);
  const year = Number.isFinite(yearNum) && yearNum >= 1900 && yearNum <= 2100 ? Math.round(yearNum) : new Date().getFullYear();
  const type = raw.type === 'diagnostic' ? 'diagnostic' : 'classification';
  const thresholdNum = Number(raw.threshold);
  const threshold = Number.isFinite(thresholdNum) ? thresholdNum : 1;

  if (!Array.isArray(raw.domains) || raw.domains.length === 0) {
    return { ok: false, error: 'ต้องมีอย่างน้อย 1 domain (หมวดคะแนน)' };
  }

  const usedDomIds = new Set();
  const usedOptIds = new Set();
  const domains = [];
  let computedMax = 0;

  for (let di = 0; di < raw.domains.length; di++) {
    const d = raw.domains[di];
    if (!d || typeof d !== 'object') continue;
    const dTitle = String(d.title || `Domain ${di + 1}`).trim();
    let dId = String(d.id || slugifyId(dTitle) || `d${di + 1}`).trim();
    if (usedDomIds.has(dId)) dId = `${dId}_${di + 1}`;
    usedDomIds.add(dId);

    const mode = d.mode === 'radio' ? 'radio' : 'checkbox';
    const group = ['clinical', 'immunologic', 'lab'].includes(d.group) ? d.group : undefined;
    const options = [];
    const rawOpts = Array.isArray(d.options) ? d.options : [];
    for (let oi = 0; oi < rawOpts.length; oi++) {
      const o = rawOpts[oi];
      if (!o || typeof o !== 'object') continue;
      const oLabel = String(o.label || '').trim();
      if (!oLabel) continue;
      let oId = String(o.id || `${dId}_o${oi + 1}`).trim();
      if (usedOptIds.has(oId)) oId = `${dId}_${oi + 1}_${Math.random().toString(36).slice(2, 5)}`;
      usedOptIds.add(oId);
      const w = Number(o.weight);
      const weight = Number.isFinite(w) ? w : 0;
      const optObj = { id: oId, label: oLabel, weight };
      if (o.desc && String(o.desc).trim()) optObj.desc = String(o.desc).trim();
      options.push(optObj);
    }

    if (options.length === 0) {
      return { ok: false, error: `Domain "${dTitle}" ต้องมีตัวเลือกอย่างน้อย 1 ข้อ` };
    }

    if (mode === 'radio') {
      computedMax += Math.max(0, ...options.map(o => o.weight));
    } else {
      computedMax += options.reduce((acc, o) => acc + Math.max(0, o.weight), 0);
    }

    const domObj = {
      id: dId,
      title: dTitle,
      mode,
      options,
    };
    if (d.hint && String(d.hint).trim()) domObj.hint = String(d.hint).trim();
    if (group) domObj.group = group;
    domains.push(domObj);
  }

  if (domains.length === 0) {
    return { ok: false, error: 'ไม่พบ domain ที่ถูกต้อง' };
  }

  const maxScoreNum = Number(raw.maxScore);
  const maxScore = Number.isFinite(maxScoreNum) && maxScoreNum > 0 ? maxScoreNum : Math.max(threshold, computedMax);

  const builtInIds = new Set(CRITERIA_LIST.map(c => c.id));
  let id = preserveId && raw.id ? slugifyId(raw.id) : slugifyId(shortTitle);
  if (builtInIds.has(id)) {
    id = `${id}-custom-${Date.now().toString(36).slice(-4)}`;
  }

  const clean = {
    id,
    title,
    shortTitle,
    disease,
    category,
    year,
    type,
    threshold,
    maxScore,
    summary: String(raw.summary || `เกณฑ์ ${shortTitle} (threshold ≥ ${threshold} pts)`).trim(),
    domains,
    pearl: String(raw.pearl || '').trim(),
    reference: {
      text: String((raw.reference && raw.reference.text) || raw.referenceText || '').trim() || 'Custom / Published Reference',
      url: sanitizeUrl((raw.reference && raw.reference.url) || raw.referenceUrl || ''),
    },
    updatedAt: new Date().toISOString(),
  };

  if (raw.requireClinicalDomain) clean.requireClinicalDomain = true;

  if (raw.entryGate && String(raw.entryGate.label || '').trim()) {
    clean.entryGate = {
      label: String(raw.entryGate.label).trim(),
      desc: String(raw.entryGate.desc || '').trim(),
    };
  }

  if (raw.sufficiency && String(raw.sufficiency.label || '').trim()) {
    clean.sufficiency = {
      id: slugifyId(raw.sufficiency.id || `${id}_suff`),
      label: String(raw.sufficiency.label).trim(),
      desc: String(raw.sufficiency.desc || '').trim(),
    };
  }

  if (Array.isArray(raw.exclusions)) {
    const ex = raw.exclusions.map(x => String(x || '').trim()).filter(Boolean);
    if (ex.length > 0) clean.exclusions = ex;
  }

  return { ok: true, data: clean };
}

export function getLocalCustomCriteria() {
  return store.getCustomCriteria().map(c => ({ ...c, isCustom: true }));
}

export function getAllCriteria() {
  const seen = new Map();
  const ordered = [];

  const pushOrReplace = (item) => {
    if (seen.has(item.id)) {
      ordered[seen.get(item.id)] = item;
    } else {
      seen.set(item.id, ordered.length);
      ordered.push(item);
    }
  };

  for (const c of CRITERIA_LIST) pushOrReplace(c);
  for (const c of repoCustomCriteria) pushOrReplace({ ...c, isPublishedCustom: true });
  for (const c of getLocalCustomCriteria()) pushOrReplace({ ...c, isCustom: true });
  return ordered;
}

export function getCriteriaById(id) {
  return getAllCriteria().find(c => c.id === id) || null;
}

export function upsertCustomCriteria(raw, { preserveId = true } = {}) {
  const check = validateCriteriaObject(raw, { preserveId });
  if (!check.ok) return check;
  const list = store.getCustomCriteria();
  const idx = list.findIndex(x => x.id === check.data.id);
  if (idx >= 0) list[idx] = check.data;
  else list.unshift(check.data);
  store.setCustomCriteria(list);
  window.dispatchEvent(new CustomEvent('rheumhub:criteria-updated'));
  return { ok: true, data: { ...check.data, isCustom: true } };
}

export function deleteCustomCriteria(id) {
  const list = store.getCustomCriteria();
  const next = list.filter(x => x.id !== id);
  if (next.length === list.length) return false;
  store.setCustomCriteria(next);
  window.dispatchEvent(new CustomEvent('rheumhub:criteria-updated'));
  return true;
}

export function criteriaToExportObject(crit) {
  const { isCustom, isPublishedCustom, engine, ...rest } = crit;
  return JSON.parse(JSON.stringify(rest));
}

export function cloneCriteriaAsTemplate(crit) {
  const base = criteriaToExportObject(crit);
  const year = new Date().getFullYear();
  return {
    ...base,
    id: `${base.id}-v${year}`,
    title: `${base.title} (Custom Update)`,
    shortTitle: `${base.shortTitle} (Custom)`,
    year,
    domains: (base.domains || []).map(d => ({
      id: d.id,
      title: d.title,
      hint: d.hint || '',
      mode: d.mode || 'checkbox',
      group: d.group || '',
      options: (d.options || []).map(o => ({
        id: o.id,
        label: o.label,
        desc: o.desc || '',
        weight: Number(o.weight) || 0,
      })),
    })),
  };
}

export async function loadRepoCustomCriteria() {
  if (!location.protocol.startsWith('http')) return false;
  try {
    const res = await fetch('./data/custom_criteria.json', { cache: 'no-store' });
    if (!res.ok) return false;
    const json = await res.json();
    const arr = Array.isArray(json) ? json : (Array.isArray(json?.items) ? json.items : []);
    if (!arr.length) return false;
    const valid = [];
    for (const raw of arr) {
      const check = validateCriteriaObject(raw, { preserveId: true });
      if (check.ok) valid.push(check.data);
    }
    if (valid.length) {
      repoCustomCriteria = valid;
      window.dispatchEvent(new CustomEvent('rheumhub:criteria-updated'));
      return true;
    }
  } catch {
    // optional file
  }
  return false;
}
