import { CRITERIA_CATEGORIES } from '../data/criteria.js';
import {
  getCriteriaById,
  upsertCustomCriteria,
  validateCriteriaObject,
  cloneCriteriaAsTemplate,
  criteriaToExportObject,
  slugifyId,
} from '../data/criteriaStore.js';
import { esc, toast, copyText, openModal, closeModal, ICONS } from '../utils.js';

function blankDraft() {
  return {
    id: '',
    title: '',
    shortTitle: '',
    disease: '',
    category: 'ctd',
    year: new Date().getFullYear(),
    type: 'classification',
    threshold: 6,
    maxScore: '',
    requireClinicalDomain: false,
    summary: '',
    hasEntryGate: false,
    entryGate: { label: '', desc: '' },
    hasSufficiency: false,
    sufficiency: { id: '', label: '', desc: '' },
    exclusions: [],
    domains: [
      {
        id: 'domain_1',
        title: 'Domain 1: Clinical Features',
        hint: 'เลือกข้อที่ตรวจพบ',
        mode: 'checkbox',
        group: 'clinical',
        options: [
          { id: 'd1_o1', label: 'Criterion item 1', desc: '', weight: 2 },
          { id: 'd1_o2', label: 'Criterion item 2', desc: '', weight: 3 },
        ],
      },
    ],
    pearl: '',
    reference: { text: '', url: '' },
  };
}

function fromExisting(crit, isClone) {
  const src = isClone ? cloneCriteriaAsTemplate(crit) : criteriaToExportObject(crit);
  return {
    id: src.id || '',
    title: src.title || '',
    shortTitle: src.shortTitle || '',
    disease: src.disease || '',
    category: src.category || 'ctd',
    year: src.year || new Date().getFullYear(),
    type: src.type || 'classification',
    threshold: src.threshold ?? 6,
    maxScore: src.maxScore ?? '',
    requireClinicalDomain: Boolean(src.requireClinicalDomain),
    summary: src.summary || '',
    hasEntryGate: Boolean(src.entryGate && src.entryGate.label),
    entryGate: {
      label: src.entryGate?.label || '',
      desc: src.entryGate?.desc || '',
    },
    hasSufficiency: Boolean(src.sufficiency && src.sufficiency.label),
    sufficiency: {
      id: src.sufficiency?.id || '',
      label: src.sufficiency?.label || '',
      desc: src.sufficiency?.desc || '',
    },
    exclusions: Array.isArray(src.exclusions) ? [...src.exclusions] : [],
    domains: (src.domains || []).map((d, di) => ({
      id: d.id || `d${di + 1}`,
      title: d.title || `Domain ${di + 1}`,
      hint: d.hint || '',
      mode: d.mode === 'radio' ? 'radio' : 'checkbox',
      group: d.group || '',
      options: (d.options || []).map((o, oi) => ({
        id: o.id || `d${di + 1}_o${oi + 1}`,
        label: o.label || '',
        desc: o.desc || '',
        weight: Number(o.weight) || 0,
      })),
    })),
    pearl: src.pearl || '',
    reference: {
      text: src.reference?.text || '',
      url: src.reference?.url || '',
    },
  };
}

function computeSuggestedMax(draft) {
  let total = 0;
  for (const d of draft.domains) {
    if (d.mode === 'radio') {
      total += Math.max(0, ...d.options.map(o => Number(o.weight) || 0));
    } else {
      total += d.options.reduce((sum, o) => sum + Math.max(0, Number(o.weight) || 0), 0);
    }
  }
  return total;
}

function buildRawFromDraft(draft, isEdit) {
  const shortTitle = draft.shortTitle.trim() || draft.title.trim();
  const id = isEdit && draft.id ? draft.id : slugifyId(draft.id || shortTitle);
  const raw = {
    id,
    title: draft.title.trim(),
    shortTitle,
    disease: draft.disease.trim() || shortTitle,
    category: draft.category,
    year: Number(draft.year) || new Date().getFullYear(),
    type: draft.type,
    threshold: Number(draft.threshold),
    maxScore: draft.maxScore !== '' && Number(draft.maxScore) > 0 ? Number(draft.maxScore) : computeSuggestedMax(draft),
    requireClinicalDomain: Boolean(draft.requireClinicalDomain),
    summary: draft.summary.trim(),
    domains: draft.domains.map((d, di) => ({
      id: d.id || `d${di + 1}`,
      title: d.title.trim(),
      hint: d.hint.trim(),
      mode: d.mode,
      group: d.group || undefined,
      options: d.options.map((o, oi) => ({
        id: o.id || `d${di + 1}_o${oi + 1}`,
        label: o.label.trim(),
        desc: o.desc.trim(),
        weight: Number(o.weight) || 0,
      })),
    })),
    pearl: draft.pearl.trim(),
    reference: {
      text: draft.reference.text.trim(),
      url: draft.reference.url.trim(),
    },
  };
  if (draft.hasEntryGate && draft.entryGate.label.trim()) {
    raw.entryGate = { label: draft.entryGate.label.trim(), desc: draft.entryGate.desc.trim() };
  }
  if (draft.hasSufficiency && draft.sufficiency.label.trim()) {
    raw.sufficiency = {
      id: draft.sufficiency.id || `${id}_suff`,
      label: draft.sufficiency.label.trim(),
      desc: draft.sufficiency.desc.trim(),
    };
  }
  const ex = draft.exclusions.map(x => x.trim()).filter(Boolean);
  if (ex.length) raw.exclusions = ex;
  return raw;
}

export function downloadJSONFile(filename, data) {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export function openImportCriteriaModal(onImported) {
  const sampleJson = JSON.stringify({
    id: 'example-disease-2027',
    title: 'Example Disease — 2027 ACR/EULAR Classification Criteria',
    shortTitle: 'Example (2027)',
    disease: 'Example Disease',
    category: 'ctd',
    year: 2027,
    type: 'classification',
    threshold: 5,
    summary: 'คำอธิบายสั้นๆ ของเกณฑ์ใหม่',
    entryGate: { label: 'เงื่อนไขเริ่มต้น (ถ้ามี)', desc: '' },
    domains: [
      {
        id: 'clinical',
        title: 'Clinical Features',
        mode: 'checkbox',
        group: 'clinical',
        options: [
          { id: 'ex_1', label: 'Symptom A', desc: 'รายละเอียด', weight: 3 },
          { id: 'ex_2', label: 'Symptom B', desc: '', weight: 2 },
        ],
      },
    ],
    pearl: 'ข้อควรระวังทางคลินิก',
    reference: { text: 'Author et al. Ann Rheum Dis. 2027.', url: 'https://doi.org/...' },
  }, null, 2);

  openModal(
    'Import Criteria (JSON)',
    `
      <p style="margin-top:0;color:var(--text-secondary);font-size:13.5px;">
        อัปโหลดไฟล์ <code>.json</code> หรือวาง JSON object (รองรับทั้งเกณฑ์เดียว และ array <code>[...]</code> หลายเกณฑ์)
      </p>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px;">
        <label class="btn btn-secondary btn-sm" style="cursor:pointer;">
          เลือกไฟล์ .json
          <input type="file" id="imp-file" accept=".json,application/json" style="display:none;" />
        </label>
        <button type="button" class="btn btn-ghost btn-sm" id="imp-fill-sample">ใส่ตัวอย่าง JSON</button>
      </div>
      <textarea id="imp-json-text" class="inline-input builder-textarea" rows="12" placeholder='วาง JSON ของเกณฑ์ที่นี่...'></textarea>
      <div id="imp-error" class="callout callout-danger hidden" style="margin:10px 0 0;"></div>
    `,
    `
      <button type="button" class="btn btn-ghost btn-sm" id="imp-cancel">ยกเลิก</button>
      <button type="button" class="btn btn-primary btn-sm" id="imp-submit">นำเข้าเกณฑ์</button>
    `
  );

  const ta = document.getElementById('imp-json-text');
  const errEl = document.getElementById('imp-error');

  document.getElementById('imp-file')?.addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    ta.value = await file.text();
    errEl.classList.add('hidden');
  });

  document.getElementById('imp-fill-sample')?.addEventListener('click', () => {
    ta.value = sampleJson;
    errEl.classList.add('hidden');
  });

  document.getElementById('imp-cancel')?.addEventListener('click', closeModal);

  document.getElementById('imp-submit')?.addEventListener('click', () => {
    errEl.classList.add('hidden');
    let parsed;
    try {
      parsed = JSON.parse(ta.value.trim());
    } catch (err) {
      errEl.textContent = 'รูปแบบ JSON ไม่ถูกต้อง: ' + err.message;
      errEl.classList.remove('hidden');
      return;
    }
    const items = Array.isArray(parsed) ? parsed : [parsed];
    if (!items.length) {
      errEl.textContent = 'ไม่พบรายการเกณฑ์ใน JSON';
      errEl.classList.remove('hidden');
      return;
    }
    const saved = [];
    for (let i = 0; i < items.length; i++) {
      const res = upsertCustomCriteria(items[i], { preserveId: true });
      if (!res.ok) {
        errEl.textContent = `รายการที่ ${i + 1}: ${res.error}`;
        errEl.classList.remove('hidden');
        return;
      }
      saved.push(res.data);
    }
    closeModal();
    toast(`นำเข้าเกณฑ์สำเร็จ ${saved.length} ชุด`);
    if (onImported) onImported(saved);
  });
}

export function renderCriteriaBuilder(container, modeParam, navigate) {
  // modeParam: 'new' | 'edit:<id>' | 'clone:<id>'
  let isEdit = false;
  let draft = blankDraft();
  let pageHeading = 'เพิ่มเกณฑ์การวินิจฉัย / จำแนกโรคใหม่';

  if (modeParam && modeParam.startsWith('edit:')) {
    const id = modeParam.slice(5);
    const existing = getCriteriaById(id);
    if (existing && existing.isCustom) {
      isEdit = true;
      draft = fromExisting(existing, false);
      pageHeading = `แก้ไขเกณฑ์: ${existing.shortTitle}`;
    } else {
      toast('ไม่พบเกณฑ์แบบ Custom ที่ต้องการแก้ไข');
      navigate('criteria');
      return;
    }
  } else if (modeParam && modeParam.startsWith('clone:')) {
    const id = modeParam.slice(6);
    const src = getCriteriaById(id);
    if (src) {
      draft = fromExisting(src, true);
      pageHeading = `สร้างจากแม่แบบ: ${src.shortTitle}`;
    }
  }

  const catOptions = CRITERIA_CATEGORIES.filter(c => c.id !== 'all');

  function updateSidebarStats() {
    const maxScore = computeSuggestedMax(draft);
    const elMax = container.querySelector('#bld-stat-max');
    const elDom = container.querySelector('#bld-stat-doms');
    const elOpt = container.querySelector('#bld-stat-opts');
    const elThr = container.querySelector('#bld-stat-thr');
    if (elMax) elMax.textContent = maxScore;
    if (elDom) elDom.textContent = draft.domains.length;
    if (elOpt) elOpt.textContent = draft.domains.reduce((s, d) => s + d.options.length, 0);
    if (elThr) elThr.textContent = `≥ ${draft.threshold}`;
  }

  function render() {
    const suggestedMax = computeSuggestedMax(draft);
    container.innerHTML = `
      <div class="back-row">
        <button class="btn btn-ghost" id="bld-back">${ICONS.back} กลับไปหน้ารายการเกณฑ์</button>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button class="btn btn-secondary btn-sm" id="bld-import-json">Import JSON</button>
        </div>
      </div>

      <div class="page-header" style="margin-bottom:16px;">
        <div>
          <span class="badge badge-primary" style="margin-bottom:6px;">Criteria Builder</span>
          <h1 class="page-title">${esc(pageHeading)}</h1>
          <p class="page-subtitle">บันทึกในเบราว์เซอร์ (ใช้งานได้ทันที) หรือ Export JSON ไปใส่ใน <code>data/custom_criteria.json</code> บน GitHub เพื่อให้ทุกคนเห็นถาวร</p>
        </div>
      </div>

      <div class="workspace-grid">
        <div class="builder-main">
          <!-- Basic Metadata -->
          <div class="card" style="margin-bottom:14px;">
            <h3 class="builder-section-title">1. ข้อมูลพื้นฐานของเกณฑ์</h3>
            <div class="grid-2" style="gap:12px;">
              <div class="calc-field" style="grid-column:1 / -1;">
                <label class="calc-label" for="bld-title">ชื่อเต็มของเกณฑ์ (Title) *</label>
                <input type="text" class="inline-input builder-input" id="bld-title" value="${esc(draft.title)}" placeholder="เช่น Giant Cell Arteritis — 2027 ACR/EULAR Classification Criteria" />
              </div>
              <div class="calc-field">
                <label class="calc-label" for="bld-short">ชื่อย่อ (Short Title)</label>
                <input type="text" class="inline-input builder-input" id="bld-short" value="${esc(draft.shortTitle)}" placeholder="เช่น GCA (2027 ACR/EULAR)" />
              </div>
              <div class="calc-field">
                <label class="calc-label" for="bld-disease">ชื่อโรค (Disease)</label>
                <input type="text" class="inline-input builder-input" id="bld-disease" value="${esc(draft.disease)}" placeholder="เช่น Giant Cell Arteritis" />
              </div>
              <div class="calc-field">
                <label class="calc-label" for="bld-cat">หมวดหมู่</label>
                <select class="inline-select builder-input" id="bld-cat">
                  ${catOptions.map(c => `<option value="${c.id}" ${draft.category === c.id ? 'selected' : ''}>${esc(c.label)}</option>`).join('')}
                </select>
              </div>
              <div class="calc-field">
                <label class="calc-label" for="bld-type">ประเภทเกณฑ์</label>
                <select class="inline-select builder-input" id="bld-type">
                  <option value="classification" ${draft.type === 'classification' ? 'selected' : ''}>Classification Criteria</option>
                  <option value="diagnostic" ${draft.type === 'diagnostic' ? 'selected' : ''}>Diagnostic Criteria</option>
                </select>
              </div>
              <div class="calc-field">
                <label class="calc-label" for="bld-year">ปีที่ตีพิมพ์</label>
                <input type="number" class="inline-input builder-input" id="bld-year" min="1900" max="2100" value="${esc(draft.year)}" />
              </div>
              <div class="calc-field">
                <label class="calc-label" for="bld-threshold">คะแนนผ่านเกณฑ์ (Threshold ≥)</label>
                <input type="number" class="inline-input builder-input" id="bld-threshold" step="0.5" value="${esc(draft.threshold)}" />
              </div>
              <div class="calc-field">
                <label class="calc-label" for="bld-max">คะแนนเต็ม (Max Score — ว่างไว้ = คำนวณอัตโนมัติ: ${suggestedMax})</label>
                <input type="number" class="inline-input builder-input" id="bld-max" min="0" step="0.5" value="${esc(draft.maxScore)}" placeholder="${suggestedMax}" />
              </div>
              <div class="calc-field">
                <label class="calc-label" for="bld-id">ID อ้างอิง (ไม่บังคับ)</label>
                <input type="text" class="inline-input builder-input" id="bld-id" value="${esc(draft.id)}" placeholder="auto-generated-from-title" ${isEdit ? 'disabled' : ''} />
              </div>
              <div class="calc-field" style="grid-column:1 / -1;">
                <label class="calc-label" for="bld-summary">สรุปย่อสำหรับแสดงบนการ์ด</label>
                <input type="text" class="inline-input builder-input" id="bld-summary" value="${esc(draft.summary)}" placeholder="สรุปเงื่อนไขสำคัญและจุดตัดคะแนน" />
              </div>
              <label style="grid-column:1 / -1;display:flex;align-items:center;gap:8px;font-size:13px;cursor:pointer;">
                <input type="checkbox" id="bld-req-clin" ${draft.requireClinicalDomain ? 'checked' : ''} style="accent-color:var(--primary);" />
                บังคับต้องมีอย่างน้อย 1 คะแนนในหมวด <strong>Clinical</strong> (คล้ายเกณฑ์ SLE 2019)
              </label>
            </div>
          </div>

          <!-- Optional Gates -->
          <div class="card" style="margin-bottom:14px;">
            <h3 class="builder-section-title">2. เงื่อนไขพิเศษ (ไม่บังคับ)</h3>

            <label class="builder-toggle-row">
              <input type="checkbox" id="bld-has-entry" ${draft.hasEntryGate ? 'checked' : ''} />
              <strong>Entry Criterion (เงื่อนไขเริ่มต้นที่ต้องผ่านก่อน)</strong>
            </label>
            ${draft.hasEntryGate ? `
              <div class="builder-subpanel">
                <input type="text" class="inline-input builder-input" id="bld-entry-label" value="${esc(draft.entryGate.label)}" placeholder="เช่น ต้องมีข้ออักเสบ ≥1 ข้อ หรือ ANA ≥1:80" />
                <input type="text" class="inline-input builder-input" id="bld-entry-desc" value="${esc(draft.entryGate.desc)}" placeholder="คำอธิบายเพิ่มเติม (ไม่บังคับ)" />
              </div>
            ` : ''}

            <label class="builder-toggle-row" style="margin-top:10px;">
              <input type="checkbox" id="bld-has-suff" ${draft.hasSufficiency ? 'checked' : ''} />
              <strong>Sufficient Criterion (ข้อเดียวผ่านเกณฑ์ทันที)</strong>
            </label>
            ${draft.hasSufficiency ? `
              <div class="builder-subpanel">
                <input type="text" class="inline-input builder-input" id="bld-suff-label" value="${esc(draft.sufficiency.label)}" placeholder="เช่น พบ MSU crystals ในน้ำไขข้อ" />
                <input type="text" class="inline-input builder-input" id="bld-suff-desc" value="${esc(draft.sufficiency.desc)}" placeholder="คำอธิบายเพิ่มเติม (ไม่บังคับ)" />
              </div>
            ` : ''}

            <div style="margin-top:14px;">
              <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
                <strong style="font-size:13.5px;">Exclusion Criteria (เกณฑ์คัดออก)</strong>
                <button type="button" class="btn btn-secondary btn-sm" id="bld-add-excl">+ เพิ่มเกณฑ์คัดออก</button>
              </div>
              ${draft.exclusions.length === 0 ? `<div style="font-size:12.5px;color:var(--text-muted);">ยังไม่มี exclusion criteria</div>` : ''}
              ${draft.exclusions.map((ex, i) => `
                <div class="builder-excl-row">
                  <input type="text" class="inline-input builder-input" data-excl-idx="${i}" value="${esc(ex)}" placeholder="ระบุเงื่อนไขคัดออก..." />
                  <button type="button" class="btn btn-danger-ghost btn-sm" data-del-excl="${i}" aria-label="Remove">ลบ</button>
                </div>
              `).join('')}
            </div>
          </div>

          <!-- Domains Editor -->
          <div style="display:flex;justify-content:space-between;align-items:center;margin:18px 0 10px;">
            <h3 style="margin:0;font-size:16px;">3. หมวดคะแนนและตัวเลือก (Domains &amp; Items)</h3>
            <button type="button" class="btn btn-primary btn-sm" id="bld-add-domain">+ เพิ่ม Domain</button>
          </div>

          ${draft.domains.map((dom, di) => `
            <div class="domain-card" data-dom-card="${di}">
              <div class="domain-head" style="flex-wrap:wrap;gap:8px;">
                <span class="badge badge-neutral">Domain ${di + 1}</span>
                <div style="display:flex;gap:4px;margin-left:auto;">
                  <button type="button" class="btn btn-ghost btn-sm" data-dom-up="${di}" ${di === 0 ? 'disabled' : ''}>↑</button>
                  <button type="button" class="btn btn-ghost btn-sm" data-dom-down="${di}" ${di === draft.domains.length - 1 ? 'disabled' : ''}>↓</button>
                  <button type="button" class="btn btn-danger-ghost btn-sm" data-dom-del="${di}" ${draft.domains.length <= 1 ? 'disabled' : ''}>ลบ</button>
                </div>
              </div>
              <div style="padding:14px 16px;">
                <div class="grid-2" style="gap:10px;margin-bottom:12px;">
                  <input type="text" class="inline-input builder-input" data-d-field="title" data-di="${di}" value="${esc(dom.title)}" placeholder="ชื่อ Domain เช่น Clinical Criteria" />
                  <input type="text" class="inline-input builder-input" data-d-field="hint" data-di="${di}" value="${esc(dom.hint)}" placeholder="คำแนะนำสั้นๆ เช่น นับเฉพาะข้อสูงสุด" />
                  <select class="inline-select builder-input" data-d-field="mode" data-di="${di}">
                    <option value="checkbox" ${dom.mode === 'checkbox' ? 'selected' : ''}>เลือกได้หลายข้อ (Checkbox — บวกรวม)</option>
                    <option value="radio" ${dom.mode === 'radio' ? 'selected' : ''}>เลือกได้ข้อเดียว (Radio — สูงสุดเท่านั้น)</option>
                  </select>
                  <select class="inline-select builder-input" data-d-field="group" data-di="${di}">
                    <option value="" ${!dom.group ? 'selected' : ''}>Group: ทั่วไป</option>
                    <option value="clinical" ${dom.group === 'clinical' ? 'selected' : ''}>Group: Clinical</option>
                    <option value="immunologic" ${dom.group === 'immunologic' ? 'selected' : ''}>Group: Immunologic / Lab</option>
                  </select>
                </div>

                <div class="builder-options-wrap">
                  ${dom.options.map((opt, oi) => `
                    <div class="builder-opt-row">
                      <input type="text" class="inline-input builder-input" data-o-field="label" data-di="${di}" data-oi="${oi}" value="${esc(opt.label)}" placeholder="ชื่อรายการเกณฑ์" />
                      <input type="text" class="inline-input builder-input" data-o-field="desc" data-di="${di}" data-oi="${oi}" value="${esc(opt.desc)}" placeholder="คำอธิบาย/cut-off (ไม่บังคับ)" />
                      <input type="number" class="inline-input builder-weight" step="0.5" data-o-field="weight" data-di="${di}" data-oi="${oi}" value="${esc(opt.weight)}" title="คะแนน (ใส่ค่าติดลบได้)" />
                      <button type="button" class="btn btn-danger-ghost btn-sm" data-opt-del="${di}:${oi}" ${dom.options.length <= 1 ? 'disabled' : ''}>✕</button>
                    </div>
                  `).join('')}
                </div>
                <button type="button" class="btn btn-secondary btn-sm" style="margin-top:8px;" data-opt-add="${di}">+ เพิ่มตัวเลือก</button>
              </div>
            </div>
          `).join('')}

          <!-- Pearl & Reference -->
          <div class="card" style="margin-top:14px;">
            <h3 class="builder-section-title">4. Clinical Pearl &amp; แหล่งอ้างอิง</h3>
            <div class="calc-field">
              <label class="calc-label" for="bld-pearl">Clinical Pearl / ข้อควรระวัง</label>
              <textarea class="inline-input builder-textarea" id="bld-pearl" rows="2" placeholder="เช่น ข้อควรระวังในการแปลผลหรือโรคที่ต้องแยกออก">${esc(draft.pearl)}</textarea>
            </div>
            <div class="grid-2" style="gap:10px;">
              <div class="calc-field">
                <label class="calc-label" for="bld-ref-text">Reference Citation</label>
                <input type="text" class="inline-input builder-input" id="bld-ref-text" value="${esc(draft.reference.text)}" placeholder="Author et al. Ann Rheum Dis. 2027;..." />
              </div>
              <div class="calc-field">
                <label class="calc-label" for="bld-ref-url">Source URL / DOI</label>
                <input type="text" class="inline-input builder-input" id="bld-ref-url" value="${esc(draft.reference.url)}" placeholder="https://doi.org/... หรือ https://pubmed..." />
              </div>
            </div>
          </div>
        </div>

        <aside class="result-panel">
          <div class="card" style="padding:16px;">
            <div style="font-size:12px;font-weight:700;text-transform:uppercase;color:var(--text-muted);margin-bottom:10px;">สรุปโครงสร้างเกณฑ์</div>
            <div class="sub-scores-grid">
              <div class="sub-score-tile"><div class="sub-score-name">Domains</div><div class="sub-score-val" id="bld-stat-doms">${draft.domains.length}</div></div>
              <div class="sub-score-tile"><div class="sub-score-name">Items</div><div class="sub-score-val" id="bld-stat-opts">${draft.domains.reduce((s, d) => s + d.options.length, 0)}</div></div>
              <div class="sub-score-tile"><div class="sub-score-name">Threshold</div><div class="sub-score-val" id="bld-stat-thr">≥ ${esc(draft.threshold)}</div></div>
              <div class="sub-score-tile"><div class="sub-score-name">Max (Auto)</div><div class="sub-score-val" id="bld-stat-max">${suggestedMax}</div></div>
            </div>
          </div>

          <div style="display:flex;flex-direction:column;gap:8px;">
            <button type="button" class="btn btn-primary" id="bld-save">${ICONS.save} บันทึกและเปิดใช้งาน</button>
            <button type="button" class="btn btn-secondary" id="bld-export-json">ดาวน์โหลด JSON</button>
            <button type="button" class="btn btn-secondary" id="bld-copy-json">${ICONS.copy} คัดลอก JSON สำหรับ GitHub</button>
            <button type="button" class="btn btn-ghost" id="bld-cancel">ยกเลิก</button>
          </div>

          <div class="callout callout-info" style="margin:0;font-size:12.5px;">
            <span class="callout-icon">💡</span>
            <div>
              <strong>แชร์ให้ทุกคนบน GitHub Pages:</strong><br/>
              กด "คัดลอก JSON" แล้วนำไปวางในไฟล์ <code>data/custom_criteria.json</code> ใน repo ของคุณ → push ขึ้น GitHub
            </div>
          </div>
        </aside>
      </div>
    `;

    bindEvents();
  }

  function bindEvents() {
    container.querySelector('#bld-back')?.addEventListener('click', () => navigate('criteria'));
    container.querySelector('#bld-cancel')?.addEventListener('click', () => navigate('criteria'));
    container.querySelector('#bld-import-json')?.addEventListener('click', () => {
      openImportCriteriaModal((saved) => {
        if (saved.length === 1) navigate('criteria', saved[0].id);
        else navigate('criteria');
      });
    });

    const bindInput = (sel, fn) => {
      const el = container.querySelector(sel);
      if (el) el.addEventListener('input', e => fn(e.target.value));
    };
    bindInput('#bld-title', v => { draft.title = v; });
    bindInput('#bld-short', v => { draft.shortTitle = v; });
    bindInput('#bld-disease', v => { draft.disease = v; });
    bindInput('#bld-id', v => { draft.id = v; });
    bindInput('#bld-year', v => { draft.year = v; });
    bindInput('#bld-threshold', v => { draft.threshold = v; updateSidebarStats(); });
    bindInput('#bld-max', v => { draft.maxScore = v; });
    bindInput('#bld-summary', v => { draft.summary = v; });
    bindInput('#bld-entry-label', v => { draft.entryGate.label = v; });
    bindInput('#bld-entry-desc', v => { draft.entryGate.desc = v; });
    bindInput('#bld-suff-label', v => { draft.sufficiency.label = v; });
    bindInput('#bld-suff-desc', v => { draft.sufficiency.desc = v; });
    bindInput('#bld-pearl', v => { draft.pearl = v; });
    bindInput('#bld-ref-text', v => { draft.reference.text = v; });
    bindInput('#bld-ref-url', v => { draft.reference.url = v; });

    container.querySelector('#bld-cat')?.addEventListener('change', e => { draft.category = e.target.value; });
    container.querySelector('#bld-type')?.addEventListener('change', e => { draft.type = e.target.value; });
    container.querySelector('#bld-req-clin')?.addEventListener('change', e => { draft.requireClinicalDomain = e.target.checked; });
    container.querySelector('#bld-has-entry')?.addEventListener('change', e => { draft.hasEntryGate = e.target.checked; render(); });
    container.querySelector('#bld-has-suff')?.addEventListener('change', e => { draft.hasSufficiency = e.target.checked; render(); });

    container.querySelector('#bld-add-excl')?.addEventListener('click', () => {
      draft.exclusions.push('');
      render();
    });
    container.querySelectorAll('[data-excl-idx]').forEach(inp => {
      inp.addEventListener('input', e => { draft.exclusions[Number(inp.dataset.exclIdx)] = e.target.value; });
    });
    container.querySelectorAll('[data-del-excl]').forEach(btn => {
      btn.addEventListener('click', () => { draft.exclusions.splice(Number(btn.dataset.delExcl), 1); render(); });
    });

    container.querySelector('#bld-add-domain')?.addEventListener('click', () => {
      const n = draft.domains.length + 1;
      const uid = 'd' + n + '_' + Math.random().toString(36).slice(2, 5);
      draft.domains.push({
        id: uid,
        title: `Domain ${n}`,
        hint: '',
        mode: 'checkbox',
        group: '',
        options: [{ id: `${uid}_o1`, label: '', desc: '', weight: 1 }],
      });
      render();
    });

    container.querySelectorAll('[data-dom-del]').forEach(btn => btn.addEventListener('click', () => {
      draft.domains.splice(Number(btn.dataset.domDel), 1);
      render();
    }));
    container.querySelectorAll('[data-dom-up]').forEach(btn => btn.addEventListener('click', () => {
      const i = Number(btn.dataset.domUp);
      if (i > 0) {
        [draft.domains[i - 1], draft.domains[i]] = [draft.domains[i], draft.domains[i - 1]];
        render();
      }
    }));
    container.querySelectorAll('[data-dom-down]').forEach(btn => btn.addEventListener('click', () => {
      const i = Number(btn.dataset.domDown);
      if (i < draft.domains.length - 1) {
        [draft.domains[i + 1], draft.domains[i]] = [draft.domains[i], draft.domains[i + 1]];
        render();
      }
    }));

    container.querySelectorAll('[data-d-field]').forEach(el => {
      const di = Number(el.dataset.di);
      const field = el.dataset.dField;
      const ev = el.tagName === 'SELECT' ? 'change' : 'input';
      el.addEventListener(ev, e => {
        draft.domains[di][field] = e.target.value;
        if (field === 'mode') updateSidebarStats();
      });
    });

    container.querySelectorAll('[data-o-field]').forEach(el => {
      const di = Number(el.dataset.di);
      const oi = Number(el.dataset.oi);
      const field = el.dataset.oField;
      el.addEventListener('input', e => {
        draft.domains[di].options[oi][field] = field === 'weight' ? e.target.value : e.target.value;
        if (field === 'weight') updateSidebarStats();
      });
    });

    container.querySelectorAll('[data-opt-add]').forEach(btn => btn.addEventListener('click', () => {
      const di = Number(btn.dataset.optAdd);
      const d = draft.domains[di];
      const oi = d.options.length + 1;
      d.options.push({
        id: `${d.id}_o${oi}_${Math.random().toString(36).slice(2, 5)}`,
        label: '',
        desc: '',
        weight: 1,
      });
      render();
    }));

    container.querySelectorAll('[data-opt-del]').forEach(btn => btn.addEventListener('click', () => {
      const [di, oi] = btn.dataset.optDel.split(':').map(Number);
      draft.domains[di].options.splice(oi, 1);
      render();
    }));

    container.querySelector('#bld-save')?.addEventListener('click', () => {
      const raw = buildRawFromDraft(draft, isEdit);
      const res = upsertCustomCriteria(raw, { preserveId: isEdit || Boolean(draft.id.trim()) });
      if (!res.ok) {
        toast('⚠️ ' + res.error);
        return;
      }
      toast(isEdit ? 'อัปเดตเกณฑ์เรียบร้อยแล้ว' : 'เพิ่มเกณฑ์ใหม่เรียบร้อยแล้ว');
      navigate('criteria', res.data.id);
    });

    container.querySelector('#bld-export-json')?.addEventListener('click', () => {
      const check = validateCriteriaObject(buildRawFromDraft(draft, isEdit), { preserveId: true });
      if (!check.ok) {
        toast('⚠️ ' + check.error);
        return;
      }
      downloadJSONFile(`${check.data.id}.json`, criteriaToExportObject(check.data));
      toast('ดาวน์โหลดไฟล์ JSON แล้ว');
    });

    container.querySelector('#bld-copy-json')?.addEventListener('click', () => {
      const check = validateCriteriaObject(buildRawFromDraft(draft, isEdit), { preserveId: true });
      if (!check.ok) {
        toast('⚠️ ' + check.error);
        return;
      }
      copyText(JSON.stringify(criteriaToExportObject(check.data), null, 2), 'คัดลอก JSON พร้อมวางลง GitHub แล้ว');
    });
  }

  render();
}
