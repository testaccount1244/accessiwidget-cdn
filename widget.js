/*!
 * AccessiWidget v4.0 — Professional Edition
 * ADA / WCAG 2.1 AA / GDPR / CCPA
 * Usage: <script src="widget.js" data-key="AW-XXXX-XXXX-XXXX"
 *                data-color="#1a56db" data-position="bottom-right"
 *                data-brand="AccessiWidget"
 *                data-brand-url="https://accessiwidget.io"
 *                async></script>
 *
 * White-label (premium): set data-brand and data-brand-url to your own values.
 */
(function () {
  'use strict';

  /* ── Config ─────────────────────────────────────────────── */
  const SCRIPT    = document.currentScript || document.querySelector('script[data-key]');
  const KEY       = SCRIPT && SCRIPT.getAttribute('data-key');
  const COLOR     = (SCRIPT && SCRIPT.getAttribute('data-color'))     || '#1a56db';
  const POSITION  = (SCRIPT && SCRIPT.getAttribute('data-position'))  || 'bottom-right';
  const BRAND     = (SCRIPT && SCRIPT.getAttribute('data-brand'))     || 'AccessiWidget';
  const BRAND_URL = (SCRIPT && SCRIPT.getAttribute('data-brand-url')) || 'https://accessiwidget.io';
  const SYMBOL    = (SCRIPT && SCRIPT.getAttribute('data-symbol'))    || 'accessibility';
  const API_URL = 'http://s677408427.onlinehome.us/validate.php';

  /* ── Symbol SVG map ─────────────────────────────────────── */
  const SYMBOL_SVGS = {
    'accessibility': `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="4" r="1.5" fill="currentColor" stroke="none"/><path d="M9 9h6l-1 5H9z"/><path d="M9 14l-1 5h8l1-3"/><path d="M7 9a5 5 0 104.5 7.5"/></svg>`,
    'vision':        `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7-10-7-10-7z"/></svg>`,
    'inclusive':     `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2z"/><path d="M8 12h8M12 8l4 4-4 4"/></svg>`,
    'settings':      `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 012.83-2.83l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z"/></svg>`,
    'star':          `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>`,
  };

  function getFabSvg() {
    return SYMBOL_SVGS[SYMBOL] || SYMBOL_SVGS['accessibility'];
  }

  const CACHE_KEY  = 'aw_v4_' + KEY;
  const PREFS_KEY  = 'aw_prefs_v4';
  const CACHE_TTL  = 24 * 60 * 60 * 1000; // 24 hrs

  if (!KEY) return;
  if (document.getElementById('aw-widget')) return; // prevent double-load

  /* ── License validation ──────────────────────────────────── */
  function getCached() {
    try {
      const raw = localStorage.getItem(CACHE_KEY);
      if (!raw) return null;
      const d = JSON.parse(raw);
      if (Date.now() - d.ts > CACHE_TTL) { localStorage.removeItem(CACHE_KEY); return null; }
      return d;
    } catch { return null; }
  }

function setCached(active, plan, brandName, brandUrl) {
  try { localStorage.setItem(CACHE_KEY, JSON.stringify({ active, plan, brandName, brandUrl, ts: Date.now() })); } catch {}
}

async function validate() {
  const cached = getCached();
  if (cached !== null) {
    if (cached.active) initWidget(cached.brandName, cached.brandUrl);
    return;
  }
  try {
    const ctrl = new AbortController();
    const tid  = setTimeout(() => ctrl.abort(), 4000);
    const res  = await fetch(API_URL, {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify({ key: KEY, domain: location.hostname }),
      signal:  ctrl.signal,
    });
    clearTimeout(tid);
    const data = await res.json();
    // Use server-enforced branding; fall back to HTML attributes only if server didn't send them
    const resolvedBrandName = data.brand_name || BRAND;
    const resolvedBrandUrl  = data.brand_url  || BRAND_URL;
    setCached(data.active, data.plan, resolvedBrandName, resolvedBrandUrl);
    if (data.active) initWidget(resolvedBrandName, resolvedBrandUrl);
  } catch {
    // Network error or timeout — fail open, use HTML attributes as fallback
    setCached(true, 'unknown', BRAND, BRAND_URL);
    initWidget(BRAND, BRAND_URL);
  }
}

  /* ── Prefs ───────────────────────────────────────────────── */
  function loadPrefs() { try { return JSON.parse(localStorage.getItem(PREFS_KEY) || '{}'); } catch { return {}; } }
  function savePrefs(p) { try { localStorage.setItem(PREFS_KEY, JSON.stringify(p)); } catch {} }

  /* ── Profile & adjustment definitions ───────────────────── */
  const PROFILES = [
    {
      id: 'seizure', label: 'Seizure Safe Profile',
      desc: 'Clear flashes & reduces color',
      icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/></svg>`,
      adj: ['stop-anim', 'no-flicker', 'low-saturation'],
    },
    {
      id: 'vision', label: 'Vision Impaired Profile',
      desc: "Enhances website's visuals",
      icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="3"/><path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7-10-7-10-7z"/></svg>`,
      adj: ['contrast', 'readable-font', 'large-text'],
    },
    {
      id: 'adhd', label: 'ADHD Friendly Profile',
      desc: 'More focus & fewer distractions',
      icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/></svg>`,
      adj: ['reading-guide', 'stop-anim', 'low-saturation'],
    },
    {
      id: 'cognitive', label: 'Cognitive Disability Profile',
      desc: 'Assists with reading & focusing',
      icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="9"/><path d="M12 8v4l3 3"/></svg>`,
      adj: ['readable-font', 'highlight-links', 'left-align'],
    },
    {
      id: 'motor', label: 'Keyboard Navigation (Motor)',
      desc: 'Use website with the keyboard',
      icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="2" y="6" width="20" height="12" rx="2"/><path d="M6 10h.01M10 10h.01M14 10h.01M18 10h.01M6 14h12"/></svg>`,
      adj: ['keyboard-nav', 'focus', 'large-cursor'],
    },
    {
      id: 'blind', label: 'Blind Users (Screen Reader)',
      desc: 'Optimise website for screen readers',
      icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M9 18l3-3 3 3M3 9l9 9 9-9"/></svg>`,
      adj: ['keyboard-nav', 'focus', 'highlight-links'],
    },
    {
      id: 'older', label: 'Older Adults',
      desc: 'Enhance visibility and reading comfort',
      icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="7" r="4"/><path d="M6 21v-2a6 6 0 0112 0v2"/><path d="M9 14s0 3 3 3 3-3 3-3"/></svg>`,
      adj: ['large-text', 'readable-font', 'contrast'],
    },
    {
      id: 'dyslexia', label: 'Dyslexia Friendly',
      desc: 'Improves readability for dyslexia',
      icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 7h16M4 12h10M4 17h13"/></svg>`,
      adj: ['dyslexia-font', 'text-spacing', 'highlight-links'],
    },
  ];

  /* Content adjustments — shown as icon tiles (accessiBe style) */
  const CONTENT_ADJ = [
    { id: 'content-scaling', label: 'Content Scaling', type: 'stepper',
      icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/></svg>` },
    { id: 'readable-font',   label: 'Readable Font',   type: 'toggle',
      icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 6h16M4 12h16M4 18h7"/><path d="M19 15l-3 3 3 3"/></svg>` },
    { id: 'dyslexia-font',   label: 'Dyslexia Font',   type: 'toggle',
      icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2"/><rect x="9" y="3" width="6" height="4" rx="1"/></svg>` },
    { id: 'highlight-titles',label: 'Highlight Titles', type: 'toggle',
      icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 6h16M4 10h16M4 14h8"/></svg>` },
    { id: 'highlight-links', label: 'Highlight Links',  type: 'toggle',
      icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M10 13a5 5 0 007.54.54l3-3a5 5 0 00-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 00-7.54-.54l-3 3a5 5 0 007.07 7.07l1.71-1.71"/></svg>` },
    { id: 'text-magnifier',  label: 'Text Magnifier',  type: 'toggle',
      icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="11" cy="11" r="7"/><path d="M16.5 16.5l4 4"/><path d="M11 8v6M8 11h6"/></svg>` },
    { id: 'font-size',       label: 'Font Sizing',      type: 'stepper',
      icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 20h4l8-12"/><path d="M15 8l5 12h-4"/><path d="M12 14h6"/></svg>` },
    { id: 'line-height',     label: 'Line Height',      type: 'stepper',
      icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 6h16M4 10h10M4 14h14M4 18h8"/><path d="M20 8l-2-2-2 2M20 16l-2 2-2-2"/></svg>` },
    { id: 'text-spacing',    label: 'Letter Spacing',   type: 'stepper',
      icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 6h16M4 18h16M8 12h8"/><path d="M6 9l-2 3 2 3M18 9l2 3-2 3"/></svg>` },
  ];

  /* Visual/colour adjustments */
  const VISUAL_ADJ = [
    { id: 'contrast',       label: 'High Contrast',
      icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="9"/><path d="M12 3v18" fill="none"/><path d="M12 3a9 9 0 010 18z" fill="currentColor" stroke="none"/></svg>` },
    { id: 'low-saturation', label: 'Low Saturation',
      icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="9"/><path d="M9 9h6M9 12h6M9 15h3"/></svg>` },
    { id: 'dark-mode',      label: 'Dark Mode',
      icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z"/></svg>` },
    { id: 'grayscale',      label: 'Grayscale',
      icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M3 15h18M9 3v18M15 3v18"/></svg>` },
    { id: 'invert',         label: 'Invert Colors',
      icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 3v18M5 7l7-4 7 4v10l-7 4-7-4z"/></svg>` },
    { id: 'hide-images',    label: 'Hide Images',
      icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 21l6-6 4 4 4-5 4 7"/><line x1="1" y1="1" x2="23" y2="23"/></svg>` },
  ];

  /* Orientation adjustments */
  const ORIENT_ADJ = [
    { id: 'reading-guide',  label: 'Reading Guide',
      icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 12h18M3 6h18M3 18h10"/></svg>` },
    { id: 'reading-mask',   label: 'Reading Mask',
      icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="2" y="9" width="20" height="6" rx="1"/><path d="M2 4h20M2 20h20"/></svg>` },
    { id: 'highlight-focus',label: 'Focus Highlight',
      icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 2l2 7h7l-5.5 4 2 7L12 16l-5.5 4 2-7L3 9h7z"/></svg>` },
    { id: 'large-cursor',   label: 'Large Cursor',
      icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 4l7 19 3-7 7-3z"/></svg>` },
    { id: 'keyboard-nav',   label: 'Keyboard Nav',
      icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="2" y="6" width="20" height="12" rx="2"/><path d="M6 10h.01M10 10h.01M14 10h.01M18 10h.01M8 14h8"/></svg>` },
    { id: 'stop-anim',      label: 'Stop Animations',
      icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>` },
  ];

  /* ── Adjustment effect map ───────────────────────────────── */
  function applyAdj(id, on) {
    const b = document.body;
    on ? b.classList.add('aw-' + id) : b.classList.remove('aw-' + id);

    if (id === 'reading-mask')  toggleReadingMask(on);
    if (id === 'reading-guide') toggleReadingGuide(on);
    if (id === 'text-magnifier')toggleMagnifier(on);
    if (id === 'dark-mode')     applyDarkMode(on);
  }

  function applyAllPrefs(prefs) {
    (prefs.adj || []).forEach(id => applyAdj(id, true));
    if (prefs.fontSize)    document.documentElement.style.fontSize    = prefs.fontSize + '%';
    if (prefs.lineHeight)  document.documentElement.style.lineHeight  = prefs.lineHeight;
    if (prefs.textSpacing) document.documentElement.style.letterSpacing = prefs.textSpacing + 'em';
    if (prefs.contentScale)document.documentElement.style.zoom = (prefs.contentScale / 100);
  }

  /* ── Feature: Reading mask ───────────────────────────────── */
  let _maskFn;
  function toggleReadingMask(on) {
    let el = document.getElementById('aw-mask-top');
    let el2 = document.getElementById('aw-mask-bot');
    if (on && !el) {
      el  = Object.assign(document.createElement('div'), { id:'aw-mask-top' });
      el2 = Object.assign(document.createElement('div'), { id:'aw-mask-bot' });
      const base = 'position:fixed;left:0;right:0;background:rgba(0,0,0,0.45);pointer-events:none;z-index:2147483640;';
      el.style.cssText  = base + 'top:0;height:0';
      el2.style.cssText = base + 'bottom:0;top:0';
      document.body.appendChild(el); document.body.appendChild(el2);
      _maskFn = e => {
        const y = e.clientY; const h = 40;
        el.style.height  = Math.max(0, y - h) + 'px';
        el2.style.top    = (y + h) + 'px';
      };
      document.addEventListener('mousemove', _maskFn);
    } else if (!on) {
      if (el) el.remove(); if (el2) el2.remove();
      if (_maskFn) { document.removeEventListener('mousemove', _maskFn); _maskFn = null; }
    }
  }

  /* ── Feature: Reading guide (line highlighter) ───────────── */
  let _guideFn;
  function toggleReadingGuide(on) {
    let el = document.getElementById('aw-guide');
    if (on && !el) {
      el = Object.assign(document.createElement('div'), { id:'aw-guide' });
      el.style.cssText = `position:fixed;left:0;right:0;height:2px;background:${COLOR};z-index:2147483640;pointer-events:none;transition:top .06s ease-out`;
      document.body.appendChild(el);
      _guideFn = e => el.style.top = e.clientY + 'px';
      document.addEventListener('mousemove', _guideFn);
    } else if (!on && el) {
      el.remove();
      if (_guideFn) { document.removeEventListener('mousemove', _guideFn); _guideFn = null; }
    }
  }

  /* ── Feature: Text magnifier tooltip ────────────────────────  */
  let _magFn;
  function toggleMagnifier(on) {
    let box = document.getElementById('aw-magnifier');
    if (on && !box) {
      box = Object.assign(document.createElement('div'), { id:'aw-magnifier' });
      box.style.cssText = 'position:fixed;max-width:320px;background:#000;color:#fff;padding:8px 12px;border-radius:8px;font-size:18px;line-height:1.5;pointer-events:none;z-index:2147483645;display:none;word-break:break-word';
      document.body.appendChild(box);
      _magFn = e => {
        const t = e.target;
        const txt = (t.innerText || t.textContent || '').trim().slice(0, 120);
        if (txt && t.id !== 'aw-magnifier') {
          box.textContent = txt;
          box.style.display = 'block';
          box.style.left = Math.min(e.clientX + 14, window.innerWidth - 340) + 'px';
          box.style.top  = Math.max(e.clientY - 70, 10) + 'px';
        } else { box.style.display = 'none'; }
      };
      document.addEventListener('mouseover', _magFn);
    } else if (!on && box) {
      box.remove();
      if (_magFn) { document.removeEventListener('mouseover', _magFn); _magFn = null; }
    }
  }

  /* ── Feature: Dark mode (smart — excludes widget itself) ───── */
  function applyDarkMode(on) {
    let tag = document.getElementById('aw-dark-style');
    if (on && !tag) {
      tag = document.createElement('style'); tag.id = 'aw-dark-style';
      tag.textContent = `
        body.aw-dark-mode { background:#121212!important; color:#efefef!important; }
        body.aw-dark-mode *:not(#aw-widget):not(#aw-widget *):not(#aw-magnifier):not(#aw-guide) {
          background-color:#1e1e1e!important; color:#efefef!important; border-color:#444!important;
        }
        body.aw-dark-mode a { color:#7db3ff!important; }
        body.aw-dark-mode input,body.aw-dark-mode select,body.aw-dark-mode textarea { background:#2a2a2a!important; }
      `;
      document.head.appendChild(tag);
    } else if (!on && tag) { tag.remove(); }
  }

  /* ── Stepper state ───────────────────────────────────────── */
  const STEPPERS = {
    'content-scaling': { min: 80,  max: 150, step: 10, unit: '%',  default: 100,
      apply: v => document.documentElement.style.zoom = v / 100, prefKey: 'contentScale' },
    'font-size':       { min: 80,  max: 200, step: 10, unit: '%',  default: 100,
      apply: v => document.documentElement.style.fontSize = v + '%', prefKey: 'fontSize' },
    'line-height':     { min: 1.0, max: 2.6, step: 0.2, unit: '',  default: 1.5,
      apply: v => document.documentElement.style.lineHeight = v, prefKey: 'lineHeight' },
    'text-spacing':    { min: 0,   max: 0.3, step: 0.05, unit: 'em', default: 0,
      apply: v => document.documentElement.style.letterSpacing = v + 'em', prefKey: 'textSpacing' },
  };

  /* ── Styles ──────────────────────────────────────────────── */
  function injectStyles() {
    if (document.getElementById('aw-css')) return;
    const C = COLOR;
    const s = document.createElement('style');
    s.id = 'aw-css';
    s.textContent = `
/* ── Page-level adjustments ── */
body.aw-contrast      { filter: contrast(1.6) !important; }
body.aw-low-saturation{ filter: saturate(0.4) !important; }
body.aw-grayscale     { filter: grayscale(1) !important; }
body.aw-invert        { filter: invert(1) hue-rotate(180deg) !important; }
body.aw-readable-font *  { font-family: Arial, Helvetica, sans-serif !important; }
body.aw-dyslexia-font *  { font-family: "OpenDyslexic", "Comic Sans MS", cursive !important; }
body.aw-left-align *     { text-align: left !important; }
body.aw-hide-images img  { visibility: hidden !important; }
body.aw-no-flicker *     { background-attachment: scroll !important; animation: none !important; }
body.aw-stop-anim *, body.aw-stop-anim *::before, body.aw-stop-anim *::after { animation: none !important; transition: none !important; }
body.aw-highlight-links a { outline: 3px solid #f5a623 !important; background: rgba(245,166,35,.18) !important; border-radius: 2px !important; }
body.aw-highlight-titles h1,body.aw-highlight-titles h2,body.aw-highlight-titles h3,body.aw-highlight-titles h4 {
  outline: 2px solid ${C} !important; outline-offset: 2px !important; }
body.aw-keyboard-nav *:focus { outline: 3px solid ${C} !important; outline-offset: 2px !important; }
body.aw-highlight-focus *:focus-visible { outline: 4px solid #ff6b35 !important; outline-offset: 3px !important; }
body.aw-large-text    { font-size: 120% !important; }
body.aw-text-spacing  * { letter-spacing: 0.12em !important; word-spacing: 0.16em !important; }
body.aw-large-cursor, body.aw-large-cursor * {
  cursor: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='36' height='36'%3E%3Cpolygon points='4,2 4,28 11,21 16,32 20,30 15,19 24,19' fill='${encodeURIComponent(C)}' stroke='white' stroke-width='1.5'/%3E%3C/svg%3E") 4 2, auto !important; }

/* ── Widget container ── */
#aw-widget {
  position: fixed; z-index: 2147483647;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Arial, sans-serif;
  font-size: 14px; line-height: 1.4;
  --aw-c: ${C};
}
#aw-widget.aw-br { bottom: 24px; right: 24px; }
#aw-widget.aw-bl { bottom: 24px; left:  24px; }
#aw-widget.aw-tr { top:    24px; right: 24px; }
#aw-widget.aw-tl { top:    24px; left:  24px; }

/* ── FAB trigger button ── */
#aw-fab {
  width: 56px; height: 56px; border-radius: 50%;
  background: var(--aw-c); color: #fff; border: none; cursor: pointer;
  display: flex; align-items: center; justify-content: center;
  box-shadow: 0 4px 20px rgba(0,0,0,.3);
  transition: transform .2s, box-shadow .2s;
}
#aw-fab:hover { transform: scale(1.08); box-shadow: 0 6px 24px rgba(0,0,0,.35); }
#aw-fab:focus { outline: 3px solid #f5a623; outline-offset: 3px; }
#aw-fab svg   { width: 28px; height: 28px; }

/* ── Panel (full-height sidebar style like accessiBe) ── */
#aw-panel {
  position: fixed; top: 0; bottom: 0;
  width: 370px; max-width: 95vw;
  background: #fff; color: #222;
  box-shadow: 0 0 60px rgba(0,0,0,.22);
  display: none; flex-direction: column;
  overflow: hidden;
  transition: right .3s cubic-bezier(.4,0,.2,1), left .3s cubic-bezier(.4,0,.2,1);
}
#aw-widget.aw-br #aw-panel, #aw-widget.aw-tr #aw-panel { right: -400px; left: auto; }
#aw-widget.aw-bl #aw-panel, #aw-widget.aw-tl #aw-panel { left: -400px;  right: auto; }

#aw-panel.aw-open { display: flex; }
#aw-widget.aw-br #aw-panel.aw-open, #aw-widget.aw-tr #aw-panel.aw-open { right: 0; }
#aw-widget.aw-bl #aw-panel.aw-open, #aw-widget.aw-tl #aw-panel.aw-open { left: 0; }

/* ── Panel header ── */
#aw-hd {
  background: var(--aw-c); color: #fff;
  padding: 0 20px;
  flex-shrink: 0;
}
#aw-hd-top {
  height: 52px; display: flex; align-items: center; justify-content: space-between;
}
#aw-hd-title { font-size: 17px; font-weight: 700; letter-spacing: -.01em; }
#aw-hd-close {
  background: rgba(255,255,255,.15); border: none; color: #fff;
  width: 30px; height: 30px; border-radius: 50%; cursor: pointer;
  font-size: 18px; display: flex; align-items: center; justify-content: center;
  transition: background .15s;
}
#aw-hd-close:hover { background: rgba(255,255,255,.28); }

#aw-hd-actions {
  display: flex; gap: 8px; padding-bottom: 14px;
}
.aw-hd-pill {
  background: rgba(255,255,255,.15); color: #fff; border: none;
  border-radius: 100px; padding: 6px 14px; font-size: 12px; font-weight: 600;
  cursor: pointer; display: flex; align-items: center; gap: 6px;
  transition: background .15s; font-family: inherit; white-space: nowrap;
}
.aw-hd-pill:hover { background: rgba(255,255,255,.28); }
.aw-hd-pill svg { width: 13px; height: 13px; }

/* ── Dictionary search ── */
#aw-dict-wrap {
  background: rgba(255,255,255,.12);
  margin: 0 0 14px; border-radius: 8px;
  display: flex; align-items: center; gap: 8px; padding: 9px 12px;
}
#aw-dict-wrap svg { width: 15px; height: 15px; flex-shrink: 0; opacity: .8; }
#aw-dict-input {
  background: none; border: none; outline: none; color: #fff; font-size: 13px;
  flex: 1; font-family: inherit;
}
#aw-dict-input::placeholder { color: rgba(255,255,255,.65); }

/* ── Panel body ── */
#aw-body { flex: 1; overflow-y: auto; background: #f5f6fa; }
#aw-body::-webkit-scrollbar { width: 5px; }
#aw-body::-webkit-scrollbar-thumb { background: #ccc; border-radius: 4px; }

/* ── Sections ── */
.aw-section {
  background: #fff; margin: 12px; border-radius: 12px;
  box-shadow: 0 1px 4px rgba(0,0,0,.06);
  overflow: hidden;
}
.aw-section-title {
  font-size: 13px; font-weight: 700; color: #111;
  padding: 14px 18px 10px;
}

/* ── Profile rows (accessiBe style: OFF/ON toggle left, text middle, icon right) ── */
.aw-profile-row {
  display: flex; align-items: center; gap: 12px;
  padding: 12px 18px; border-top: 1px solid #f0f0f0;
  cursor: pointer; transition: background .12s;
}
.aw-profile-row:hover { background: #f9f9fb; }
.aw-profile-text { flex: 1; min-width: 0; }
.aw-profile-name { font-size: 14px; font-weight: 600; color: #111; margin-bottom: 2px; }
.aw-profile-desc { font-size: 12px; color: #888; }
.aw-profile-icon { width: 32px; height: 32px; flex-shrink: 0; color: #bbb; }
.aw-profile-icon svg { width: 100%; height: 100%; }

/* ── OFF/ON toggle (pill style like accessiBe) ── */
.aw-pill-toggle {
  display: flex; border-radius: 100px; overflow: hidden;
  border: 1px solid #ddd; flex-shrink: 0;
  font-size: 10px; font-weight: 700;
}
.aw-pill-off, .aw-pill-on {
  padding: 4px 9px; cursor: pointer; transition: background .15s, color .15s;
  user-select: none;
}
.aw-pill-off { background: #eee; color: #888; }
.aw-pill-on  { background: #eee; color: #888; }
.aw-profile-row.aw-active .aw-pill-off { background: #eee; color: #aaa; }
.aw-profile-row.aw-active .aw-pill-on  { background: var(--aw-c); color: #fff; }

/* ── Adj icon tiles (3-col grid) ── */
.aw-tile-grid { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 1px; background: #f0f0f0; }
.aw-tile {
  background: #fff; padding: 14px 8px 10px; text-align: center;
  cursor: pointer; transition: background .12s;
  display: flex; flex-direction: column; align-items: center; gap: 6px;
}
.aw-tile:hover { background: #f5f6fa; }
.aw-tile.aw-on { background: #eef2ff; }
.aw-tile-icon { width: 28px; height: 28px; color: #555; }
.aw-tile.aw-on .aw-tile-icon { color: var(--aw-c); }
.aw-tile-label { font-size: 11px; font-weight: 600; color: #444; line-height: 1.3; }
.aw-tile.aw-on .aw-tile-label { color: var(--aw-c); }

/* ── Stepper tiles (like "Content Scaling" in accessiBe) ── */
.aw-stepper-tile {
  background: #fff; padding: 14px 8px 10px; text-align: center;
  display: flex; flex-direction: column; align-items: center; gap: 6px;
}
.aw-stepper-tile .aw-tile-icon { color: #555; }
.aw-stepper-controls { display: flex; align-items: center; gap: 4px; margin-top: 2px; }
.aw-step-btn {
  width: 26px; height: 26px; border-radius: 50%;
  background: var(--aw-c); color: #fff; border: none; cursor: pointer;
  font-size: 16px; display: flex; align-items: center; justify-content: center;
  font-weight: 700; line-height: 1;
}
.aw-step-btn:hover { filter: brightness(1.12); }
.aw-step-val { font-size: 12px; font-weight: 700; color: var(--aw-c); min-width: 40px; text-align: center; }

/* ── Footer / branding ── */
#aw-footer {
  background: var(--aw-c); color: #fff;
  padding: 11px 18px; display: flex; align-items: center; justify-content: space-between;
  flex-shrink: 0;
}
#aw-footer-brand { display: flex; align-items: center; gap: 7px; font-size: 12px; font-weight: 600; }
#aw-footer-brand svg { width: 16px; height: 16px; }
#aw-footer-learn { font-size: 12px; color: rgba(255,255,255,.8); text-decoration: none; }
#aw-footer-learn:hover { color: #fff; }

/* ── Statement modal ── */
#aw-stmt-overlay {
  position: fixed; inset: 0; background: rgba(0,0,0,.5);
  z-index: 2147483648; display: flex; align-items: center; justify-content: center;
}
.aw-stmt-box {
  background: #fff; border-radius: 16px; padding: 28px;
  max-width: 480px; width: 92%; max-height: 80vh; overflow-y: auto; position: relative;
}
.aw-stmt-box h2 { font-size: 17px; margin-bottom: 12px; color: #111; }
.aw-stmt-box p  { font-size: 13px; color: #555; line-height: 1.7; margin-bottom: 10px; }
#aw-stmt-close  {
  position: absolute; top: 12px; right: 12px;
  background: #f0f0f0; border: none; border-radius: 50%;
  width: 28px; height: 28px; font-size: 16px; cursor: pointer;
  display: flex; align-items: center; justify-content: center;
}
`;
    document.head.appendChild(s);
  }

  /* ── DOM construction ────────────────────────────────────── */
  function buildDOM(brandName, brandUrl) {
  brandName = brandName || BRAND;
  brandUrl  = brandUrl  || BRAND_URL;
    const posMap = { 'bottom-right':'aw-br','bottom-left':'aw-bl','top-right':'aw-tr','top-left':'aw-tl' };
    const wrap = document.createElement('div');
    wrap.id = 'aw-widget';
    wrap.className = posMap[POSITION] || 'aw-br';
    wrap.style.setProperty('--aw-c', COLOR);
    wrap.setAttribute('role', 'complementary');
    wrap.setAttribute('aria-label', 'Accessibility tools');

    /* FAB icon — driven by data-symbol attribute */
    wrap.innerHTML = `
<button id="aw-fab" aria-expanded="false" aria-controls="aw-panel" aria-label="Open accessibility panel">
  ${getFabSvg()}
</button>

<div id="aw-panel" role="dialog" aria-modal="true" aria-label="Accessibility panel">
  <!-- Header -->
  <div id="aw-hd">
    <div id="aw-hd-top">
      <span id="aw-hd-title">Accessibility Adjustments</span>
      <button id="aw-hd-close" aria-label="Close accessibility panel">&#x2715;</button>
    </div>
    <div id="aw-hd-actions">
      <button class="aw-hd-pill" id="aw-reset-btn" title="Reset all settings">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 12a9 9 0 109-9 9.75 9.75 0 00-6.74 2.74L3 8"/><path d="M3 3v5h5"/></svg>
        Reset Settings
      </button>
      <button class="aw-hd-pill" id="aw-stmt-btn">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
        Statement
      </button>
      <button class="aw-hd-pill" id="aw-hide-btn">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19m-6.72-1.07a3 3 0 11-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>
        Hide Interface
      </button>
    </div>
    <div id="aw-dict-wrap">
      <svg viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="M16.5 16.5l4 4"/></svg>
      <input id="aw-dict-input" placeholder="Unclear content? Search in dictionary…" type="search" autocomplete="off">
    </div>
  </div>

  <!-- Scrollable body -->
  <div id="aw-body">

    <!-- Profiles section -->
    <div class="aw-section">
      <div class="aw-section-title">Choose the right accessibility profile for you</div>
      <div id="aw-profiles"></div>
    </div>

    <!-- Content adjustments -->
    <div class="aw-section">
      <div class="aw-section-title">Content Adjustments</div>
      <div id="aw-content-adj" class="aw-tile-grid"></div>
    </div>

    <!-- Colour & visual -->
    <div class="aw-section">
      <div class="aw-section-title">Colour &amp; Visual</div>
      <div id="aw-visual-adj" class="aw-tile-grid"></div>
    </div>

    <!-- Orientation & navigation -->
    <div class="aw-section">
      <div class="aw-section-title">Orientation &amp; Navigation</div>
      <div id="aw-orient-adj" class="aw-tile-grid"></div>
    </div>

  </div><!-- /aw-body -->

  <!-- Footer / branding -->
  <div id="aw-footer">
    <div id="aw-footer-brand">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M9 9h6l-1 5H9zM12 14l-1 5"/><circle cx="12" cy="4.5" r="1" fill="currentColor" stroke="none"/></svg>
      Web Accessibility by <strong id="aw-brand-name">${brandName}</strong>
    </div>
    <a id="aw-footer-learn" href="${brandUrl}" target="_blank" rel="noopener">Learn More &rsaquo;</a>

  </div>
</div>`;

    document.body.appendChild(wrap);
    return wrap;
  }

  /* ── Render profiles ─────────────────────────────────────── */
  function renderProfiles(prefs, wrap) {
    const cont = wrap.querySelector('#aw-profiles');
    cont.innerHTML = '';
    PROFILES.forEach(p => {
      const row = document.createElement('div');
      row.className = 'aw-profile-row' + (prefs.profile === p.id ? ' aw-active' : '');
      row.setAttribute('role', 'button');
      row.setAttribute('aria-pressed', prefs.profile === p.id ? 'true' : 'false');
      row.setAttribute('tabindex', '0');
      row.innerHTML = `
        <div class="aw-pill-toggle" aria-hidden="true">
          <span class="aw-pill-off">OFF</span><span class="aw-pill-on">ON</span>
        </div>
        <div class="aw-profile-text">
          <div class="aw-profile-name">${p.label}</div>
          <div class="aw-profile-desc">${p.desc}</div>
        </div>
        <div class="aw-profile-icon">${p.icon}</div>
      `;
      const toggle = () => {
        if (prefs.profile) {
          const old = PROFILES.find(x => x.id === prefs.profile);
          if (old) old.adj.forEach(a => { applyAdj(a, false); prefs.adj = (prefs.adj||[]).filter(x=>x!==a); });
        }
        prefs.profile = prefs.profile === p.id ? null : p.id;
        if (prefs.profile) {
          p.adj.forEach(a => { if (!(prefs.adj||[]).includes(a)) { prefs.adj=prefs.adj||[]; prefs.adj.push(a); } applyAdj(a, true); });
        }
        savePrefs(prefs);
        renderProfiles(prefs, wrap);
        renderTileGroup(prefs, wrap, '#aw-content-adj', CONTENT_ADJ);
        renderTileGroup(prefs, wrap, '#aw-visual-adj',  VISUAL_ADJ);
        renderTileGroup(prefs, wrap, '#aw-orient-adj',  ORIENT_ADJ);
      };
      row.addEventListener('click', toggle);
      row.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); } });
      cont.appendChild(row);
    });
  }

  /* ── Render tile group ───────────────────────────────────── */
  function renderTileGroup(prefs, wrap, selector, defs) {
    const cont = wrap.querySelector(selector);
    cont.innerHTML = '';
    defs.forEach(adj => {
      if (adj.type === 'stepper') {
        cont.appendChild(buildStepperTile(adj, prefs));
      } else {
        cont.appendChild(buildToggleTile(adj, prefs));
      }
    });
  }

  function buildToggleTile(adj, prefs) {
    const on  = (prefs.adj || []).includes(adj.id);
    const tile = document.createElement('div');
    tile.className = 'aw-tile' + (on ? ' aw-on' : '');
    tile.setAttribute('role', 'switch');
    tile.setAttribute('aria-checked', String(on));
    tile.setAttribute('tabindex', '0');
    tile.setAttribute('title', adj.label);
    tile.innerHTML = `<div class="aw-tile-icon">${adj.icon}</div><div class="aw-tile-label">${adj.label}</div>`;
    const toggle = () => {
      prefs.adj = prefs.adj || [];
      const nowOn = tile.classList.toggle('aw-on');
      tile.setAttribute('aria-checked', String(nowOn));
      if (nowOn) { if (!prefs.adj.includes(adj.id)) prefs.adj.push(adj.id); }
      else        { prefs.adj = prefs.adj.filter(a => a !== adj.id); }
      applyAdj(adj.id, nowOn);
      savePrefs(prefs);
    };
    tile.addEventListener('click', toggle);
    tile.addEventListener('keydown', e => { if (e.key === 'Enter'||e.key===' '){e.preventDefault();toggle();} });
    return tile;
  }

  function buildStepperTile(adj, prefs) {
    const cfg = STEPPERS[adj.id];
    if (!cfg) return buildToggleTile(adj, prefs); // fallback
    let val = prefs[cfg.prefKey] !== undefined ? prefs[cfg.prefKey] : cfg.default;

    const tile = document.createElement('div');
    tile.className = 'aw-stepper-tile';
    tile.innerHTML = `
      <div class="aw-tile-icon">${adj.icon}</div>
      <div class="aw-tile-label">${adj.label}</div>
      <div class="aw-stepper-controls">
        <button class="aw-step-btn" aria-label="Decrease ${adj.label}">−</button>
        <span class="aw-step-val">${val === cfg.default ? 'Default' : val + cfg.unit}</span>
        <button class="aw-step-btn" aria-label="Increase ${adj.label}">+</button>
      </div>`;

    const valEl  = tile.querySelector('.aw-step-val');
    const [dn, up] = tile.querySelectorAll('.aw-step-btn');

    const update = () => {
      prefs[cfg.prefKey] = val;
      valEl.textContent  = val === cfg.default ? 'Default' : (parseFloat(val).toFixed(cfg.step < 1 ? 1 : 0)) + cfg.unit;
      cfg.apply(val);
      savePrefs(prefs);
    };

    dn.addEventListener('click', e => { e.stopPropagation(); if (val > cfg.min) { val = Math.round((val - cfg.step) * 100) / 100; update(); } });
    up.addEventListener('click', e => { e.stopPropagation(); if (val < cfg.max) { val = Math.round((val + cfg.step) * 100) / 100; update(); } });

    return tile;
  }

  /* ── Dictionary search ───────────────────────────────────── */
  function wireDict(wrap) {
    const input = wrap.querySelector('#aw-dict-input');
    if (!input) return;
    let timer;
    input.addEventListener('input', () => {
      clearTimeout(timer);
      const q = input.value.trim();
      if (q.length < 2) return;
      timer = setTimeout(() => {
        window.open('https://www.merriam-webster.com/dictionary/' + encodeURIComponent(q), '_blank', 'noopener');
      }, 900);
    });
  }

  /* ── Wire all events ─────────────────────────────────────── */
  function wireEvents(wrap, prefs) {
    const fab   = wrap.querySelector('#aw-fab');
    const panel = wrap.querySelector('#aw-panel');
    const close = wrap.querySelector('#aw-hd-close');
    const hide  = wrap.querySelector('#aw-hide-btn');
    const reset = wrap.querySelector('#aw-reset-btn');
    const stmt  = wrap.querySelector('#aw-stmt-btn');

    const openPanel = () => {
      panel.classList.add('aw-open');
      fab.setAttribute('aria-expanded', 'true');
      close.focus();
    };
    const closePanel = () => {
      panel.classList.remove('aw-open');
      fab.setAttribute('aria-expanded', 'false');
      fab.focus();
    };

    fab.addEventListener('click', () => panel.classList.contains('aw-open') ? closePanel() : openPanel());
    close.addEventListener('click', closePanel);

    // Trap focus inside open panel
    panel.addEventListener('keydown', e => {
      if (e.key === 'Escape') { closePanel(); return; }
      if (e.key === 'Tab') {
        const focusable = panel.querySelectorAll('button,input,[tabindex="0"]');
        const first = focusable[0]; const last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });

    // Hide interface button — hides FAB and panel temporarily
    let hidden = false;
    hide.addEventListener('click', () => {
      hidden = !hidden;
      fab.style.display   = hidden ? 'none' : '';
      panel.classList.remove('aw-open');
      if (hidden) {
        // Show a small re-open button at the edge
        let reopen = document.getElementById('aw-reopen');
        if (!reopen) {
          reopen = document.createElement('button');
          reopen.id = 'aw-reopen';
          reopen.title = 'Show accessibility panel';
          reopen.style.cssText = `position:fixed;${POSITION.includes('right')?'right:0':'left:0'};${POSITION.includes('top')?'top:30%':'bottom:30%'};width:20px;height:56px;background:${COLOR};border:none;border-radius:${POSITION.includes('right')?'8px 0 0 8px':'0 8px 8px 0'};cursor:pointer;z-index:2147483646;`;
          reopen.innerHTML = `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2"><path d="M9 18l6-6-6-6"/></svg>`;
          document.body.appendChild(reopen);
          reopen.addEventListener('click', () => { hidden=false; fab.style.display=''; reopen.remove(); fab.click(); });
        }
      }
    });

    // Reset
    reset.addEventListener('click', () => {
      localStorage.removeItem(PREFS_KEY);
      // Reset all CSS
      document.documentElement.style.fontSize    = '';
      document.documentElement.style.lineHeight  = '';
      document.documentElement.style.letterSpacing = '';
      document.documentElement.style.zoom        = '';
      applyDarkMode(false);
      toggleReadingMask(false);
      toggleReadingGuide(false);
      toggleMagnifier(false);
      const fresh = {};
      renderProfiles(fresh, wrap);
      renderTileGroup(fresh, wrap, '#aw-content-adj', CONTENT_ADJ);
      renderTileGroup(fresh, wrap, '#aw-visual-adj',  VISUAL_ADJ);
      renderTileGroup(fresh, wrap, '#aw-orient-adj',  ORIENT_ADJ);
      [document.getElementById('aw-dark-style'), document.getElementById('aw-mask-top'),
       document.getElementById('aw-mask-bot'), document.getElementById('aw-guide'),
       document.getElementById('aw-magnifier')].forEach(el => el && el.remove());
      document.body.className = document.body.className.replace(/aw-\S+/g, '').trim();
    });

    // Statement
    stmt.addEventListener('click', showStatement);

    // Dictionary
    wireDict(wrap);
  }

  /* ── Accessibility statement ─────────────────────────────── */
  function showStatement() {
    if (document.getElementById('aw-stmt-overlay')) return;
    const ov = document.createElement('div');
    ov.id = 'aw-stmt-overlay';
    ov.innerHTML = `
      <div class="aw-stmt-box" role="dialog" aria-modal="true" aria-label="Accessibility statement">
        <button id="aw-stmt-close" aria-label="Close">&#x2715;</button>
        <h2>Accessibility statement</h2>
        <p><strong>${location.hostname}</strong> is committed to digital accessibility for people with disabilities. We are continually improving the user experience and applying relevant accessibility standards.</p>
        <p><strong>Standard:</strong> We aim to conform to <strong>WCAG 2.1 Level AA</strong>. This widget provides user-controlled tools as a good-faith effort toward compliance.</p>
        <p><strong>Privacy:</strong> This widget stores your preferences locally in your browser only. No personal data, cookies, or PII is collected or transmitted. Fully GDPR and CCPA compliant.</p>
        <p><strong>Feedback:</strong> We welcome your feedback on accessibility. Please contact the site owner with any issues.</p>
<p style="font-size:11px;color:#aaa;margin-top:12px">Powered by <a href="${brandUrl}" target="_blank" rel="noopener" style="color:#aaa">${brandName}</a></p>
      </div>`;
    document.body.appendChild(ov);
    ov.addEventListener('click', e => { if (e.target === ov) ov.remove(); });
    ov.querySelector('#aw-stmt-close').addEventListener('click', () => ov.remove());
  }

  /* ── Init ────────────────────────────────────────────────── */
  function initWidget(brandName, brandUrl) {
  injectStyles();
  const prefs = loadPrefs();
  applyAllPrefs(prefs);
  const wrap = buildDOM(brandName, brandUrl);
    renderProfiles(prefs, wrap);
    renderTileGroup(prefs, wrap, '#aw-content-adj', CONTENT_ADJ);
    renderTileGroup(prefs, wrap, '#aw-visual-adj',  VISUAL_ADJ);
    renderTileGroup(prefs, wrap, '#aw-orient-adj',  ORIENT_ADJ);
    wireEvents(wrap, prefs);
  }

  /* ── Boot ────────────────────────────────────────────────── */
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', validate);
  else validate();

})();