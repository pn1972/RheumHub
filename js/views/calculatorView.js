import {
  CALC_CATEGORIES, CALCULATOR_LIST, JOINTS_28,
  SLEDAI_ITEMS, BVAS_SYSTEMS, ESSDAI_DOMAINS, MRSS_SITES,
  HAQ_CATEGORIES, SDI_SYSTEMS, VDI_SYSTEMS, STEROIDS, LLDAS_DORIS_ITEMS,
  SFI_MILD_MOD_ITEMS, SFI_SEVERE_ITEMS, BILAG_SYSTEMS, BILAG_GRADES,
  FFS_ITEMS, HSCORE_FIELDS,
  calcDAS28, interpretDAS28, interpretCDAI, interpretSDAI,
  interpretASDAS, interpretDAPSA, interpretSLEDAI, calcCKDEPI2021,
  calcPASDAS, interpretPASDAS, hscoreProbability
} from '../data/calculators.js';
import { esc, store, copyText, toast, openModal, ICONS } from '../utils.js';

let activeCategory = 'all';
let searchQuery = '';
let calcState = {};

export function renderCalculatorList(container, navigate) {
  const q = searchQuery.trim().toLowerCase();
  const filtered = CALCULATOR_LIST.filter(c => {
    if (activeCategory !== 'all' && c.category !== activeCategory) return false;
    if (!q) return true;
    return (c.title + ' ' + c.disease + ' ' + c.summary + ' ' + c.category).toLowerCase().includes(q);
  });

  container.innerHTML = `
    <div class="page-header">
      <div>
        <h1 class="page-title">เครื่องคำนวณทางรูมาโตโลยี</h1>
        <p class="page-subtitle">Disease Activity, Severity &amp; Function, Organ Damage และ Bedside Clinical Tools (${CALCULATOR_LIST.length} เครื่องมือ)</p>
      </div>
      <input type="search" class="inline-input" id="calc-filter-input" placeholder="ค้นหาสูตร เช่น DAS28, SLEDAI, SDI, mRSS..." value="${esc(searchQuery)}" style="min-width:240px;" />
    </div>

    <div class="filter-bar">
      ${CALC_CATEGORIES.map(cat => `
        <button class="chip ${activeCategory === cat.id ? 'active' : ''}" data-cat="${cat.id}">${esc(cat.label)}</button>
      `).join('')}
    </div>

    ${filtered.length === 0 ? `
      <div class="empty-state">
        <h4>ไม่พบเครื่องคำนวณที่ตรงกับคำค้น</h4>
        <p>ลองล้างคำค้นหรือเลือกหมวดหมู่ "ทั้งหมด"</p>
      </div>
    ` : `
      <div class="grid-3">
        ${filtered.map(c => {
          const pinned = store.isPinned('calc:' + c.id);
          const catColor = c.category === 'activity' ? 'badge-primary' : c.category === 'severity' ? 'badge-teal' : c.category === 'damage' ? 'badge-red' : 'badge-purple';
          const catName = CALC_CATEGORIES.find(x => x.id === c.category)?.label || c.category;
          return `
            <article class="card card-interactive tool-card" data-open-calc="${c.id}">
              <div class="tool-card-top">
                <h3 class="tool-card-title">${esc(c.title)}</h3>
                <button class="pin-btn ${pinned ? 'pinned' : ''}" data-pin="calc:${c.id}" title="${pinned ? 'เลิกปักหมุด' : 'ปักหมุด'}">${pinned ? ICONS.pinFilled : ICONS.pin}</button>
              </div>
              <p class="tool-card-sub">${esc(c.summary)}</p>
              <div class="tool-card-meta">
                <span class="badge ${catColor}">${esc(catName)}</span>
                <span class="badge badge-neutral">${esc(c.disease)}</span>
                ${c.badge ? `<span class="badge badge-amber">${esc(c.badge)}</span>` : ''}
              </div>
            </article>
          `;
        }).join('')}
      </div>
    `}
  `;

  container.querySelector('#calc-filter-input')?.addEventListener('input', e => {
    searchQuery = e.target.value;
    renderCalculatorList(container, navigate);
    const inp = container.querySelector('#calc-filter-input');
    inp.focus();
    inp.setSelectionRange(inp.value.length, inp.value.length);
  });

  container.querySelectorAll('[data-cat]').forEach(btn => {
    btn.addEventListener('click', () => {
      activeCategory = btn.dataset.cat;
      renderCalculatorList(container, navigate);
    });
  });

  container.querySelectorAll('[data-pin]').forEach(btn => {
    btn.addEventListener('click', e => {
      e.stopPropagation();
      const nowPinned = store.togglePin(btn.dataset.pin);
      btn.classList.toggle('pinned', nowPinned);
      btn.innerHTML = nowPinned ? ICONS.pinFilled : ICONS.pin;
      toast(nowPinned ? 'ปักหมุดไว้ที่หน้าแรกแล้ว' : 'นำออกจากที่ปักหมุดแล้ว');
    });
  });

  container.querySelectorAll('[data-open-calc]').forEach(card => {
    card.addEventListener('click', () => navigate('calculators', card.dataset.openCalc));
  });
}

function getFieldSliderHtml({ id, label, sub, value, min, max, step = 1, unit, unitSelect }) {
  return `
    <div class="calc-field">
      <div class="calc-field-head">
        <label class="calc-label" for="${id}">${esc(label)}</label>
        ${sub ? `<span class="calc-label-sub">${esc(sub)}</span>` : ''}
      </div>
      <div class="calc-input-row">
        <input type="range" id="${id}_r" min="${min}" max="${max}" step="${step}" value="${value}" data-sync="${id}" />
        <div class="calc-num-wrap">
          <input type="number" id="${id}" min="${min}" max="${max * 5}" step="${step}" value="${value}" data-sync-num="${id}" />
          ${unitSelect ? `
            <select class="unit-select" id="${unitSelect.id}">
              ${unitSelect.options.map(o => `<option value="${o.v}" ${o.v === unitSelect.val ? 'selected' : ''}>${o.l}</option>`).join('')}
            </select>
          ` : unit ? `<span class="calc-unit">${esc(unit)}</span>` : ''}
        </div>
      </div>
    </div>
  `;
}

function openJointMapModal(jointState, onApply) {
  const localT = new Set(jointState.tender);
  const localS = new Set(jointState.swollen);
  const body = `
    <div class="callout callout-info" style="margin-bottom:12px;">
      <span class="callout-icon">🦴</span>
      <div>กดปุ่ม <strong>T</strong> (Tender / กดเจ็บ) หรือ <strong>S</strong> (Swollen / บวม) ในแต่ละข้อ — นับรวม 28 ข้อตามมาตรฐาน</div>
    </div>
    <div style="display:flex;gap:14px;margin-bottom:12px;font-weight:700;">
      <span>TJC28: <span id="jm-tjc" style="color:var(--amber);">${localT.size}</span></span>
      <span>SJC28: <span id="jm-sjc" style="color:var(--red);">${localS.size}</span></span>
    </div>
    <div class="joint-map-grid">
      ${JOINTS_28.map(g => `
        <div class="joint-group">
          <div class="joint-group-title">${esc(g.group)}</div>
          ${g.items.map(j => `
            <div class="joint-row">
              <span>${esc(j)}</span>
              <div class="joint-toggles">
                <button type="button" class="joint-chip ${localT.has(j) ? 'active-t' : ''}" data-jt="${esc(j)}">T</button>
                <button type="button" class="joint-chip ${localS.has(j) ? 'active-s' : ''}" data-js="${esc(j)}">S</button>
              </div>
            </div>
          `).join('')}
        </div>
      `).join('')}
    </div>
  `;
  const foot = `
    <button class="btn btn-ghost btn-sm" id="jm-clear">ล้างทั้งหมด</button>
    <button class="btn btn-primary btn-sm" id="jm-apply">ใช้จำนวนข้อนี้</button>
  `;
  openModal('Interactive 28-Joint Count Map', body, foot);
  const modalBody = document.getElementById('detail-modal-body');
  const upd = () => {
    document.getElementById('jm-tjc').textContent = localT.size;
    document.getElementById('jm-sjc').textContent = localS.size;
  };
  modalBody.querySelectorAll('[data-jt]').forEach(b => b.addEventListener('click', () => {
    const j = b.dataset.jt;
    if (localT.has(j)) localT.delete(j); else localT.add(j);
    b.classList.toggle('active-t', localT.has(j));
    upd();
  }));
  modalBody.querySelectorAll('[data-js]').forEach(b => b.addEventListener('click', () => {
    const j = b.dataset.js;
    if (localS.has(j)) localS.delete(j); else localS.add(j);
    b.classList.toggle('active-s', localS.has(j));
    upd();
  }));
  document.getElementById('jm-clear').addEventListener('click', () => {
    localT.clear(); localS.clear();
    modalBody.querySelectorAll('.joint-chip').forEach(c => c.classList.remove('active-t', 'active-s'));
    upd();
  });
  document.getElementById('jm-apply').addEventListener('click', () => {
    jointState.tender = localT;
    jointState.swollen = localS;
    onApply(localT.size, localS.size);
    document.getElementById('detail-modal').classList.add('hidden');
  });
}

function defaultStateFor(id) {
  const map = {
    das28: { tjc: 4, sjc: 2, gh: 40, esr: 28, crp: 10, crpUnit: 'mg/L', jointMap: { tender: new Set(), swollen: new Set() } },
    'cdai-sdai': { tjc: 4, sjc: 2, ptga: 4, phga: 3.5, crp: 1.0, crpUnit: 'mg/dL', jointMap: { tender: new Set(), swollen: new Set() } },
    basdai: { q1: 5, q2: 5, q3: 4, q4: 3, q5: 4, q6: 4 },
    asdas: { back: 5, stiff: 4, ptga: 5, per: 3, crp: 10, crpUnit: 'mg/L', floorCrp: true, esr: 24 },
    dapsa: { tjc: 4, sjc: 2, pain: 4, ptga: 4, crp: 0.8, crpUnit: 'mg/dL' },
    'sledai-2k': { selected: new Set() },
    'bvas-v3': { selected: new Set(), persistentMode: false },
    essdai: { levels: {} },
    mrss: { scores: Array(MRSS_SITES.length).fill(0) },
    'haq-di': { scores: {}, devices: {} },
    pasi: {
      head: { e: 0, i: 0, d: 0, a: 0 },
      arms: { e: 0, i: 0, d: 0, a: 0 },
      trunk: { e: 0, i: 0, d: 0, a: 0 },
      legs: { e: 0, i: 0, d: 0, a: 0 },
    },
    'egfr-gout': { age: 58, sex: 'male', scr: 1.2, tophi: false, frequentFlare: false, ckd: false, urolith: false },
    sdi: { selected: new Set() },
    vdi: { selected: new Set() },
    'steroid-conv': { fromId: 'prednisolone', dose: 15, days: 30, targetId: 'methylpred' },
    'sle-lldas': { selected: new Set() },
    'sle-sfi': { prevSledai: 4, curSledai: 8, prevPga: 0.5, curPga: 1.5, selected: new Set() },
    'bilag-2004': { grades: Object.fromEntries(BILAG_SYSTEMS.map(s => [s.id, 'D'])) },
    pasdas: { ptgaMm: 45, phgaMm: 40, sf36Pcs: 40, sjc66: 3, tjc68: 5, lei: 1, dactylitis: 1, crp: 8, crpUnit: 'mg/L' },
    'psa-mda': { tjc: 1, sjc: 1, pasi: 1, bsa: 2, painMm: 15, ptgaMm: 18, haq: 0.5, lei: 1 },
    'ffs-2009': { selected: new Set() },
    hscore: { vals: Object.fromEntries(HSCORE_FIELDS.map(f => [f.id, 0])) },
  };
  return map[id] || {};
}

export function renderCalculatorDetail(container, calcId, navigate) {
  const calc = CALCULATOR_LIST.find(c => c.id === calcId);
  if (!calc) {
    renderCalculatorList(container, navigate);
    return;
  }
  if (!calcState[calcId]) calcState[calcId] = defaultStateFor(calcId);
  const st = calcState[calcId];
  const pinned = store.isPinned('calc:' + calc.id);

  let lastResult = { score: '—', unit: '', status: 'neutral', verdict: '—', detail: '', note: '', subHtml: '', pct: 0 };

  function renderBodyHtml() {
    switch (calc.id) {
      case 'das28':
        return `
          <div class="card">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;flex-wrap:wrap;gap:8px;">
              <h3 style="margin:0;font-size:15px;">ข้อมูลการตรวจร่างกายและผลเลือด</h3>
              <button class="btn btn-secondary btn-sm" id="btn-open-joint-map">🦴 เลือกจากแผนผัง 28 ข้อ</button>
            </div>
            ${getFieldSliderHtml({ id: 'f_tjc', label: 'TJC28 (Tender Joint Count)', sub: 'จำนวนข้อกดเจ็บ 0–28', value: st.tjc, min: 0, max: 28, unit: 'ข้อ' })}
            ${getFieldSliderHtml({ id: 'f_sjc', label: 'SJC28 (Swollen Joint Count)', sub: 'จำนวนข้อบวม 0–28', value: st.sjc, min: 0, max: 28, unit: 'ข้อ' })}
            ${getFieldSliderHtml({ id: 'f_gh', label: 'PtGA / GH (Global Health VAS)', sub: '0 = ดีที่สุด, 100 = แย่ที่สุด', value: st.gh, min: 0, max: 100, unit: 'mm' })}
            ${getFieldSliderHtml({ id: 'f_esr', label: 'ESR', sub: 'เว้น 0 ได้หากไม่ต้องการคำนวณ ESR', value: st.esr, min: 0, max: 140, unit: 'mm/hr' })}
            ${getFieldSliderHtml({ id: 'f_crp', label: 'CRP', sub: 'สลับหน่วย mg/L ↔ mg/dL ได้', value: st.crp, min: 0, max: st.crpUnit === 'mg/L' ? 120 : 12, step: st.crpUnit === 'mg/L' ? 0.5 : 0.1, unitSelect: { id: 'f_crp_unit', val: st.crpUnit, options: [{ v: 'mg/L', l: 'mg/L' }, { v: 'mg/dL', l: 'mg/dL' }] } })}
          </div>
          <div class="card" style="margin-top:14px;">
            <table class="cutoff-table">
              <thead><tr><th>ระดับกิจกรรมโรค (EULAR)</th><th>DAS28-ESR / CRP</th></tr></thead>
              <tbody>
                <tr><td><span class="badge badge-green">Remission</span></td><td class="tabular">≤ 2.6</td></tr>
                <tr><td><span class="badge badge-teal">Low Disease Activity</span></td><td class="tabular">2.6 &lt; score ≤ 3.2</td></tr>
                <tr><td><span class="badge badge-amber">Moderate Disease Activity</span></td><td class="tabular">3.2 &lt; score ≤ 5.1</td></tr>
                <tr><td><span class="badge badge-red">High Disease Activity</span></td><td class="tabular">&gt; 5.1</td></tr>
              </tbody>
            </table>
            <p style="font-size:11.5px;color:var(--text-muted);margin:8px 0 0;">หมายเหตุ: บางการศึกษาใช้ cutoff DAS28-CRP ต่ำกว่าเล็กน้อย (Remission &lt;2.4, Low &lt;2.9, Moderate ≤4.6) แต่ EULAR แนะนำใช้ ≤2.6 / ≤3.2 / ≤5.1 เพื่อความสะดวก หรือใช้ CDAI/SDAI ร่วมด้วย</p>
          </div>
        `;
      case 'cdai-sdai':
        return `
          <div class="card">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;flex-wrap:wrap;gap:8px;">
              <h3 style="margin:0;font-size:15px;">Clinical &amp; Lab Parameters</h3>
              <button class="btn btn-secondary btn-sm" id="btn-open-joint-map">🦴 เลือกจากแผนผัง 28 ข้อ</button>
            </div>
            ${getFieldSliderHtml({ id: 'f_tjc', label: 'TJC28 (Tender Joints)', value: st.tjc, min: 0, max: 28, unit: 'ข้อ' })}
            ${getFieldSliderHtml({ id: 'f_sjc', label: 'SJC28 (Swollen Joints)', value: st.sjc, min: 0, max: 28, unit: 'ข้อ' })}
            ${getFieldSliderHtml({ id: 'f_ptga', label: 'Patient Global Assessment (PtGA)', sub: '0–10 cm', value: st.ptga, min: 0, max: 10, step: 0.5, unit: 'cm' })}
            ${getFieldSliderHtml({ id: 'f_phga', label: 'Physician Global Assessment (PhGA)', sub: '0–10 cm', value: st.phga, min: 0, max: 10, step: 0.5, unit: 'cm' })}
            ${getFieldSliderHtml({ id: 'f_crp', label: 'CRP (สำหรับ SDAI & Boolean 2.0)', value: st.crp, min: 0, max: st.crpUnit === 'mg/dL' ? 12 : 120, step: st.crpUnit === 'mg/dL' ? 0.1 : 1, unitSelect: { id: 'f_crp_unit', val: st.crpUnit, options: [{ v: 'mg/dL', l: 'mg/dL' }, { v: 'mg/L', l: 'mg/L' }] } })}
          </div>
          <div class="card" style="margin-top:14px;">
            <table class="cutoff-table">
              <thead><tr><th>ระดับ</th><th>CDAI</th><th>SDAI</th></tr></thead>
              <tbody>
                <tr><td><span class="badge badge-green">Remission</span></td><td class="tabular">≤ 2.8</td><td class="tabular">≤ 3.3</td></tr>
                <tr><td><span class="badge badge-teal">Low</span></td><td class="tabular">2.9 – 10.0</td><td class="tabular">3.4 – 11.0</td></tr>
                <tr><td><span class="badge badge-amber">Moderate</span></td><td class="tabular">10.1 – 22.0</td><td class="tabular">11.1 – 26.0</td></tr>
                <tr><td><span class="badge badge-red">High</span></td><td class="tabular">&gt; 22.0</td><td class="tabular">&gt; 26.0</td></tr>
              </tbody>
            </table>
            <p style="font-size:11.5px;color:var(--text-muted);margin:8px 0 0;">Boolean 2.0 (ACR/EULAR 2022): TJC28 ≤1, SJC28 ≤1, CRP ≤1 mg/dL, PtGA ≤2 cm</p>
          </div>
        `;
      case 'basdai':
        return `
          <div class="card">
            <p style="font-size:13px;color:var(--text-secondary);margin-top:0;">ประเมินความรุนแรงเฉลี่ยในช่วง <strong>1 สัปดาห์ที่ผ่านมา</strong> (0 = ไม่มีอาการ, 10 = รุนแรงมาก)</p>
            ${getFieldSliderHtml({ id: 'q1', label: 'Q1. Fatigue / Tiredness (อ่อนเพลีย)', value: st.q1, min: 0, max: 10, step: 0.5, unit: '/10' })}
            ${getFieldSliderHtml({ id: 'q2', label: 'Q2. Spinal Pain (ปวดคอ หลัง หรือสะโพก)', value: st.q2, min: 0, max: 10, step: 0.5, unit: '/10' })}
            ${getFieldSliderHtml({ id: 'q3', label: 'Q3. Peripheral Joint Pain/Swelling (ปวด/บวมข้ออื่น)', value: st.q3, min: 0, max: 10, step: 0.5, unit: '/10' })}
            ${getFieldSliderHtml({ id: 'q4', label: 'Q4. Localized Tenderness / Enthesitis (กดเจ็บตามเอ็น)', value: st.q4, min: 0, max: 10, step: 0.5, unit: '/10' })}
            ${getFieldSliderHtml({ id: 'q5', label: 'Q5. Morning Stiffness Severity (ความรุนแรงฝืดเช้า)', value: st.q5, min: 0, max: 10, step: 0.5, unit: '/10' })}
            ${getFieldSliderHtml({ id: 'q6', label: 'Q6. Morning Stiffness Duration (0=0h, 5=1h, 10=≥2h)', value: st.q6, min: 0, max: 10, step: 0.5, unit: '/10' })}
          </div>
        `;
      case 'asdas':
        return `
          <div class="card">
            ${getFieldSliderHtml({ id: 'a_back', label: 'Back Pain (BASDAI Q2)', value: st.back, min: 0, max: 10, step: 0.5, unit: '/10' })}
            ${getFieldSliderHtml({ id: 'a_stiff', label: 'Duration of Morning Stiffness (BASDAI Q6)', value: st.stiff, min: 0, max: 10, step: 0.5, unit: '/10' })}
            ${getFieldSliderHtml({ id: 'a_ptga', label: 'Patient Global Assessment (PtGA)', value: st.ptga, min: 0, max: 10, step: 0.5, unit: '/10' })}
            ${getFieldSliderHtml({ id: 'a_per', label: 'Peripheral Pain/Swelling (BASDAI Q3)', value: st.per, min: 0, max: 10, step: 0.5, unit: '/10' })}
            ${getFieldSliderHtml({ id: 'a_crp', label: 'CRP', value: st.crp, min: 0, max: st.crpUnit === 'mg/L' ? 100 : 10, step: 0.5, unitSelect: { id: 'a_crp_unit', val: st.crpUnit, options: [{ v: 'mg/L', l: 'mg/L' }, { v: 'mg/dL', l: 'mg/dL' }] } })}
            <label style="display:flex;align-items:center;gap:8px;font-size:12.5px;color:var(--text-secondary);margin:-6px 0 14px;cursor:pointer;">
              <input type="checkbox" id="a_floor" ${st.floorCrp ? 'checked' : ''} style="accent-color:var(--primary);" /> ใช้กฎ ASAS: หาก CRP &lt;2 mg/L ให้แทนด้วย 2 mg/L
            </label>
            ${getFieldSliderHtml({ id: 'a_esr', label: 'ESR', value: st.esr, min: 0, max: 120, unit: 'mm/hr' })}
          </div>
          <div class="card" style="margin-top:14px;">
            <table class="cutoff-table">
              <thead><tr><th>ASDAS Disease Activity State</th><th>Cutoff</th></tr></thead>
              <tbody>
                <tr><td><span class="badge badge-green">Inactive Disease</span></td><td class="tabular">&lt; 1.3</td></tr>
                <tr><td><span class="badge badge-teal">Low Disease Activity</span></td><td class="tabular">1.3 – &lt; 2.1</td></tr>
                <tr><td><span class="badge badge-amber">High Disease Activity</span></td><td class="tabular">2.1 – 3.5</td></tr>
                <tr><td><span class="badge badge-red">Very High Disease Activity</span></td><td class="tabular">&gt; 3.5</td></tr>
              </tbody>
            </table>
          </div>
        `;
      case 'dapsa':
        return `
          <div class="card">
            ${getFieldSliderHtml({ id: 'd_tjc', label: 'TJC68 (Tender Joint Count 0–68)', value: st.tjc, min: 0, max: 68, unit: 'ข้อ' })}
            ${getFieldSliderHtml({ id: 'd_sjc', label: 'SJC66 (Swollen Joint Count 0–66)', value: st.sjc, min: 0, max: 66, unit: 'ข้อ' })}
            ${getFieldSliderHtml({ id: 'd_pain', label: 'Patient Pain VAS (0–10)', value: st.pain, min: 0, max: 10, step: 0.5, unit: '/10' })}
            ${getFieldSliderHtml({ id: 'd_ptga', label: 'Patient Global Assessment (0–10)', value: st.ptga, min: 0, max: 10, step: 0.5, unit: '/10' })}
            ${getFieldSliderHtml({ id: 'd_crp', label: 'CRP', value: st.crp, min: 0, max: st.crpUnit === 'mg/dL' ? 12 : 120, step: st.crpUnit === 'mg/dL' ? 0.1 : 1, unitSelect: { id: 'd_crp_unit', val: st.crpUnit, options: [{ v: 'mg/dL', l: 'mg/dL' }, { v: 'mg/L', l: 'mg/L' }] } })}
          </div>
        `;
      case 'sledai-2k':
        return `
          <div class="callout callout-info"><span class="callout-icon">🕒</span><div>เลือกเฉพาะอาการหรือผลตรวจที่ <strong>เกิดขึ้นจริงใน 10 วันที่ผ่านมา</strong> และเกิดจากโรค SLE (ไม่รวมความเสียหายถาวรหรือสาเหตุอื่น)</div></div>
          <div class="domain-card">
            <div class="domain-head"><h4 class="domain-title">SLEDAI-2K Descriptors (24 items, Max 105)</h4></div>
            <div>
              ${SLEDAI_ITEMS.map(item => {
                const checked = st.selected.has(item.id);
                return `
                  <label class="compact-check-row ${checked ? 'selected' : ''}">
                    <input type="checkbox" data-check-item="${item.id}" ${checked ? 'checked' : ''} />
                    <div class="crit-option-body">
                      <div class="crit-option-label">${esc(item.label)}</div>
                      <div class="crit-option-desc">${esc(item.desc)}</div>
                    </div>
                    <span class="crit-option-wt">+${item.weight}</span>
                  </label>
                `;
              }).join('')}
            </div>
          </div>
        `;
      case 'bvas-v3':
        return `
          <div class="callout callout-info"><span class="callout-icon">🩺</span><div>ประเมินอาการ vasculitis ที่ยัง active อยู่ในช่วง <strong>28 วันที่ผ่านมา</strong> โดยระบบจะบังคับเพดานคะแนน (system cap) ของแต่ละอวัยวะให้อัตโนมัติ (New/Worse max = 63)</div></div>
          ${BVAS_SYSTEMS.map(sys => `
            <div class="domain-card">
              <div class="domain-head">
                <h4 class="domain-title">${esc(sys.title)}</h4>
                <span class="domain-pts" data-bvas-cap="${sys.id}">0 / ${sys.maxNW}</span>
              </div>
              <div>
                ${sys.items.map(it => {
                  const checked = st.selected.has(it.id);
                  return `
                    <label class="compact-check-row ${checked ? 'selected' : ''}">
                      <input type="checkbox" data-check-item="${it.id}" ${checked ? 'checked' : ''} />
                      <div class="crit-option-body"><div class="crit-option-label">${esc(it.label)}</div></div>
                      <span class="crit-option-wt">+${it.nw}</span>
                    </label>
                  `;
                }).join('')}
              </div>
            </div>
          `).join('')}
        `;
      case 'essdai':
        return `
          <div class="card">
            <p style="font-size:13px;color:var(--text-secondary);margin-top:0;">เลือกระดับความรุนแรงของแต่ละ domain (Low activity &lt;5, Moderate 5–13, High ≥14)</p>
            ${ESSDAI_DOMAINS.map(d => `
              <div class="calc-field">
                <div class="calc-field-head">
                  <label class="calc-label">${esc(d.title)}</label>
                  <span class="calc-label-sub">Weight ×${d.weight}</span>
                </div>
                <select class="inline-select" style="width:100%;" data-essdai="${d.id}">
                  ${d.levels.map((lv, idx) => `<option value="${idx}" ${(st.levels[d.id] || 0) === idx ? 'selected' : ''}>${esc(lv)}</option>`).join('')}
                </select>
              </div>
            `).join('')}
          </div>
        `;
      case 'mrss':
        return `
          <div class="callout callout-info"><span class="callout-icon">✋</span><div>ให้คะแนนความหนาตัวของผิวหนังจากการคลำแต่ละตำแหน่ง: <strong>0</strong>=ปกติ, <strong>1</strong>=หนาเล็กน้อย, <strong>2</strong>=หนาปานกลาง (ขยับผิวได้ยาก), <strong>3</strong>=หนามาก (หยิบไม่ขึ้น/tethered)</div></div>
          <div class="mrss-grid">
            ${MRSS_SITES.map((site, idx) => `
              <div class="mrss-site">
                <div class="mrss-site-name">${idx + 1}. ${esc(site)}</div>
                <div class="seg-btns">
                  ${[0, 1, 2, 3].map(v => `
                    <button type="button" class="seg-btn ${st.scores[idx] === v ? 'active' : ''}" data-mrss="${idx}" data-val="${v}">${v}</button>
                  `).join('')}
                </div>
              </div>
            `).join('')}
          </div>
        `;
      case 'haq-di':
        return `
          <div class="callout callout-info"><span class="callout-icon">ℹ️</span><div>ให้คะแนนความลำบากสูงสุดในแต่ละหมวด (0=ไม่ลำบาก, 1=เล็กน้อย, 2=มาก, 3=ทำไม่ได้เลย) — หากใช้อุปกรณ์ช่วย/มีคนช่วย คะแนนขั้นต่ำของหมวดนั้นจะถูกปรับเป็น <strong>2</strong> อัตโนมัติ</div></div>
          <div class="domain-card">
            ${HAQ_CATEGORIES.map(cat => {
              const cur = st.scores[cat.id] ?? 0;
              const dev = !!st.devices[cat.id];
              return `
                <div class="compact-check-row" style="flex-direction:column;cursor:default;">
                  <div style="display:flex;justify-content:space-between;align-items:center;width:100%;flex-wrap:wrap;gap:8px;">
                    <div>
                      <div class="crit-option-label" style="font-weight:650;">${esc(cat.label)}</div>
                      <div class="crit-option-desc">${esc(cat.items.join(' • '))}</div>
                    </div>
                    <div class="seg-btns" style="width:160px;">
                      ${[0, 1, 2, 3].map(v => `<button type="button" class="seg-btn ${cur === v ? 'active' : ''}" data-haq="${cat.id}" data-val="${v}">${v}</button>`).join('')}
                    </div>
                  </div>
                  <label style="font-size:12px;color:var(--text-secondary);display:flex;align-items:center;gap:6px;margin-top:4px;cursor:pointer;">
                    <input type="checkbox" data-haq-dev="${cat.id}" ${dev ? 'checked' : ''} style="accent-color:var(--primary);" /> ใช้อุปกรณ์ช่วยหรือมีผู้อื่นช่วยในหมวดนี้ (ปรับขั้นต่ำ ≥2)
                  </label>
                </div>
              `;
            }).join('')}
          </div>
        `;
      case 'pasi':
        const regions = [
          { k: 'head', label: 'Head & Neck (Weight 0.1)' },
          { k: 'arms', label: 'Upper Extremities (Weight 0.2)' },
          { k: 'trunk', label: 'Trunk (Weight 0.3)' },
          { k: 'legs', label: 'Lower Extremities (Weight 0.4)' },
        ];
        const areaOpts = ['0% (0)', '1–9% (1)', '10–29% (2)', '30–49% (3)', '50–69% (4)', '70–89% (5)', '90–100% (6)'];
        return `
          <div class="grid-2">
            ${regions.map(r => `
              <div class="card">
                <h4 style="margin:0 0 12px;font-size:14px;">${esc(r.label)}</h4>
                ${['e:Erythema (0–4)', 'i:Induration (0–4)', 'd:Desquamation (0–4)'].map(pair => {
                  const [fk, fl] = pair.split(':');
                  return `
                    <div class="calc-field" style="margin-bottom:10px;">
                      <div class="calc-field-head"><label class="calc-label" style="font-size:12.5px;">${fl}</label></div>
                      <div class="seg-btns" style="grid-template-columns:repeat(5,1fr);">
                        ${[0, 1, 2, 3, 4].map(v => `<button type="button" class="seg-btn ${st[r.k][fk] === v ? 'active' : ''}" data-pasi-r="${r.k}" data-pasi-f="${fk}" data-val="${v}">${v}</button>`).join('')}
                      </div>
                    </div>
                  `;
                }).join('')}
                <div class="calc-field" style="margin-bottom:0;">
                  <div class="calc-field-head"><label class="calc-label" style="font-size:12.5px;">Area Involved</label></div>
                  <select class="inline-select" style="width:100%;" data-pasi-area="${r.k}">
                    ${areaOpts.map((lbl, idx) => `<option value="${idx}" ${st[r.k].a === idx ? 'selected' : ''}>${lbl}</option>`).join('')}
                  </select>
                </div>
              </div>
            `).join('')}
          </div>
        `;
      case 'egfr-gout':
        return `
          <div class="card">
            <h3 style="margin:0 0 14px;font-size:15px;">ข้อมูลไต (CKD-EPI 2021 — Race-Free)</h3>
            ${getFieldSliderHtml({ id: 'eg_age', label: 'Age (อายุ)', value: st.age, min: 18, max: 100, unit: 'ปี' })}
            <div class="calc-field">
              <div class="calc-field-head"><label class="calc-label">Sex (เพศ)</label></div>
              <div class="seg-btns" style="grid-template-columns:repeat(2,1fr);max-width:260px;">
                <button type="button" class="seg-btn ${st.sex === 'male' ? 'active' : ''}" data-sex="male">Male (ชาย)</button>
                <button type="button" class="seg-btn ${st.sex === 'female' ? 'active' : ''}" data-sex="female">Female (หญิง)</button>
              </div>
            </div>
            ${getFieldSliderHtml({ id: 'eg_scr', label: 'Serum Creatinine (SCr)', value: st.scr, min: 0.3, max: 10, step: 0.05, unit: 'mg/dL' })}
            <div class="nav-divider" style="margin:16px 0;"></div>
            <h3 style="margin:0 0 10px;font-size:15px;">ข้อบ่งชี้ ULT &amp; เป้าหมาย Serum Urate (ACR 2020)</h3>
            ${[
              ['tophi', 'มี Subcutaneous Tophi (≥1 ก้อน)'],
              ['frequentFlare', 'Flare บ่อย (≥2 ครั้ง/ปี)'],
              ['ckd', 'มี CKD stage ≥3 หรือ radiographic damage จากเกาต์'],
              ['urolith', 'มีประวัตินิ่วในทางเดินปัสสาวะ (urolithiasis)'],
            ].map(([k, lbl]) => `
              <label class="compact-check-row ${st[k] ? 'selected' : ''}" style="border-radius:8px;border:1px solid var(--border);margin-bottom:6px;">
                <input type="checkbox" data-gflag="${k}" ${st[k] ? 'checked' : ''} />
                <span>${lbl}</span>
              </label>
            `).join('')}
          </div>
        `;
      case 'sdi':
      case 'vdi': {
        const list = calc.id === 'sdi' ? SDI_SYSTEMS : VDI_SYSTEMS;
        const dur = calc.id === 'sdi' ? '≥6 เดือน' : '≥3 เดือน';
        return `
          <div class="callout callout-warn"><span class="callout-icon">⚠️</span><div>นับเฉพาะความเสียหายถาวรที่เกิดขึ้น<strong>หลังได้รับการวินิจฉัย</strong>และคงอยู่นาน <strong>${dur}</strong> (ไม่สามารถย้อนกลับได้)</div></div>
          ${list.map(sys => `
            <div class="domain-card">
              <div class="domain-head"><h4 class="domain-title">${esc(sys.title)}</h4></div>
              <div>
                ${sys.items.map(it => {
                  const checked = st.selected.has(it.id);
                  return `
                    <label class="compact-check-row ${checked ? 'selected' : ''}">
                      <input type="checkbox" data-check-item="${it.id}" ${checked ? 'checked' : ''} />
                      <div class="crit-option-body"><div class="crit-option-label">${esc(it.label)}</div></div>
                      <span class="crit-option-wt">+${it.weight}</span>
                    </label>
                  `;
                }).join('')}
              </div>
            </div>
          `).join('')}
        `;
      }
      case 'steroid-conv':
        return `
          <div class="card">
            <h3 style="margin:0 0 14px;font-size:15px;">แปลงขนาดยา Glucocorticoid</h3>
            <div class="grid-2" style="margin-bottom:14px;">
              <div class="calc-field">
                <label class="calc-label" for="sc_from">จากยา (Source Steroid)</label>
                <select class="inline-select" id="sc_from" style="width:100%;margin-top:6px;">
                  ${STEROIDS.map(s => `<option value="${s.id}" ${st.fromId === s.id ? 'selected' : ''}>${esc(s.name)}</option>`).join('')}
                </select>
              </div>
              <div class="calc-field">
                <label class="calc-label" for="sc_to">เป็นยา (Target Steroid)</label>
                <select class="inline-select" id="sc_to" style="width:100%;margin-top:6px;">
                  ${STEROIDS.map(s => `<option value="${s.id}" ${st.targetId === s.id ? 'selected' : ''}>${esc(s.name)}</option>`).join('')}
                </select>
              </div>
            </div>
            ${getFieldSliderHtml({ id: 'sc_dose', label: 'Daily Dose (ขนาดต่อวัน)', value: st.dose, min: 0.5, max: 120, step: 0.5, unit: 'mg/day' })}
            ${getFieldSliderHtml({ id: 'sc_days', label: 'Duration (สำหรับคำนวณ Cumulative Dose)', value: st.days, min: 1, max: 365, step: 1, unit: 'วัน' })}
          </div>
          <div class="card" style="margin-top:14px;">
            <h4 style="margin:0 0 10px;font-size:13.5px;">ตารางเทียบทั้งหมด (Equivalent to Current Dose)</h4>
            <table class="cutoff-table" id="steroid-equiv-table"></table>
          </div>
        `;
      case 'sle-lldas':
        return `
          <div class="domain-card">
            <div class="domain-head"><h4 class="domain-title">LLDAS Criteria (ต้องครบทั้ง 5 ข้อ)</h4></div>
            <div>
              ${LLDAS_DORIS_ITEMS.filter(x => x.group === 'LLDAS').map(it => `
                <label class="compact-check-row ${st.selected.has(it.id) ? 'selected' : ''}">
                  <input type="checkbox" data-check-item="${it.id}" ${st.selected.has(it.id) ? 'checked' : ''} />
                  <div class="crit-option-body"><div class="crit-option-label">${esc(it.label)}</div></div>
                </label>
              `).join('')}
            </div>
          </div>
          <div class="domain-card">
            <div class="domain-head"><h4 class="domain-title">DORIS Remission Criteria (ต้องครบทั้ง 3 ข้อ)</h4></div>
            <div>
              ${LLDAS_DORIS_ITEMS.filter(x => x.group === 'DORIS').map(it => `
                <label class="compact-check-row ${st.selected.has(it.id) ? 'selected' : ''}">
                  <input type="checkbox" data-check-item="${it.id}" ${st.selected.has(it.id) ? 'checked' : ''} />
                  <div class="crit-option-body"><div class="crit-option-label">${esc(it.label)}</div></div>
                </label>
              `).join('')}
            </div>
          </div>
        `;
      case 'sle-sfi':
        return `
          <div class="card" style="margin-bottom:14px;">
            <h3 style="margin:0 0 14px;font-size:15px;">เปรียบเทียบ SLEDAI-2K และ PGA (ครั้งก่อน vs ปัจจุบัน)</h3>
            ${getFieldSliderHtml({ id: 'sfi_prev', label: 'Baseline / Previous SLEDAI-2K', value: st.prevSledai, min: 0, max: 40, unit: 'pts' })}
            ${getFieldSliderHtml({ id: 'sfi_cur', label: 'Current SLEDAI-2K', value: st.curSledai, min: 0, max: 50, unit: 'pts' })}
            ${getFieldSliderHtml({ id: 'sfi_ppga', label: 'Previous PGA (0–3 scale)', value: st.prevPga, min: 0, max: 3, step: 0.1, unit: '/3' })}
            ${getFieldSliderHtml({ id: 'sfi_cpga', label: 'Current PGA (0–3 scale)', value: st.curPga, min: 0, max: 3, step: 0.1, unit: '/3' })}
          </div>
          <div class="domain-card">
            <div class="domain-head" style="background:var(--amber-soft);"><h4 class="domain-title">Mild / Moderate Flare Features (เลือกข้อที่พบ)</h4></div>
            <div>
              ${SFI_MILD_MOD_ITEMS.map(it => `
                <label class="compact-check-row ${st.selected.has(it.id) ? 'selected' : ''}">
                  <input type="checkbox" data-check-item="${it.id}" ${st.selected.has(it.id) ? 'checked' : ''} />
                  <div class="crit-option-body"><div class="crit-option-label">${esc(it.label)}</div></div>
                </label>
              `).join('')}
            </div>
          </div>
          <div class="domain-card" style="border-color:var(--red);">
            <div class="domain-head" style="background:var(--red-soft);"><h4 class="domain-title">Severe Flare Features (พบ ≥1 ข้อ = Severe Flare)</h4></div>
            <div>
              ${SFI_SEVERE_ITEMS.map(it => `
                <label class="compact-check-row ${st.selected.has(it.id) ? 'selected' : ''}">
                  <input type="checkbox" data-check-item="${it.id}" ${st.selected.has(it.id) ? 'checked' : ''} />
                  <div class="crit-option-body"><div class="crit-option-label">${esc(it.label)}</div></div>
                </label>
              `).join('')}
            </div>
          </div>
        `;
      case 'bilag-2004':
        return `
          <div class="callout callout-info"><span class="callout-icon">🧭</span><div>ให้เกรดแต่ละระบบอวัยวะใน <strong>4 สัปดาห์ที่ผ่านมา</strong>: <strong>A (12)</strong>=Severe active, <strong>B (8)</strong>=Moderate, <strong>C (1)</strong>=Mild, <strong>D (0)</strong>=Inactive (เคยเป็น), <strong>E (0)</strong>=Never affected</div></div>
          <div class="domain-card">
            ${BILAG_SYSTEMS.map(sys => {
              const cur = st.grades[sys.id] || 'D';
              return `
                <div class="compact-check-row" style="flex-direction:column;cursor:default;">
                  <div style="display:flex;justify-content:space-between;align-items:center;width:100%;flex-wrap:wrap;gap:8px;">
                    <div style="flex:1;min-width:200px;">
                      <div class="crit-option-label" style="font-weight:650;">${esc(sys.title)}</div>
                      <div class="crit-option-desc">${esc(sys.hint)}</div>
                    </div>
                    <div class="seg-btns" style="grid-template-columns:repeat(5,1fr);width:225px;">
                      ${BILAG_GRADES.map(g => `<button type="button" class="seg-btn ${cur === g.code ? 'active' : ''}" data-bilag="${sys.id}" data-grade="${g.code}" title="${esc(g.label)}">${g.code}</button>`).join('')}
                    </div>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        `;
      case 'pasdas':
        return `
          <div class="card">
            <p style="font-size:13px;color:var(--text-secondary);margin-top:0;">สูตร <strong>GRAPPA / GRACE (PASDAS)</strong> รวมทั้งข้อ, enthesitis, dactylitis, CRP และคุณภาพชีวิต (SF-36 PCS)</p>
            ${getFieldSliderHtml({ id: 'ps_ptga', label: 'Patient Global Activity VAS', sub: '0–100 mm', value: st.ptgaMm, min: 0, max: 100, unit: 'mm' })}
            ${getFieldSliderHtml({ id: 'ps_phga', label: 'Physician Global Activity VAS', sub: '0–100 mm', value: st.phgaMm, min: 0, max: 100, unit: 'mm' })}
            ${getFieldSliderHtml({ id: 'ps_sf36', label: 'SF-36 PCS (Physical Component Score)', sub: 'ค่าปกติประชากร ≈ 50 (ช่วง 15–65)', value: st.sf36Pcs, min: 10, max: 70, step: 0.5, unit: 'pts' })}
            ${getFieldSliderHtml({ id: 'ps_sjc', label: 'SJC66 (Swollen Joint Count 0–66)', value: st.sjc66, min: 0, max: 66, unit: 'ข้อ' })}
            ${getFieldSliderHtml({ id: 'ps_tjc', label: 'TJC68 (Tender Joint Count 0–68)', value: st.tjc68, min: 0, max: 68, unit: 'ข้อ' })}
            ${getFieldSliderHtml({ id: 'ps_lei', label: 'LEI (Leeds Enthesitis Index 0–6)', value: st.lei, min: 0, max: 6, unit: 'จุด' })}
            ${getFieldSliderHtml({ id: 'ps_dac', label: 'Dactylitis Digit Count (0–20)', value: st.dactylitis, min: 0, max: 20, unit: 'นิ้ว' })}
            ${getFieldSliderHtml({ id: 'ps_crp', label: 'CRP', value: st.crp, min: 0, max: st.crpUnit === 'mg/L' ? 100 : 10, step: 0.5, unitSelect: { id: 'ps_crp_unit', val: st.crpUnit, options: [{ v: 'mg/L', l: 'mg/L' }, { v: 'mg/dL', l: 'mg/dL' }] } })}
          </div>
        `;
      case 'psa-mda':
        return `
          <div class="card">
            <p style="font-size:13px;color:var(--text-secondary);margin-top:0;">บรรลุ <strong>MDA ≥ 5 / 7 ข้อ</strong> และ <strong>VLDA = 7 / 7 ข้อ</strong> (เกณฑ์ T2T ตาม GRAPPA/EULAR)</p>
            ${getFieldSliderHtml({ id: 'm_tjc', label: '1. TJC68 (เป้า ≤ 1)', value: st.tjc, min: 0, max: 68, unit: 'ข้อ' })}
            ${getFieldSliderHtml({ id: 'm_sjc', label: '2. SJC66 (เป้า ≤ 1)', value: st.sjc, min: 0, max: 66, unit: 'ข้อ' })}
            ${getFieldSliderHtml({ id: 'm_pasi', label: '3a. PASI (เป้า ≤ 1)', value: st.pasi, min: 0, max: 30, step: 0.5, unit: 'pts' })}
            ${getFieldSliderHtml({ id: 'm_bsa', label: '3b. หรือ BSA (เป้า ≤ 3%)', value: st.bsa, min: 0, max: 50, step: 0.5, unit: '%' })}
            ${getFieldSliderHtml({ id: 'm_pain', label: '4. Patient Pain VAS (เป้า ≤ 15 mm)', value: st.painMm, min: 0, max: 100, unit: 'mm' })}
            ${getFieldSliderHtml({ id: 'm_ptga', label: '5. Patient Global Activity VAS (เป้า ≤ 20 mm)', value: st.ptgaMm, min: 0, max: 100, unit: 'mm' })}
            ${getFieldSliderHtml({ id: 'm_haq', label: '6. HAQ-DI (เป้า ≤ 0.5)', value: st.haq, min: 0, max: 3, step: 0.125, unit: '/3' })}
            ${getFieldSliderHtml({ id: 'm_lei', label: '7. Tender Entheseal Points / LEI (เป้า ≤ 1)', value: st.lei, min: 0, max: 6, unit: 'จุด' })}
          </div>
        `;
      case 'ffs-2009':
        return `
          <div class="callout callout-info"><span class="callout-icon">📊</span><div><strong>FFS 2009</strong> ใช้ประเมินอัตราการรอดชีวิต 5 ปีใน PAN, MPA, EGPA และ GPA (0 = พยากรณ์ดี ~9% mortality; 1 = ~21%; ≥2 = ~40%)</div></div>
          <div class="domain-card">
            <div class="domain-head"><h4 class="domain-title">Five-Factor Score Items (Max 5)</h4></div>
            <div>
              ${FFS_ITEMS.map(it => {
                const checked = st.selected.has(it.id);
                return `
                  <label class="compact-check-row ${checked ? 'selected' : ''}">
                    <input type="checkbox" data-check-item="${it.id}" ${checked ? 'checked' : ''} />
                    <div class="crit-option-body">
                      <div class="crit-option-label">${esc(it.label)}</div>
                      <div class="crit-option-desc">${esc(it.desc)}</div>
                    </div>
                    <span class="crit-option-wt">+1</span>
                  </label>
                `;
              }).join('')}
            </div>
          </div>
        `;
      case 'hscore':
        return `
          <div class="callout callout-danger"><span class="callout-icon">🚨</span><div>ใช้ประเมินความน่าจะเป็นของ <strong>Reactive HLH / MAS</strong> (จุดตัดที่เหมาะสมที่สุดคือ <strong>≥169</strong>: Sensitivity 93%, Specificity 86%)</div></div>
          <div class="card">
            ${HSCORE_FIELDS.map(f => `
              <div class="calc-field">
                <div class="calc-field-head"><label class="calc-label">${esc(f.title)}</label></div>
                <select class="inline-select" style="width:100%;" data-hscore="${f.id}">
                  ${f.options.map(o => `<option value="${o.pts}" ${(st.vals[f.id] ?? 0) === o.pts ? 'selected' : ''}>${esc(o.label)} (+${o.pts})</option>`).join('')}
                </select>
              </div>
            `).join('')}
          </div>
        `;
    }
    return '';
  }

  function compute() {
    switch (calc.id) {
      case 'das28': {
        const crpMgL = st.crpUnit === 'mg/dL' ? st.crp * 10 : st.crp;
        const r = calcDAS28(st.tjc, st.sjc, st.gh, st.esr > 0 ? st.esr : null, st.crp >= 0 ? crpMgL : null);
        const primary = r.esr !== null ? r.esr : r.crp;
        const interp = interpretDAS28(primary, r.esr === null);
        const iEsr = interpretDAS28(r.esr, false);
        const iCrp = interpretDAS28(r.crp, true);
        return {
          score: primary !== null ? primary.toFixed(2) : '—',
          unit: r.esr !== null ? 'DAS28-ESR' : 'DAS28-CRP',
          status: interp.color,
          verdict: interp.label,
          detail: `TJC28=${st.tjc}, SJC28=${st.sjc}, GH=${st.gh}mm, ESR=${st.esr}, CRP=${crpMgL.toFixed(1)} mg/L`,
          pct: primary !== null ? Math.min(100, (primary / 7.5) * 100) : 0,
          subHtml: `
            <div class="sub-scores-grid">
              <div class="sub-score-tile"><div class="sub-score-name">DAS28-ESR</div><div class="sub-score-val">${r.esr !== null ? r.esr.toFixed(2) : '—'}</div><div class="sub-score-tag" style="color:var(--${iEsr.color});">${esc(iEsr.label)}</div></div>
              <div class="sub-score-tile"><div class="sub-score-name">DAS28-CRP</div><div class="sub-score-val">${r.crp !== null ? r.crp.toFixed(2) : '—'}</div><div class="sub-score-tag" style="color:var(--${iCrp.color});">${esc(iCrp.label)}</div></div>
            </div>
          `,
          note: `DAS28-ESR = ${r.esr !== null ? r.esr.toFixed(2) : 'N/A'} (${iEsr.label}) | DAS28-CRP = ${r.crp !== null ? r.crp.toFixed(2) : 'N/A'} (${iCrp.label})\n[TJC28: ${st.tjc}, SJC28: ${st.sjc}, GH: ${st.gh} mm, ESR: ${st.esr} mm/hr, CRP: ${crpMgL.toFixed(1)} mg/L]`
        };
      }
      case 'cdai-sdai': {
        const crpMgDl = st.crpUnit === 'mg/L' ? st.crp / 10 : st.crp;
        const cdai = Math.round((st.tjc + st.sjc + st.ptga + st.phga) * 10) / 10;
        const sdai = Math.round((cdai + crpMgDl) * 10) / 10;
        const ic = interpretCDAI(cdai);
        const isd = interpretSDAI(sdai);
        const bool2 = st.tjc <= 1 && st.sjc <= 1 && crpMgDl <= 1 && st.ptga <= 2;
        return {
          score: cdai.toFixed(1),
          unit: 'CDAI',
          status: ic.color,
          verdict: ic.label,
          detail: `SDAI = ${sdai.toFixed(1)} (${isd.label})`,
          pct: Math.min(100, (cdai / 40) * 100),
          subHtml: `
            <div class="sub-scores-grid">
              <div class="sub-score-tile"><div class="sub-score-name">SDAI</div><div class="sub-score-val">${sdai.toFixed(1)}</div><div class="sub-score-tag" style="color:var(--${isd.color});">${esc(isd.label)}</div></div>
              <div class="sub-score-tile"><div class="sub-score-name">Boolean 2.0</div><div class="sub-score-val" style="font-size:15px;">${bool2 ? 'Remission ✓' : 'Not Met'}</div><div class="sub-score-tag" style="color:var(--${bool2 ? 'green' : 'amber'});">${bool2 ? 'ครบทั้ง 4 ข้อ' : 'TJC/SJC≤1, CRP≤1, PtGA≤2'}</div></div>
            </div>
          `,
          note: `CDAI = ${cdai.toFixed(1)} (${ic.label}) | SDAI = ${sdai.toFixed(1)} (${isd.label}) | Boolean 2.0: ${bool2 ? 'MET' : 'NOT MET'}\n[TJC28: ${st.tjc}, SJC28: ${st.sjc}, PtGA: ${st.ptga}/10, PhGA: ${st.phga}/10, CRP: ${crpMgDl.toFixed(2)} mg/dL]`
        };
      }
      case 'basdai': {
        const v = ((st.q1 + st.q2 + st.q3 + st.q4) + (st.q5 + st.q6) / 2) / 5;
        const active = v >= 4;
        return {
          score: v.toFixed(2),
          unit: '/ 10',
          status: active ? 'red' : 'green',
          verdict: active ? 'Active Disease (≥4.0)' : 'Controlled (<4.0)',
          detail: active ? 'พิจารณาปรับการรักษา/ประเมิน ASDAS ร่วมด้วย' : 'อาการอยู่ในระดับควบคุมได้ดี',
          pct: Math.min(100, v * 10),
          note: `BASDAI = ${v.toFixed(2)}/10 (${active ? 'Active ≥4' : 'Controlled <4'}) [Q1=${st.q1}, Q2=${st.q2}, Q3=${st.q3}, Q4=${st.q4}, Q5=${st.q5}, Q6=${st.q6}]`
        };
      }
      case 'asdas': {
        const rawCrpMgL = st.crpUnit === 'mg/dL' ? st.crp * 10 : st.crp;
        const usedCrp = st.floorCrp ? Math.max(2, rawCrpMgL) : Math.max(0, rawCrpMgL);
        const asdasCrp = 0.12 * st.back + 0.06 * st.stiff + 0.11 * st.ptga + 0.07 * st.per + 0.58 * Math.log(usedCrp + 1);
        const asdasEsr = 0.08 * st.back + 0.07 * st.stiff + 0.11 * st.ptga + 0.09 * st.per + 0.29 * Math.sqrt(Math.max(0, st.esr));
        const ic = interpretASDAS(asdasCrp);
        const ie = interpretASDAS(asdasEsr);
        return {
          score: asdasCrp.toFixed(2),
          unit: 'ASDAS-CRP',
          status: ic.color,
          verdict: ic.label,
          detail: `CRP ที่ใช้คำนวณ: ${usedCrp.toFixed(1)} mg/L${st.floorCrp && rawCrpMgL < 2 ? ' (floored to 2)' : ''}`,
          pct: Math.min(100, (asdasCrp / 5) * 100),
          subHtml: `
            <div class="sub-scores-grid">
              <div class="sub-score-tile"><div class="sub-score-name">ASDAS-CRP</div><div class="sub-score-val">${asdasCrp.toFixed(2)}</div><div class="sub-score-tag" style="color:var(--${ic.color});">${esc(ic.label)}</div></div>
              <div class="sub-score-tile"><div class="sub-score-name">ASDAS-ESR</div><div class="sub-score-val">${asdasEsr.toFixed(2)}</div><div class="sub-score-tag" style="color:var(--${ie.color});">${esc(ie.label)}</div></div>
            </div>
          `,
          note: `ASDAS-CRP = ${asdasCrp.toFixed(2)} (${ic.label}) | ASDAS-ESR = ${asdasEsr.toFixed(2)} (${ie.label})`
        };
      }
      case 'dapsa': {
        const crpMgDl = st.crpUnit === 'mg/L' ? st.crp / 10 : st.crp;
        const val = st.tjc + st.sjc + st.pain + st.ptga + crpMgDl;
        const interp = interpretDAPSA(val);
        return {
          score: val.toFixed(1),
          unit: 'pts',
          status: interp.color,
          verdict: interp.label,
          detail: `Remission ≤4 | Low ≤14 | Moderate ≤28 | High >28`,
          pct: Math.min(100, (val / 45) * 100),
          note: `DAPSA = ${val.toFixed(1)} (${interp.label}) [TJC68=${st.tjc}, SJC66=${st.sjc}, Pain=${st.pain}, PtGA=${st.ptga}, CRP=${crpMgDl.toFixed(2)} mg/dL]`
        };
      }
      case 'sledai-2k': {
        const total = SLEDAI_ITEMS.reduce((sum, it) => sum + (st.selected.has(it.id) ? it.weight : 0), 0);
        const interp = interpretSLEDAI(total);
        const chosen = SLEDAI_ITEMS.filter(it => st.selected.has(it.id)).map(it => `${it.label} (+${it.weight})`);
        return {
          score: String(total),
          unit: '/ 105',
          status: interp.color,
          verdict: interp.label,
          detail: `Mild flare: +≥3 pts | Severe flare: +≥12 pts (เทียบครั้งก่อน)`,
          pct: Math.min(100, (total / 24) * 100),
          note: `SLEDAI-2K = ${total} (${interp.label})${chosen.length ? '\nItems: ' + chosen.join(', ') : ''}`
        };
      }
      case 'bvas-v3': {
        let total = 0;
        const parts = [];
        for (const sys of BVAS_SYSTEMS) {
          const raw = sys.items.reduce((s, it) => s + (st.selected.has(it.id) ? it.nw : 0), 0);
          const capped = Math.min(sys.maxNW, raw);
          total += capped;
          const badge = container.querySelector(`[data-bvas-cap="${sys.id}"]`);
          if (badge) {
            badge.textContent = `${capped} / ${sys.maxNW}`;
            badge.classList.toggle('nonzero', capped > 0);
          }
          if (capped > 0) parts.push(`${sys.title.split('(')[0].trim()}: ${capped}`);
        }
        const status = total === 0 ? 'green' : total <= 8 ? 'amber' : 'red';
        const verdict = total === 0 ? 'Remission (BVAS = 0)' : total <= 8 ? 'Low/Moderate Active Vasculitis' : 'Active Severe Vasculitis';
        return {
          score: String(total),
          unit: '/ 63',
          status,
          verdict,
          detail: 'คำนวณแบบ New/Worse score (บังคับ system ceiling แล้ว)',
          pct: Math.min(100, (total / 30) * 100),
          note: `BVAS v3 (New/Worse) = ${total}/63 (${verdict})${parts.length ? '\n' + parts.join(' | ') : ''}`
        };
      }
      case 'essdai': {
        const total = ESSDAI_DOMAINS.reduce((s, d) => s + (st.levels[d.id] || 0) * d.weight, 0);
        const status = total < 5 ? 'green' : total <= 13 ? 'amber' : 'red';
        const verdict = total < 5 ? 'Low Activity (<5)' : total <= 13 ? 'Moderate Activity (5–13)' : 'High Activity (≥14)';
        return {
          score: String(total),
          unit: '/ 123',
          status,
          verdict,
          detail: 'Low <5 | Moderate 5–13 | High ≥14',
          pct: Math.min(100, (total / 25) * 100),
          note: `ESSDAI = ${total} (${verdict})`
        };
      }
      case 'mrss': {
        const total = st.scores.reduce((a, b) => a + b, 0);
        const status = total === 0 ? 'green' : total <= 14 ? 'teal' : total <= 29 ? 'amber' : 'red';
        const verdict = total === 0 ? 'Normal Skin (0)' : total <= 14 ? 'Mild Skin Thickening (1–14)' : total <= 29 ? 'Moderate (15–29)' : 'Severe (30–51)';
        return {
          score: String(total),
          unit: '/ 51',
          status,
          verdict,
          detail: 'MCID: เปลี่ยนแปลง ≥3–5 หน่วย (หรือ ≥25%) ถือว่ามีนัยสำคัญทางคลินิก',
          pct: (total / 51) * 100,
          note: `mRSS = ${total}/51 (${verdict})`
        };
      }
      case 'haq-di': {
        let sum = 0;
        for (const cat of HAQ_CATEGORIES) {
          let v = st.scores[cat.id] ?? 0;
          if (st.devices[cat.id] && v < 2) v = 2;
          sum += v;
        }
        const avg = sum / HAQ_CATEGORIES.length;
        const status = avg <= 1 ? 'green' : avg <= 2 ? 'amber' : 'red';
        const verdict = avg <= 1 ? 'Mild to Moderate Difficulty (0–1)' : avg <= 2 ? 'Moderate to Severe Disability (>1–2)' : 'Severe to Very Severe (>2–3)';
        return {
          score: avg.toFixed(2),
          unit: '/ 3.00',
          status,
          verdict,
          detail: 'MCID ≈ 0.22 หน่วย | รวมทั้ง 8 หมวด (ปรับ assistive device ≥2 แล้ว)',
          pct: (avg / 3) * 100,
          note: `HAQ-DI = ${avg.toFixed(2)}/3.00 (${verdict})`
        };
      }
      case 'pasi': {
        const w = { head: 0.1, arms: 0.2, trunk: 0.3, legs: 0.4 };
        let total = 0;
        for (const k of Object.keys(w)) {
          const r = st[k];
          total += w[k] * (r.e + r.i + r.d) * r.a;
        }
        const status = total < 5 ? 'green' : total < 10 ? 'amber' : 'red';
        const verdict = total < 5 ? 'Mild (<5)' : total < 10 ? 'Moderate (5–<10)' : 'Severe Psoriasis (≥10)';
        return {
          score: total.toFixed(1),
          unit: '/ 72',
          status,
          verdict,
          detail: 'PASI ≥10 บ่งชี้ผื่นปานกลาง-รุนแรงที่มักต้องใช้ systemic/biologic therapy',
          pct: Math.min(100, (total / 30) * 100),
          note: `PASI = ${total.toFixed(1)}/72 (${verdict})`
        };
      }
      case 'egfr-gout': {
        const egfr = calcCKDEPI2021(st.scr, st.age, st.sex) || 0;
        const stage = egfr >= 90 ? 'G1' : egfr >= 60 ? 'G2' : egfr >= 45 ? 'G3a' : egfr >= 30 ? 'G3b' : egfr >= 15 ? 'G4' : 'G5';
        const status = egfr >= 60 ? 'green' : egfr >= 30 ? 'amber' : 'red';
        const stronglyULT = st.tophi || st.frequentFlare || st.ckd;
        const alloStart = egfr >= 30 ? 'Allopurinol start 100 mg/day' : 'Allopurinol start ≤50 mg/day (consider HLA-B*58:01)';
        const colNote = egfr < 30 ? 'หลีกเลี่ยง/ลดขนาด colchicine อย่างเคร่งครัด' : egfr < 60 ? 'ระวังและปรับลดขนาด colchicine' : 'ใช้ colchicine ขนาดมาตรฐานได้';
        const target = st.tophi ? 'SUA <5 mg/dL (tophaceous)' : 'SUA <6 mg/dL';
        return {
          score: egfr.toFixed(1),
          unit: 'mL/min/1.73m²',
          status,
          verdict: `CKD Stage ${stage}`,
          detail: `${alloStart} • เป้าหมาย ${target}`,
          pct: Math.min(100, (egfr / 120) * 100),
          subHtml: `
            <div class="callout callout-${stronglyULT ? 'warn' : 'info'}" style="margin:0;font-size:12.5px;">
              <div>
                <strong>ULT Indication:</strong> ${stronglyULT ? 'Strongly Recommended ✓' : st.urolith ? 'Conditionally Recommended' : 'ประเมินตามจำนวน flare / ประวัติ'}<br/>
                <strong>Colchicine:</strong> ${colNote}<br/>
                <strong>Target:</strong> ${target}
              </div>
            </div>
          `,
          note: `CKD-EPI 2021 eGFR = ${egfr.toFixed(1)} mL/min/1.73m² (${stage}) | Age ${st.age}, ${st.sex}, SCr ${st.scr} mg/dL\nGout guide: ${alloStart} | Target: ${target}`
        };
      }
      case 'sdi':
      case 'vdi': {
        const list = calc.id === 'sdi' ? SDI_SYSTEMS : VDI_SYSTEMS;
        const total = list.flatMap(s => s.items).reduce((sum, it) => sum + (st.selected.has(it.id) ? it.weight : 0), 0);
        const status = total === 0 ? 'green' : total <= 2 ? 'amber' : 'red';
        const verdict = total === 0 ? 'No Damage (0)' : total <= 2 ? 'Mild–Moderate Damage' : 'High Cumulative Damage (≥3)';
        return {
          score: String(total),
          unit: 'pts',
          status,
          verdict,
          detail: calc.id === 'sdi' ? 'SDI ≥1 เพิ่มความเสี่ยง morbidity/mortality และ damage สะสมในอนาคต' : 'VDI เพิ่มขึ้นได้อย่างเดียว (irreversible damage ≥3 mo)',
          pct: Math.min(100, (total / 10) * 100),
          note: `${calc.id.toUpperCase()} = ${total} (${verdict})`
        };
      }
      case 'steroid-conv': {
        const from = STEROIDS.find(x => x.id === st.fromId) || STEROIDS[0];
        const to = STEROIDS.find(x => x.id === st.targetId) || STEROIDS[1];
        const predEq = st.dose * (5 / from.eq5);
        const targetDose = predEq * (to.eq5 / 5);
        const cumPred = predEq * st.days;
        const tbl = container.querySelector('#steroid-equiv-table');
        if (tbl) {
          tbl.innerHTML = `<thead><tr><th>Steroid</th><th>Equivalent Dose</th><th>Half-life</th></tr></thead><tbody>` +
            STEROIDS.map(s => `<tr ${s.id === to.id ? 'style="background:var(--primary-soft);font-weight:700;"' : ''}><td>${esc(s.name)}</td><td class="tabular">${(predEq * (s.eq5 / 5)).toFixed(2)} mg</td><td style="color:var(--text-muted);">${esc(s.halfLife)}</td></tr>`).join('') +
            `</tbody>`;
        }
        const opRisk = predEq >= 7.5 && st.days >= 90;
        const pjpRisk = predEq >= 20 && st.days >= 28;
        return {
          score: targetDose.toFixed(1),
          unit: `mg ${to.name.split(' ')[0]}`,
          status: pjpRisk ? 'red' : opRisk ? 'amber' : 'teal',
          verdict: `≈ ${predEq.toFixed(1)} mg/day Prednisolone`,
          detail: `Cumulative (${st.days} วัน): ${Math.round(cumPred).toLocaleString()} mg Prednisolone eq.`,
          pct: Math.min(100, (predEq / 60) * 100),
          subHtml: (opRisk || pjpRisk) ? `
            <div class="callout callout-warn" style="margin:0;font-size:12.5px;">
              <div>
                ${pjpRisk ? '• <strong>PJP Prophylaxis:</strong> พิจารณา TMP-SMX (≥20 mg/d นาน ≥4 สัปดาห์ โดยเฉพาะร่วมกับ IS)<br/>' : ''}
                ${opRisk ? '• <strong>GIOP Prevention:</strong> ประเมิน Calcium/Vit D และ FRAX/bisphosphonate' : ''}
              </div>
            </div>
          ` : '',
          note: `${st.dose} mg ${from.name} ≈ ${targetDose.toFixed(2)} mg ${to.name} (Prednisolone eq. ${predEq.toFixed(1)} mg/day; ${st.days}-day cumulative ${Math.round(cumPred)} mg)`
        };
      }
      case 'sle-lldas': {
        const lldasItems = LLDAS_DORIS_ITEMS.filter(x => x.group === 'LLDAS');
        const dorisItems = LLDAS_DORIS_ITEMS.filter(x => x.group === 'DORIS');
        const lCount = lldasItems.filter(x => st.selected.has(x.id)).length;
        const dCount = dorisItems.filter(x => st.selected.has(x.id)).length;
        const lMet = lCount === lldasItems.length;
        const dMet = dCount === dorisItems.length;
        return {
          score: dMet ? 'DORIS' : lMet ? 'LLDAS' : `${lCount}/5`,
          unit: dMet ? 'Remission' : lMet ? 'Attained' : 'LLDAS',
          status: dMet ? 'green' : lMet ? 'teal' : 'amber',
          verdict: dMet ? 'บรรลุ DORIS Remission ✓' : lMet ? 'บรรลุ LLDAS ✓ (ยังไม่ถึง DORIS)' : 'ยังไม่บรรลุ LLDAS / DORIS',
          detail: `LLDAS: ${lCount}/${lldasItems.length} | DORIS: ${dCount}/${dorisItems.length}`,
          pct: ((lCount + dCount) / (lldasItems.length + dorisItems.length)) * 100,
          note: `SLE Treat-to-Target: LLDAS ${lMet ? 'MET' : `NOT MET (${lCount}/5)`} | DORIS Remission ${dMet ? 'MET' : `NOT MET (${dCount}/3)`}`
        };
      }
      case 'sle-sfi': {
        const dSledai = st.curSledai - st.prevSledai;
        const dPga = st.curPga - st.prevPga;
        const sevCheck = SFI_SEVERE_ITEMS.some(x => st.selected.has(x.id));
        const modCheck = SFI_MILD_MOD_ITEMS.some(x => st.selected.has(x.id));
        const isSevere = sevCheck || dSledai > 12 || st.curPga > 2.5;
        const isMildMod = !isSevere && (modCheck || dSledai >= 3 || dPga >= 1.0);
        const status = isSevere ? 'red' : isMildMod ? 'amber' : 'green';
        const verdict = isSevere ? 'Severe Flare 🚨' : isMildMod ? 'Mild / Moderate Flare' : 'No Flare';
        return {
          score: isSevere ? 'Severe' : isMildMod ? 'Mild/Mod' : 'None',
          unit: `ΔSLEDAI ${dSledai >= 0 ? '+' : ''}${dSledai}`,
          status,
          verdict,
          detail: `SLEDAI-2K: ${st.prevSledai} → ${st.curSledai} | PGA: ${st.prevPga.toFixed(1)} → ${st.curPga.toFixed(1)} (Δ${dPga >= 0 ? '+' : ''}${dPga.toFixed(1)})`,
          pct: isSevere ? 100 : isMildMod ? 60 : 12,
          note: `SLEDAI-2K Flare Index (SFI): ${verdict}\nSLEDAI-2K: ${st.prevSledai} -> ${st.curSledai} (delta ${dSledai >= 0 ? '+' : ''}${dSledai}) | PGA: ${st.prevPga} -> ${st.curPga}`
        };
      }
      case 'bilag-2004': {
        const ptsMap = { A: 12, B: 8, C: 1, D: 0, E: 0 };
        let total = 0;
        let cntA = 0, cntB = 0, cntC = 0;
        const profile = [];
        for (const sys of BILAG_SYSTEMS) {
          const g = st.grades[sys.id] || 'D';
          total += ptsMap[g] || 0;
          if (g === 'A') cntA++;
          else if (g === 'B') cntB++;
          else if (g === 'C') cntC++;
          profile.push(`${sys.title.split('.')[1].trim().split('(')[0].trim()}:${g}`);
        }
        const status = cntA > 0 ? 'red' : cntB >= 2 ? 'amber' : cntB === 1 ? 'teal' : 'green';
        const verdict = cntA > 0 ? `Severe Active (${cntA} A)` : cntB >= 2 ? `Moderate Flare (${cntB} B)` : cntB === 1 ? `Moderate Single Domain (1 B)` : cntC > 0 ? 'Mild Activity (C only)' : 'Inactive (D/E)';
        return {
          score: String(total),
          unit: '/ 108',
          status,
          verdict,
          detail: `A=${cntA} · B=${cntB} · C=${cntC} (Severe flare: ≥1 new A | Moderate: ≥2 new B)`,
          pct: Math.min(100, (total / 36) * 100),
          subHtml: `
            <div class="sub-scores-grid">
              <div class="sub-score-tile"><div class="sub-score-name">Grade A (Severe)</div><div class="sub-score-val" style="color:var(--red);">${cntA}</div></div>
              <div class="sub-score-tile"><div class="sub-score-name">Grade B (Moderate)</div><div class="sub-score-val" style="color:var(--amber);">${cntB}</div></div>
            </div>
          `,
          note: `BILAG-2004 Total Score = ${total}/108 (${verdict})\n${profile.join(' | ')}`
        };
      }
      case 'pasdas': {
        const crpMgL = st.crpUnit === 'mg/dL' ? st.crp * 10 : st.crp;
        const val = calcPASDAS({
          ptgaMm: st.ptgaMm, phgaMm: st.phgaMm, sf36Pcs: st.sf36Pcs,
          sjc66: st.sjc66, tjc68: st.tjc68, lei: st.lei, dactylitis: st.dactylitis, crpMgL
        });
        const interp = interpretPASDAS(val);
        return {
          score: val.toFixed(2),
          unit: 'PASDAS',
          status: interp.color,
          verdict: interp.label,
          detail: `Remission ≤1.9 | Low <3.2 | Moderate 3.2–5.4 | High >5.4`,
          pct: Math.min(100, (val / 8) * 100),
          note: `PASDAS (GRAPPA/GRACE) = ${val.toFixed(2)} (${interp.label})\n[PtGA=${st.ptgaMm}mm, PhGA=${st.phgaMm}mm, SF36-PCS=${st.sf36Pcs}, SJC66=${st.sjc66}, TJC68=${st.tjc68}, LEI=${st.lei}, Dactylitis=${st.dactylitis}, CRP=${crpMgL.toFixed(1)} mg/L]`
        };
      }
      case 'psa-mda': {
        const checks = [
          ['TJC68 ≤ 1', st.tjc <= 1],
          ['SJC66 ≤ 1', st.sjc <= 1],
          ['PASI ≤ 1 or BSA ≤ 3%', st.pasi <= 1 || st.bsa <= 3],
          ['Pain VAS ≤ 15 mm', st.painMm <= 15],
          ['PtGA ≤ 20 mm', st.ptgaMm <= 20],
          ['HAQ-DI ≤ 0.5', st.haq <= 0.5],
          ['LEI ≤ 1', st.lei <= 1],
        ];
        const met = checks.filter(x => x[1]).length;
        const isVlda = met === 7;
        const isMda = met >= 5;
        return {
          score: `${met} / 7`,
          unit: isVlda ? 'VLDA' : isMda ? 'MDA' : 'Not Met',
          status: isVlda ? 'green' : isMda ? 'teal' : 'amber',
          verdict: isVlda ? 'VLDA Remission Achieved ✓' : isMda ? 'MDA Achieved (≥5/7) ✓' : 'ยังไม่บรรลุ MDA (<5/7)',
          detail: checks.map(c => `${c[1] ? '✓' : '✗'} ${c[0]}`).join(' · '),
          pct: (met / 7) * 100,
          note: `PsA MDA/VLDA: ${isVlda ? 'VLDA (7/7)' : isMda ? `MDA (${met}/7)` : `NOT MET (${met}/7)`}\n` + checks.map(c => `${c[1] ? '[✓]' : '[✗]'} ${c[0]}`).join('\n')
        };
      }
      case 'ffs-2009': {
        const total = FFS_ITEMS.reduce((s, it) => s + (st.selected.has(it.id) ? it.weight : 0), 0);
        const status = total === 0 ? 'green' : total === 1 ? 'amber' : 'red';
        const mort = total === 0 ? '~9%' : total === 1 ? '~21%' : '~40%';
        const verdict = total === 0 ? 'Good Prognosis (5-yr mortality ~9%)' : total === 1 ? 'Moderate Risk (~21%)' : 'High Risk / Poor Prognosis (~40%)';
        return {
          score: String(total),
          unit: '/ 5',
          status,
          verdict,
          detail: `5-year mortality ≈ ${mort} — ใน FFS ≥1 มักพิจารณาเพิ่ม cyclophosphamide / rituximab ร่วมกับ GC`,
          pct: (total / 5) * 100,
          note: `Five-Factor Score (FFS 2009) = ${total}/5 (${verdict})`
        };
      }
      case 'hscore': {
        const total = HSCORE_FIELDS.reduce((s, f) => s + (Number(st.vals[f.id]) || 0), 0);
        const prob = hscoreProbability(total);
        const status = total < 150 ? 'green' : total < 169 ? 'amber' : 'red';
        const verdict = total >= 169 ? `High Probability of HLH/MAS (≥169)` : total >= 150 ? 'Borderline — Monitor Closely' : 'Low Probability (<150)';
        return {
          score: String(total),
          unit: `Prob ${prob}`,
          status,
          verdict,
          detail: `Estimated HLH/MAS probability: ${prob} (Optimal cutoff ≥169: Sens 93%, Spec 86%)`,
          pct: Math.min(100, (total / 250) * 100),
          note: `HScore (Fardet 2014) = ${total}/337 | Probability ≈ ${prob} (${verdict})`
        };
      }
    }
    return lastResult;
  }

  function updateUI() {
    lastResult = compute();
    const box = container.querySelector('#calc-score-box');
    box.className = `score-box status-${lastResult.status}`;
    box.querySelector('#calc-score-val').textContent = lastResult.score;
    box.querySelector('#calc-score-unit').textContent = lastResult.unit;
    box.querySelector('#calc-score-verdict').textContent = lastResult.verdict;
    box.querySelector('#calc-score-detail').textContent = lastResult.detail;
    const fill = box.querySelector('#calc-gauge-fill');
    fill.style.width = `${Math.max(0, Math.min(100, lastResult.pct))}%`;
    fill.style.background = lastResult.status === 'green' ? 'var(--green)' : lastResult.status === 'teal' ? 'var(--teal)' : lastResult.status === 'amber' ? 'var(--amber)' : lastResult.status === 'red' ? 'var(--red)' : 'var(--primary)';
    container.querySelector('#calc-sub-area').innerHTML = lastResult.subHtml || '';
  }

  container.innerHTML = `
    <div class="back-row">
      <button class="btn btn-ghost" id="btn-back-calc">${ICONS.back} กลับไปหน้าเครื่องคำนวณ</button>
      <div style="display:flex;gap:8px;">
        <button class="btn btn-secondary btn-sm" id="btn-pin-calc">${pinned ? ICONS.pinFilled : ICONS.pin} ${pinned ? 'ปักหมุดแล้ว' : 'ปักหมุด'}</button>
        <button class="btn btn-secondary btn-sm" id="btn-reset-calc">${ICONS.reset} รีเซ็ต</button>
      </div>
    </div>

    <div class="page-header" style="margin-bottom:16px;">
      <div>
        <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:6px;">
          <span class="badge badge-primary">${esc(calc.disease)}</span>
          <span class="badge badge-neutral">${esc(CALC_CATEGORIES.find(x => x.id === calc.category)?.label || calc.category)}</span>
        </div>
        <h1 class="page-title">${esc(calc.title)}</h1>
      </div>
    </div>

    <div class="workspace-grid">
      <div>${renderBodyHtml()}</div>
      <aside class="result-panel">
        <div class="score-box" id="calc-score-box">
          <div class="score-label-top">ผลการคำนวณ</div>
          <div class="score-big"><span id="calc-score-val">—</span> <span class="score-unit" id="calc-score-unit"></span></div>
          <div class="score-verdict" id="calc-score-verdict">—</div>
          <div class="score-sub" id="calc-score-detail"></div>
          <div class="gauge-wrap">
            <div class="gauge-bar"><div class="gauge-fill" id="calc-gauge-fill" style="width:0%"></div></div>
          </div>
        </div>
        <div id="calc-sub-area"></div>
        <div style="display:flex;flex-direction:column;gap:8px;">
          <button class="btn btn-primary" id="btn-copy-calc">${ICONS.copy} คัดลอกผลสำหรับ EMR</button>
          <div style="display:flex;gap:6px;">
            <input type="text" class="inline-input" id="calc-case-label" placeholder="ป้ายกำกับเคส (เช่น OPD #1)" style="flex:1;min-width:0;" />
            <button class="btn btn-secondary" id="btn-save-calc">${ICONS.save} บันทึก</button>
          </div>
        </div>
        <div class="card" style="padding:12px 14px;font-size:12px;color:var(--text-muted);">
          <strong>Reference:</strong> ${esc(calc.reference)}
        </div>
      </aside>
    </div>
  `;

  // Wire top buttons
  container.querySelector('#btn-back-calc').addEventListener('click', () => navigate('calculators'));
  container.querySelector('#btn-pin-calc').addEventListener('click', () => {
    const nowPinned = store.togglePin('calc:' + calc.id);
    toast(nowPinned ? 'ปักหมุดแล้ว' : 'เลิกปักหมุดแล้ว');
    renderCalculatorDetail(container, calcId, navigate);
  });
  container.querySelector('#btn-reset-calc').addEventListener('click', () => {
    calcState[calcId] = defaultStateFor(calcId);
    renderCalculatorDetail(container, calcId, navigate);
    toast('รีเซ็ตค่าเริ่มต้นแล้ว');
  });
  container.querySelector('#btn-copy-calc').addEventListener('click', () => copyText(lastResult.note, 'คัดลอกผลคำนวณแล้ว'));
  container.querySelector('#btn-save-calc').addEventListener('click', () => {
    const lbl = container.querySelector('#calc-case-label').value.trim();
    store.addHistory({
      kind: 'calc',
      itemId: calc.id,
      title: lbl ? `${calc.title} — ${lbl}` : calc.title,
      score: `${lastResult.score} ${lastResult.unit}`.trim(),
      verdict: lastResult.verdict,
      status: lastResult.status,
      note: lastResult.note,
    });
    toast('บันทึกผลลงประวัติแล้ว');
    window.dispatchEvent(new CustomEvent('rheumhub:history-updated'));
  });

  // Joint map trigger
  container.querySelector('#btn-open-joint-map')?.addEventListener('click', () => {
    openJointMapModal(st.jointMap, (tjc, sjc) => {
      st.tjc = tjc;
      st.sjc = sjc;
      renderCalculatorDetail(container, calcId, navigate);
    });
  });

  // Bind range + number pairs
  const fieldKeyMap = {
    f_tjc: 'tjc', f_sjc: 'sjc', f_gh: 'gh', f_esr: 'esr', f_crp: 'crp',
    f_ptga: 'ptga', f_phga: 'phga',
    q1: 'q1', q2: 'q2', q3: 'q3', q4: 'q4', q5: 'q5', q6: 'q6',
    a_back: 'back', a_stiff: 'stiff', a_ptga: 'ptga', a_per: 'per', a_crp: 'crp', a_esr: 'esr',
    d_tjc: 'tjc', d_sjc: 'sjc', d_pain: 'pain', d_ptga: 'ptga', d_crp: 'crp',
    eg_age: 'age', eg_scr: 'scr',
    sc_dose: 'dose', sc_days: 'days',
    sfi_prev: 'prevSledai', sfi_cur: 'curSledai', sfi_ppga: 'prevPga', sfi_cpga: 'curPga',
    ps_ptga: 'ptgaMm', ps_phga: 'phgaMm', ps_sf36: 'sf36Pcs', ps_sjc: 'sjc66', ps_tjc: 'tjc68', ps_lei: 'lei', ps_dac: 'dactylitis', ps_crp: 'crp',
    m_tjc: 'tjc', m_sjc: 'sjc', m_pasi: 'pasi', m_bsa: 'bsa', m_pain: 'painMm', m_ptga: 'ptgaMm', m_haq: 'haq', m_lei: 'lei',
  };
  Object.entries(fieldKeyMap).forEach(([domId, key]) => {
    const numEl = container.querySelector(`#${domId}`);
    const rngEl = container.querySelector(`#${domId}_r`);
    if (!numEl) return;
    const onVal = (v) => {
      const parsed = parseFloat(v);
      st[key] = isNaN(parsed) ? 0 : parsed;
      updateUI();
    };
    numEl.addEventListener('input', e => {
      if (rngEl) rngEl.value = e.target.value;
      onVal(e.target.value);
    });
    rngEl?.addEventListener('input', e => {
      numEl.value = e.target.value;
      onVal(e.target.value);
    });
  });

  // Unit selects
  ['f_crp_unit', 'a_crp_unit', 'd_crp_unit', 'ps_crp_unit'].forEach(uid => {
    container.querySelector(`#${uid}`)?.addEventListener('change', e => {
      const next = e.target.value;
      if (next !== st.crpUnit) {
        st.crp = next === 'mg/L' ? Math.round(st.crp * 10 * 10) / 10 : Math.round((st.crp / 10) * 100) / 100;
        st.crpUnit = next;
        renderCalculatorDetail(container, calcId, navigate);
      }
    });
  });
  container.querySelector('#a_floor')?.addEventListener('change', e => { st.floorCrp = e.target.checked; updateUI(); });

  // Checklist items
  container.querySelectorAll('[data-check-item]').forEach(cb => {
    cb.addEventListener('change', () => {
      const id = cb.dataset.checkItem;
      if (cb.checked) st.selected.add(id); else st.selected.delete(id);
      cb.closest('.compact-check-row').classList.toggle('selected', cb.checked);
      updateUI();
    });
  });

  // ESSDAI selects
  container.querySelectorAll('[data-essdai]').forEach(sel => {
    sel.addEventListener('change', () => {
      st.levels[sel.dataset.essdai] = Number(sel.value);
      updateUI();
    });
  });

  // mRSS buttons
  container.querySelectorAll('[data-mrss]').forEach(btn => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.mrss);
      const val = Number(btn.dataset.val);
      st.scores[idx] = val;
      btn.parentElement.querySelectorAll('.seg-btn').forEach(b => b.classList.toggle('active', Number(b.dataset.val) === val));
      updateUI();
    });
  });

  // HAQ buttons
  container.querySelectorAll('[data-haq]').forEach(btn => {
    btn.addEventListener('click', () => {
      const k = btn.dataset.haq;
      const val = Number(btn.dataset.val);
      st.scores[k] = val;
      btn.parentElement.querySelectorAll('.seg-btn').forEach(b => b.classList.toggle('active', Number(b.dataset.val) === val));
      updateUI();
    });
  });
  container.querySelectorAll('[data-haq-dev]').forEach(cb => {
    cb.addEventListener('change', () => {
      st.devices[cb.dataset.haqDev] = cb.checked;
      updateUI();
    });
  });

  // PASI
  container.querySelectorAll('[data-pasi-r]').forEach(btn => {
    btn.addEventListener('click', () => {
      const r = btn.dataset.pasiR;
      const f = btn.dataset.pasiF;
      const v = Number(btn.dataset.val);
      st[r][f] = v;
      btn.parentElement.querySelectorAll('.seg-btn').forEach(b => b.classList.toggle('active', Number(b.dataset.val) === v));
      updateUI();
    });
  });
  container.querySelectorAll('[data-pasi-area]').forEach(sel => {
    sel.addEventListener('change', () => {
      st[sel.dataset.pasiArea].a = Number(sel.value);
      updateUI();
    });
  });

  // eGFR / Gout
  container.querySelectorAll('[data-sex]').forEach(btn => {
    btn.addEventListener('click', () => {
      st.sex = btn.dataset.sex;
      container.querySelectorAll('[data-sex]').forEach(b => b.classList.toggle('active', b.dataset.sex === st.sex));
      updateUI();
    });
  });
  container.querySelectorAll('[data-gflag]').forEach(cb => {
    cb.addEventListener('change', () => {
      st[cb.dataset.gflag] = cb.checked;
      cb.closest('.compact-check-row').classList.toggle('selected', cb.checked);
      updateUI();
    });
  });

  // Steroid selects
  container.querySelector('#sc_from')?.addEventListener('change', e => { st.fromId = e.target.value; updateUI(); });
  container.querySelector('#sc_to')?.addEventListener('change', e => { st.targetId = e.target.value; updateUI(); });

  // BILAG-2004 grade buttons
  container.querySelectorAll('[data-bilag]').forEach(btn => {
    btn.addEventListener('click', () => {
      const sys = btn.dataset.bilag;
      const g = btn.dataset.grade;
      st.grades[sys] = g;
      btn.parentElement.querySelectorAll('.seg-btn').forEach(b => b.classList.toggle('active', b.dataset.grade === g));
      updateUI();
    });
  });

  // HScore selects
  container.querySelectorAll('[data-hscore]').forEach(sel => {
    sel.addEventListener('change', () => {
      st.vals[sel.dataset.hscore] = Number(sel.value);
      updateUI();
    });
  });

  updateUI();
}
