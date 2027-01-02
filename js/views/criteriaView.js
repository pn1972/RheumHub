import { CRITERIA_CATEGORIES, evaluateCriteria } from '../data/criteria.js';
import {
  getAllCriteria,
  getCriteriaById,
  getLocalCustomCriteria,
  deleteCustomCriteria,
  criteriaToExportObject,
} from '../data/criteriaStore.js';
import { openImportCriteriaModal, downloadJSONFile } from './criteriaBuilderView.js';
import { esc, store, copyText, toast, ICONS } from '../utils.js';

let activeCategory = 'all';
let searchQuery = '';
let criteriaStates = {}; // { [id]: { entryMet, sufficiencyMet, exclusions: Set, selected: Set } }

function getState(crit) {
  if (!criteriaStates[crit.id]) {
    criteriaStates[crit.id] = {
      entryMet: !crit.entryGate, // if no gate, true; if gate, let user confirm (actually default true? Better: default true with clear reminder checkbox or false? Default FALSE for strict accuracy, OR let clicking any option remind clearly!)
      sufficiencyMet: false,
      exclusions: new Set(),
      selected: new Set(),
    };
    // Make it effortless for clinicians testing scores: default entryMet = true ONLY if clearly shown as checked-by-default prerequisite they can uncheck
    if (crit.entryGate) criteriaStates[crit.id].entryMet = true;
  }
  return criteriaStates[crit.id];
}

export function renderCriteriaList(container, navigate) {
  const allCriteria = getAllCriteria();
  const localCustom = getLocalCustomCriteria();
  const q = searchQuery.trim().toLowerCase();
  const filtered = allCriteria.filter(c => {
    if (activeCategory !== 'all' && c.category !== activeCategory) return false;
    if (!q) return true;
    return (c.title + ' ' + c.disease + ' ' + c.summary + ' ' + c.shortTitle).toLowerCase().includes(q);
  });

  container.innerHTML = `
    <div class="page-header">
      <div>
        <h1 class="page-title">เกณฑ์การวินิจฉัยและจำแนกโรค</h1>
        <p class="page-subtitle">Diagnostic &amp; Classification Criteria ทางรูมาโตโลยี ${allCriteria.length} ชุด${localCustom.length ? ` (รวมเกณฑ์ที่เพิ่มเอง ${localCustom.length} ชุด)` : ''} คำนวณคะแนนสดพร้อมกฎ domain และ entry gate</p>
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
        <input type="search" class="inline-input" id="crit-filter-input" placeholder="กรองชื่อโรค เช่น SLE, GPA, Gout..." value="${esc(searchQuery)}" style="min-width:210px;" />
        <button class="btn btn-secondary btn-sm" id="btn-import-crit">Import JSON</button>
        ${localCustom.length ? `<button class="btn btn-secondary btn-sm" id="btn-export-custom">Export Custom (${localCustom.length})</button>` : ''}
        <button class="btn btn-primary btn-sm" id="btn-new-crit">+ เพิ่มเกณฑ์ใหม่</button>
      </div>
    </div>

    <div class="filter-bar">
      ${CRITERIA_CATEGORIES.map(cat => `
        <button class="chip ${activeCategory === cat.id ? 'active' : ''}" data-cat="${cat.id}">${esc(cat.label)}</button>
      `).join('')}
    </div>

    ${filtered.length === 0 ? `
      <div class="empty-state">
        <h4>ไม่พบเกณฑ์ที่ตรงกับคำค้น</h4>
        <p>ลองล้างคำค้น, เลือกหมวดหมู่ "ทั้งหมด" หรือกด "+ เพิ่มเกณฑ์ใหม่" เพื่อสร้างเกณฑ์จากบทความที่ตีพิมพ์ใหม่</p>
      </div>
    ` : `
      <div class="grid-3">
        ${filtered.map(c => {
          const pinned = store.isPinned('crit:' + c.id);
          return `
            <article class="card card-interactive tool-card" data-open-crit="${esc(c.id)}">
              <div class="tool-card-top">
                <h3 class="tool-card-title">${esc(c.shortTitle)}</h3>
                <button class="pin-btn ${pinned ? 'pinned' : ''}" data-pin="crit:${esc(c.id)}" title="${pinned ? 'เลิกปักหมุด' : 'ปักหมุด'}" aria-label="Pin">${pinned ? ICONS.pinFilled : ICONS.pin}</button>
              </div>
              <p class="tool-card-sub">${esc(c.summary)}</p>
              <div class="tool-card-meta">
                <span class="badge badge-primary">${esc(c.year)}</span>
                <span class="badge badge-neutral">${c.type === 'diagnostic' ? 'Diagnostic' : 'Classification'}</span>
                ${c.threshold !== undefined ? `<span class="badge badge-teal">≥ ${c.threshold} pts</span>` : ''}
                ${c.isCustom ? `<span class="badge badge-purple">Custom</span>` : ''}
                ${c.isPublishedCustom && !c.isCustom ? `<span class="badge badge-green">Published</span>` : ''}
              </div>
            </article>
          `;
        }).join('')}
      </div>
    `}
  `;

  container.querySelector('#btn-new-crit')?.addEventListener('click', () => navigate('criteria', 'new'));
  container.querySelector('#btn-import-crit')?.addEventListener('click', () => {
    openImportCriteriaModal(() => renderCriteriaList(container, navigate));
  });
  container.querySelector('#btn-export-custom')?.addEventListener('click', () => {
    const exported = localCustom.map(criteriaToExportObject);
    downloadJSONFile('custom_criteria.json', exported);
    toast(`ส่งออกเกณฑ์ Custom ${exported.length} ชุดแล้ว`);
  });

  container.querySelector('#crit-filter-input')?.addEventListener('input', e => {
    searchQuery = e.target.value;
    renderCriteriaList(container, navigate);
    const inp = container.querySelector('#crit-filter-input');
    inp.focus();
    inp.setSelectionRange(inp.value.length, inp.value.length);
  });

  container.querySelectorAll('[data-cat]').forEach(btn => {
    btn.addEventListener('click', () => {
      activeCategory = btn.dataset.cat;
      renderCriteriaList(container, navigate);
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

  container.querySelectorAll('[data-open-crit]').forEach(card => {
    card.addEventListener('click', () => navigate('criteria', card.dataset.openCrit));
  });
}

export function renderCriteriaDetail(container, critId, navigate) {
  const crit = getCriteriaById(critId);
  if (!crit) {
    renderCriteriaList(container, navigate);
    return;
  }

  const state = getState(crit);
  const pinned = store.isPinned('crit:' + crit.id);

  function updateResult() {
    const res = evaluateCriteria(crit, state);
    const box = container.querySelector('#crit-score-box');
    box.className = `score-box status-${res.status}`;
    box.querySelector('#crit-score-val').textContent = res.scoreText;
    box.querySelector('#crit-score-unit').textContent = res.unit || '';
    box.querySelector('#crit-score-verdict').textContent = res.verdict;
    box.querySelector('#crit-score-detail').textContent = res.detail;
    const fill = box.querySelector('#crit-gauge-fill');
    if (fill) {
      fill.style.width = `${Math.max(0, Math.min(100, res.progress))}%`;
      fill.style.background = res.status === 'green' ? 'var(--green)' : res.status === 'teal' ? 'var(--teal)' : res.status === 'red' ? 'var(--red)' : 'var(--amber)';
    }

    // Update domain badges
    for (const dom of crit.domains) {
      const b = container.querySelector(`[data-dom-pts="${dom.id}"]`);
      if (b) {
        const val = res.domainScores[dom.id] ?? 0;
        const formatted = Number.isInteger(val) ? (val > 0 ? `+${val}` : `${val}`) : (val > 0 ? `+${val.toFixed(1)}` : val.toFixed(1));
        b.textContent = `${formatted} pts`;
        b.classList.toggle('nonzero', val > 0);
        b.classList.toggle('neg', val < 0);
      }
    }
    return res;
  }

  function buildSummaryText() {
    const res = evaluateCriteria(crit, state);
    const chosen = [];
    for (const dom of crit.domains) {
      for (const opt of dom.options) {
        if (state.selected.has(opt.id)) {
          chosen.push(`• ${opt.label}`);
        }
      }
    }
    return [
      `${crit.title}`,
      `Result: ${res.verdict} (${res.scoreText} ${res.unit || ''})`.trim(),
      chosen.length ? `Selected items:\n${chosen.join('\n')}` : 'No items selected.',
      `Ref: ${crit.reference.text}`
    ].join('\n');
  }

  container.innerHTML = `
    <div class="back-row">
      <button class="btn btn-ghost" id="btn-back-crit">${ICONS.back} กลับไปหน้ารายการเกณฑ์</button>
      <div style="display:flex;gap:8px;flex-wrap:wrap;">
        <button class="btn btn-secondary btn-sm" id="btn-clone-crit" title="คัดลอกเป็นแม่แบบเพื่อสร้างเวอร์ชันใหม่">คัดลอกเป็นแม่แบบ</button>
        ${crit.isCustom ? `
          <button class="btn btn-secondary btn-sm" id="btn-edit-crit">แก้ไข</button>
          <button class="btn btn-secondary btn-sm" id="btn-export-one">Export JSON</button>
          <button class="btn btn-danger-ghost btn-sm" id="btn-delete-crit">ลบ</button>
        ` : ''}
        <button class="btn btn-secondary btn-sm" id="btn-pin-crit">${pinned ? ICONS.pinFilled : ICONS.pin} ${pinned ? 'ปักหมุดแล้ว' : 'ปักหมุด'}</button>
        <button class="btn btn-secondary btn-sm" id="btn-reset-crit">${ICONS.reset} รีเซ็ต</button>
      </div>
    </div>

    <div class="page-header" style="margin-bottom:16px;">
      <div>
        <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:6px;">
          <span class="badge badge-primary">${esc(crit.disease)}</span>
          <span class="badge badge-neutral">${crit.year}</span>
          <span class="badge badge-neutral">${crit.type === 'diagnostic' ? 'Diagnostic Criteria' : 'Classification Criteria'}</span>
          ${crit.isCustom ? `<span class="badge badge-purple">Custom Criteria</span>` : ''}
          ${crit.isPublishedCustom && !crit.isCustom ? `<span class="badge badge-green">Published Update</span>` : ''}
        </div>
        <h1 class="page-title">${esc(crit.title)}</h1>
      </div>
    </div>

    <div class="workspace-grid">
      <div class="criteria-main">
        ${crit.entryGate ? `
          <div class="domain-card" style="border-color:var(--accent);">
            <div class="domain-head" style="background:var(--accent-soft);">
              <div>
                <h4 class="domain-title">Entry Criterion (เงื่อนไขเริ่มต้นที่ต้องผ่าน)</h4>
                <div class="domain-hint">หากไม่ผ่านเงื่อนไขนี้จะไม่สามารถใช้เกณฑ์นี้ classify ได้</div>
              </div>
            </div>
            <label class="crit-option ${state.entryMet ? 'selected' : ''}" id="entry-gate-label">
              <input type="checkbox" id="entry-gate-cb" ${state.entryMet ? 'checked' : ''} />
              <div class="crit-option-body">
                <div class="crit-option-label">${esc(crit.entryGate.label)}</div>
                <div class="crit-option-desc">${esc(crit.entryGate.desc)}</div>
              </div>
            </label>
          </div>
        ` : ''}

        ${crit.sufficiency ? `
          <div class="domain-card" style="border-color:var(--green);">
            <div class="domain-head" style="background:var(--green-soft);">
              <div>
                <h4 class="domain-title">Sufficient Criterion (ยืนยันเกณฑ์ทันที)</h4>
                <div class="domain-hint">หากมีข้อนี้ ผ่านเกณฑ์ทันทีโดยไม่ต้องนับคะแนนส่วนอื่น</div>
              </div>
            </div>
            <label class="crit-option ${state.sufficiencyMet ? 'selected' : ''}" id="suff-label">
              <input type="checkbox" id="suff-cb" ${state.sufficiencyMet ? 'checked' : ''} />
              <div class="crit-option-body">
                <div class="crit-option-label">${esc(crit.sufficiency.label)}</div>
                <div class="crit-option-desc">${esc(crit.sufficiency.desc)}</div>
              </div>
            </label>
          </div>
        ` : ''}

        ${crit.exclusions ? `
          <div class="domain-card" style="border-color:var(--red);">
            <div class="domain-head" style="background:var(--red-soft);">
              <div>
                <h4 class="domain-title">Exclusion Criteria (เกณฑ์คัดออก)</h4>
                <div class="domain-hint">หากพบข้อใดข้อหนึ่งจะไม่เข้าเกณฑ์การจำแนกโรคนี้</div>
              </div>
            </div>
            <div class="domain-items">
              ${crit.exclusions.map((ex, i) => `
                <label class="crit-option ${state.exclusions.has(ex) ? 'selected' : ''}">
                  <input type="checkbox" data-excl="${i}" ${state.exclusions.has(ex) ? 'checked' : ''} />
                  <div class="crit-option-body">
                    <div class="crit-option-label">${esc(ex)}</div>
                  </div>
                </label>
              `).join('')}
            </div>
          </div>
        ` : ''}

        ${crit.domains.map(dom => `
          <div class="domain-card">
            <div class="domain-head">
              <div>
                <h4 class="domain-title">${esc(dom.title)}</h4>
                ${dom.hint ? `<div class="domain-hint">${esc(dom.hint)}</div>` : ''}
              </div>
              <span class="domain-pts" data-dom-pts="${dom.id}">0 pts</span>
            </div>
            <div class="domain-items">
              ${dom.options.map(opt => {
                const isSel = state.selected.has(opt.id);
                const wLabel = opt.weight === 0 && !opt.weightBx ? '0' : opt.weight > 0 ? `+${opt.weight}` : opt.weight < 0 ? `${opt.weight}` : (opt.weightBx ? `bx +${opt.weightBx}` : '0');
                return `
                  <label class="crit-option ${isSel ? 'selected' : ''}" data-opt-row="${opt.id}">
                    <input type="${dom.mode === 'radio' ? 'checkbox' : 'checkbox'}" data-dom="${dom.id}" data-mode="${dom.mode}" data-opt="${opt.id}" ${isSel ? 'checked' : ''} />
                    <div class="crit-option-body">
                      <div class="crit-option-label">${esc(opt.label)}</div>
                      ${opt.desc ? `<div class="crit-option-desc">${esc(opt.desc)}</div>` : ''}
                    </div>
                    ${dom.mode === 'radio' || opt.weight !== 0 || opt.weightBx ? `
                      <span class="crit-option-wt ${opt.weight < 0 ? 'negative' : ''}">${esc(wLabel)}</span>
                    ` : ''}
                  </label>
                `;
              }).join('')}
            </div>
          </div>
        `).join('')}
      </div>

      <aside class="result-panel">
        <div class="score-box" id="crit-score-box">
          <div class="score-label-top">ผลประเมินเกณฑ์</div>
          <div class="score-big"><span id="crit-score-val">0</span> <span class="score-unit" id="crit-score-unit"></span></div>
          <div class="score-verdict" id="crit-score-verdict">—</div>
          <div class="score-sub" id="crit-score-detail"></div>
          <div class="gauge-wrap">
            <div class="gauge-bar"><div class="gauge-fill" id="crit-gauge-fill" style="width:0%"></div></div>
          </div>
        </div>

        <div style="display:flex;flex-direction:column;gap:8px;">
          <button class="btn btn-primary" id="btn-copy-crit">${ICONS.copy} คัดลอกสรุปสำหรับบันทึก EMR</button>
          <button class="btn btn-secondary" id="btn-save-crit">${ICONS.save} บันทึกลงประวัติการประเมิน</button>
        </div>

        ${crit.pearl ? `
          <div class="callout callout-info" style="margin:0;">
            <span class="callout-icon">💡</span>
            <div><strong>Clinical Pearl:</strong> ${esc(crit.pearl)}</div>
          </div>
        ` : ''}

        <div class="card" style="padding:14px;">
          <div style="font-size:11.5px;font-weight:700;color:var(--text-muted);text-transform:uppercase;margin-bottom:5px;">Reference</div>
          <div style="font-size:12.5px;color:var(--text-secondary);line-height:1.45;">
            ${esc(crit.reference.text)}
            ${crit.reference.url ? `<div style="margin-top:6px;"><a href="${esc(crit.reference.url)}" target="_blank" rel="noopener noreferrer" style="display:inline-flex;align-items:center;gap:4px;font-weight:600;">เปิดเอกสารต้นทาง ${ICONS.ext}</a></div>` : ''}
          </div>
        </div>
      </aside>
    </div>
  `;

  // Wire events
  container.querySelector('#btn-back-crit').addEventListener('click', () => navigate('criteria'));
  container.querySelector('#btn-clone-crit')?.addEventListener('click', () => navigate('criteria', `clone:${crit.id}`));
  container.querySelector('#btn-edit-crit')?.addEventListener('click', () => navigate('criteria', `edit:${crit.id}`));
  container.querySelector('#btn-export-one')?.addEventListener('click', () => {
    downloadJSONFile(`${crit.id}.json`, criteriaToExportObject(crit));
    toast('ดาวน์โหลด JSON แล้ว');
  });
  container.querySelector('#btn-delete-crit')?.addEventListener('click', () => {
    if (confirm(`ยืนยันการลบเกณฑ์ "${crit.shortTitle}" ออกจากเบราว์เซอร์นี้?`)) {
      deleteCustomCriteria(crit.id);
      toast('ลบเกณฑ์เรียบร้อยแล้ว');
      navigate('criteria');
    }
  });
  container.querySelector('#btn-pin-crit').addEventListener('click', () => {
    const nowPinned = store.togglePin('crit:' + crit.id);
    toast(nowPinned ? 'ปักหมุดแล้ว' : 'เลิกปักหมุดแล้ว');
    renderCriteriaDetail(container, critId, navigate);
  });
  container.querySelector('#btn-reset-crit').addEventListener('click', () => {
    criteriaStates[crit.id] = { entryMet: true, sufficiencyMet: false, exclusions: new Set(), selected: new Set() };
    renderCriteriaDetail(container, critId, navigate);
    toast('รีเซ็ตเกณฑ์เรียบร้อย');
  });
  container.querySelector('#btn-copy-crit').addEventListener('click', () => copyText(buildSummaryText(), 'คัดลอกสรุปเกณฑ์แล้ว'));
  container.querySelector('#btn-save-crit').addEventListener('click', () => {
    const res = evaluateCriteria(crit, state);
    store.addHistory({
      kind: 'criteria',
      itemId: crit.id,
      title: crit.shortTitle,
      score: `${res.scoreText} ${res.unit || ''}`.trim(),
      verdict: res.verdict,
      status: res.status,
      note: buildSummaryText(),
    });
    toast('บันทึกลงประวัติเรียบร้อย');
    window.dispatchEvent(new CustomEvent('rheumhub:history-updated'));
  });

  container.querySelector('#entry-gate-cb')?.addEventListener('change', e => {
    state.entryMet = e.target.checked;
    container.querySelector('#entry-gate-label').classList.toggle('selected', state.entryMet);
    updateResult();
  });

  container.querySelector('#suff-cb')?.addEventListener('change', e => {
    state.sufficiencyMet = e.target.checked;
    container.querySelector('#suff-label').classList.toggle('selected', state.sufficiencyMet);
    updateResult();
  });

  container.querySelectorAll('[data-excl]').forEach(cb => {
    cb.addEventListener('change', () => {
      const ex = crit.exclusions[Number(cb.dataset.excl)];
      if (cb.checked) state.exclusions.add(ex);
      else state.exclusions.delete(ex);
      cb.closest('.crit-option').classList.toggle('selected', cb.checked);
      updateResult();
    });
  });

  container.querySelectorAll('[data-opt]').forEach(cb => {
    cb.addEventListener('change', () => {
      const domId = cb.dataset.dom;
      const mode = cb.dataset.mode;
      const optId = cb.dataset.opt;
      if (mode === 'radio') {
        // Toggle behavior: allow deselecting in radio domains
        const dom = crit.domains.find(d => d.id === domId);
        for (const o of dom.options) {
          if (o.id !== optId) {
            state.selected.delete(o.id);
            const other = container.querySelector(`[data-opt="${o.id}"]`);
            if (other) {
              other.checked = false;
              other.closest('.crit-option').classList.remove('selected');
            }
          }
        }
      }
      if (cb.checked) state.selected.add(optId);
      else state.selected.delete(optId);
      cb.closest('.crit-option').classList.toggle('selected', cb.checked);
      updateResult();
    });
  });

  updateResult();
}
