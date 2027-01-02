// Shared Utilities, Storage, UI Helpers & Icons

const STORAGE_KEYS = {
  theme: 'rheumhub_theme',
  lang: 'rheumhub_lang',
  pins: 'rheumhub_pins',
  bookmarks: 'rheumhub_bookmarks',
  history: 'rheumhub_history',
  cachedUpdates: 'rheumhub_live_updates_v1',
  schedule: 'rheumhub_schedule_v1',
  customCriteria: 'rheumhub_custom_criteria_v1',
};

export function loadJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export function saveJSON(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore quota errors
  }
}

export const store = {
  getTheme: () => localStorage.getItem(STORAGE_KEYS.theme) || 'light',
  setTheme: (t) => localStorage.setItem(STORAGE_KEYS.theme, t),

  getLang: () => localStorage.getItem(STORAGE_KEYS.lang) || 'th',
  setLang: (l) => localStorage.setItem(STORAGE_KEYS.lang, l),

  getPins: () => loadJSON(STORAGE_KEYS.pins, ['crit:sle-2019', 'crit:ra-2010', 'calc:das28', 'calc:sledai-2k']),
  togglePin(id) {
    const pins = new Set(this.getPins());
    if (pins.has(id)) pins.delete(id);
    else pins.add(id);
    const arr = Array.from(pins);
    saveJSON(STORAGE_KEYS.pins, arr);
    return pins.has(id);
  },
  isPinned(id) {
    return this.getPins().includes(id);
  },

  getBookmarks: () => loadJSON(STORAGE_KEYS.bookmarks, []),
  toggleBookmark(article) {
    const list = this.getBookmarks();
    const idx = list.findIndex(x => x.id === article.id);
    let saved = false;
    if (idx >= 0) {
      list.splice(idx, 1);
    } else {
      list.unshift({ ...article, savedAt: new Date().toISOString() });
      saved = true;
    }
    saveJSON(STORAGE_KEYS.bookmarks, list);
    return saved;
  },
  isBookmarked(id) {
    return this.getBookmarks().some(x => x.id === id);
  },

  getHistory: () => loadJSON(STORAGE_KEYS.history, []),
  addHistory(entry) {
    const list = this.getHistory();
    list.unshift({
      id: 'h_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
      timestamp: new Date().toISOString(),
      ...entry,
    });
    saveJSON(STORAGE_KEYS.history, list.slice(0, 60));
  },
  removeHistory(id) {
    const list = this.getHistory().filter(x => x.id !== id);
    saveJSON(STORAGE_KEYS.history, list);
  },
  clearHistory() {
    saveJSON(STORAGE_KEYS.history, []);
  },

  getCachedUpdates: () => loadJSON(STORAGE_KEYS.cachedUpdates, null),
  setCachedUpdates(payload) {
    try {
      localStorage.setItem(STORAGE_KEYS.cachedUpdates, JSON.stringify(payload));
    } catch {
      // If quota exceeded on large 150–400 item syncs, store compact abstracts so sync still persists
      try {
        const compact = {
          ...payload,
          items: (payload.items || []).map(it => ({
            ...it,
            abstract: it.abstract ? String(it.abstract).slice(0, 700) : '',
          })),
        };
        localStorage.setItem(STORAGE_KEYS.cachedUpdates, JSON.stringify(compact));
      } catch {
        // Last resort: drop abstracts from cache
        try {
          const minimal = {
            ...payload,
            items: (payload.items || []).slice(0, 250).map(({ abstract, ...rest }) => rest),
          };
          localStorage.setItem(STORAGE_KEYS.cachedUpdates, JSON.stringify(minimal));
        } catch {
          // ignore if storage unavailable
        }
      }
    }
  },

  getSchedule: () => loadJSON(STORAGE_KEYS.schedule, {
    auto_sync_enabled: true,
    auto_sync_time: '07:00',
    days_window: 30,
    last_auto_sync: null,
    last_auto_sync_count: 0,
    last_auto_sync_status: 'waiting',
  }),
  setSchedule: (cfg) => saveJSON(STORAGE_KEYS.schedule, cfg),

  getCustomCriteria: () => {
    const data = loadJSON(STORAGE_KEYS.customCriteria, []);
    return Array.isArray(data) ? data : [];
  },
  setCustomCriteria: (list) => saveJSON(STORAGE_KEYS.customCriteria, Array.isArray(list) ? list : []),
};

export function esc(str) {
  if (str === null || str === undefined) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function toast(message) {
  const container = document.getElementById('toast-container');
  if (!container) return;
  const el = document.createElement('div');
  el.className = 'toast';
  el.textContent = message;
  container.appendChild(el);
  setTimeout(() => {
    el.style.opacity = '0';
    el.style.transition = 'opacity 0.25s';
    setTimeout(() => el.remove(), 260);
  }, 2400);
}

export async function copyText(text, successMsg = 'คัดลอกข้อความแล้ว') {
  try {
    await navigator.clipboard.writeText(text);
    toast(successMsg);
  } catch {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.left = '-9999px';
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    ta.remove();
    toast(successMsg);
  }
}

export function formatDate(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  if (isNaN(d.getTime())) return iso;
  return d.toLocaleDateString('th-TH', { year: 'numeric', month: 'short', day: 'numeric' });
}

export function openModal(title, bodyHtml, footHtml = '') {
  const modal = document.getElementById('detail-modal');
  document.getElementById('detail-modal-title').textContent = title;
  document.getElementById('detail-modal-body').innerHTML = bodyHtml;
  document.getElementById('detail-modal-foot').innerHTML = footHtml;
  modal.classList.remove('hidden');
}

export function closeModal() {
  document.getElementById('detail-modal').classList.add('hidden');
}

export const ICONS = {
  pin: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>`,
  pinFilled: `<svg viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>`,
  copy: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="14" height="14" x="8" y="8" rx="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg>`,
  reset: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/></svg>`,
  back: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"/></svg>`,
  ext: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/></svg>`,
  bookmark: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z"/></svg>`,
  bookmarkFilled: `<svg viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z"/></svg>`,
  refresh: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16"/><path d="M16 16h5v5"/></svg>`,
  save: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/></svg>`,
};
