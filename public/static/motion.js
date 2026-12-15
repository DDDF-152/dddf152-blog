// Curated LeiBox Motion Engine — Klein-Blue Graphic Realism Blog
// Effects: ink-spread × distortion-waves cross-page & SPA view transitions,
//          fluid-tooltip nav pill, perforated-stamp-cards spring tilt + sheen,
//          stacked-metadata spring tag spread, sailing-toc curved route tracker,
//          notes-text-color reader passage highlighter.
(() => {
  'use strict';
  if (window.blogTransition) return;

  const VT_KEY = 'journal.vt';
  const VT_BAG_KEY = 'journal.vtBag';
  const VT_MODES = ['ink', 'blinds', 'prism', 'iris', 'strata', 'flood'];
  const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (n, a, b) => Math.max(a, Math.min(b, n));
  let activeVT = null;
  let lastOrigin = null;
  let lastPicked = { mode: 'ink', edge: 'top' };
  let handlingSpa = false;

  // Shuffle-bag picker: cycles through all 6 transition modes with zero back-to-back repeats
  function pickMode() {
    let state = { bag: [], last: '' };
    try {
      const saved = JSON.parse(sessionStorage.getItem(VT_BAG_KEY) || 'null');
      if (saved && Array.isArray(saved.bag)) state = saved;
    } catch {}
    let bag = state.bag.filter(m => VT_MODES.includes(m));
    if (!bag.length) {
      bag = VT_MODES.slice();
      for (let i = bag.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [bag[i], bag[j]] = [bag[j], bag[i]];
      }
      if (state.last && bag[0] === state.last && bag.length > 1) {
        const swapIdx = 1 + Math.floor(Math.random() * (bag.length - 1));
        [bag[0], bag[swapIdx]] = [bag[swapIdx], bag[0]];
      }
    }
    const mode = bag.shift();
    try { sessionStorage.setItem(VT_BAG_KEY, JSON.stringify({ bag, last: mode })); } catch {}
    return mode;
  }

  function pickEdge(pt) {
    const w = Math.max(1, innerWidth), h = Math.max(1, innerHeight);
    const dists = [
      ['top', pt.y / h],
      ['bottom', (h - pt.y) / h],
      ['left', pt.x / w],
      ['right', (w - pt.x) / w],
    ].sort((a, b) => a[1] - b[1]);
    return dists[0][0];
  }

  function resolveOrigin(origin, el) {
    if (origin && Number.isFinite(origin.x) && Number.isFinite(origin.y) && (origin.x > 0 || origin.y > 0)) {
      return { x: Math.round(clamp(origin.x, 0, innerWidth)), y: Math.round(clamp(origin.y, 0, innerHeight)) };
    }
    if (el && typeof el.getBoundingClientRect === 'function') {
      const r = el.getBoundingClientRect();
      if (r.width || r.height) {
        return {
          x: Math.round(clamp(r.left + r.width / 2, 0, innerWidth)),
          y: Math.round(clamp(r.top + r.height / 2, 0, innerHeight)),
        };
      }
    }
    return { x: Math.round(innerWidth * 0.5), y: Math.round(innerHeight * 0.36) };
  }

  function recordOrigin(origin, el, persist = true, forcedMode = null, forcedEdge = null) {
    const pt = resolveOrigin(origin, el);
    const mode = forcedMode || pickMode();
    const edge = forcedEdge || pickEdge(pt);
    lastOrigin = pt;
    lastPicked = { mode, edge };
    const root = document.documentElement;
    root.style.setProperty('--vt-x', pt.x + 'px');
    root.style.setProperty('--vt-y', pt.y + 'px');
    root.dataset.vtMode = mode;
    root.dataset.vtEdge = edge;
    if (persist) {
      try { sessionStorage.setItem(VT_KEY, JSON.stringify({ x: pt.x, y: pt.y, m: mode, e: edge, t: Date.now() })); } catch {}
    }
    return { ...pt, mode, edge };
  }

  function spawnWave(origin, mode, edge) {
    if (reduced()) return;
    const pt = resolveOrigin(origin || lastOrigin);
    const m = mode || lastPicked.mode || 'ink';
    const e = edge || lastPicked.edge || pickEdge(pt);
    document.querySelectorAll('.vt-wave-stage,.vt-top-beam').forEach(n => n.remove());

    const stage = document.createElement('div');
    stage.className = 'vt-wave-stage';
    stage.setAttribute('aria-hidden', 'true');

    if (m === 'blinds') {
      const wrap = document.createElement('div');
      wrap.className = 'vt-blinds';
      for (let i = 0; i < 5; i++) {
        const b = document.createElement('i');
        b.className = 'vt-blind';
        b.style.setProperty('--d', (i * 68) + 'ms');
        wrap.append(b);
      }
      stage.append(wrap);
    } else if (m === 'prism') {
      const blade = document.createElement('i');
      blade.className = 'vt-prism-blade';
      stage.append(blade);
    } else if (m === 'iris') {
      const f1 = document.createElement('i');
      f1.className = 'vt-iris-frame';
      f1.style.setProperty('--wx', pt.x + 'px');
      f1.style.setProperty('--wy', pt.y + 'px');
      const f2 = document.createElement('i');
      f2.className = 'vt-iris-frame vt-iris-inner';
      f2.style.setProperty('--wx', pt.x + 'px');
      f2.style.setProperty('--wy', pt.y + 'px');
      stage.append(f1, f2);
    } else if (m === 'strata') {
      const wrap = document.createElement('div');
      wrap.className = 'vt-strata';
      for (let i = 0; i < 4; i++) {
        const s = document.createElement('i');
        s.className = 'vt-stratum';
        s.style.setProperty('--d', (i * 72) + 'ms');
        wrap.append(s);
      }
      stage.append(wrap);
    } else if (m === 'flood') {
      const f = document.createElement('i');
      f.className = 'vt-flood-edge';
      f.dataset.edge = e;
      stage.append(f);
    } else {
      const r1 = document.createElement('i');
      r1.className = 'vt-wave-ring';
      r1.style.setProperty('--wx', pt.x + 'px');
      r1.style.setProperty('--wy', pt.y + 'px');
      const r2 = document.createElement('i');
      r2.className = 'vt-wave-ring vt-wave-echo';
      r2.style.setProperty('--wx', pt.x + 'px');
      r2.style.setProperty('--wy', pt.y + 'px');
      stage.append(r1, r2);
    }

    const beam = document.createElement('div');
    beam.className = 'vt-top-beam';
    beam.setAttribute('aria-hidden', 'true');

    document.body.append(stage, beam);
    setTimeout(() => { stage.remove(); beam.remove(); }, 1450);
  }

  function revealFrames(mode, edge, idx) {
    if (mode === 'blinds') return [{ opacity: 0, transform: 'translate3d(0,-18px,0)' }, { opacity: 1, transform: 'translate3d(0,0,0)' }];
    if (mode === 'prism') return [{ opacity: 0, transform: 'translate3d(-22px,6px,0)' }, { opacity: 1, transform: 'translate3d(0,0,0)' }];
    if (mode === 'iris') return [{ opacity: 0, transform: 'scale(.968)' }, { opacity: 1, transform: 'scale(1)' }];
    if (mode === 'strata') {
      const dir = idx % 2 === 0 ? -20 : 20;
      return [{ opacity: 0, transform: `translate3d(${dir}px,0,0)` }, { opacity: 1, transform: 'translate3d(0,0,0)' }];
    }
    if (mode === 'flood') {
      const map = {
        top: 'translate3d(0,-20px,0)',
        bottom: 'translate3d(0,20px,0)',
        left: 'translate3d(-22px,0,0)',
        right: 'translate3d(22px,0,0)',
      };
      return [{ opacity: 0, transform: map[edge] || 'translate3d(0,18px,0)' }, { opacity: 1, transform: 'translate3d(0,0,0)' }];
    }
    return [{ opacity: 0, transform: 'translate3d(0,18px,0)' }, { opacity: 1, transform: 'translate3d(0,0,0)' }];
  }

  function revealMain(mode, edge) {
    if (reduced()) return;
    const main = document.querySelector('main');
    if (!main || typeof main.animate !== 'function') return;
    const m = mode || lastPicked.mode || 'ink';
    const e = edge || lastPicked.edge || 'top';
    const targets = [
      ...main.querySelectorAll(
        ':scope > .hero, :scope > .dashboard > .home-pair, :scope > .dashboard > .voice-strip, :scope > .dashboard > .home-grid, :scope > .listing, :scope > .subpage > h1, :scope > .subpage > .findrow, :scope > .subpage > .timeline, :scope > .subpage > .tiles > .tile, :scope > article.panel, :scope > section.panel'
      ),
    ].slice(0, 6);
    if (!targets.length) {
      main.animate(revealFrames(m, e, 0), { duration: 600, delay: 60, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'backwards' });
      return;
    }
    targets.forEach((el, idx) => {
      el.animate(revealFrames(m, e, idx), {
        duration: 640,
        delay: 60 + idx * 75,
        easing: 'cubic-bezier(.16,1,.3,1)',
        fill: 'backwards',
      });
    });
  }

  function waitAbortable(ms, signal) {
    if (ms <= 0 || signal?.aborted) return Promise.resolve();
    return new Promise(resolve => {
      const id = setTimeout(done, ms);
      function done() {
        clearTimeout(id);
        signal?.removeEventListener('abort', done);
        resolve();
      }
      signal?.addEventListener('abort', done, { once: true });
    });
  }

  let nativeRevealed = Boolean(window.__vtNative);
  addEventListener('pagereveal', e => {
    if (e.viewTransition) {
      nativeRevealed = true;
      window.__vtNative = true;
    }
  });

  // Window bubble phase: runs strictly after all document-level click handlers (SPA navigation.js, Vue filters),
  // so e.defaultPrevented accurately distinguishes real MPA page navigations from SPA transitions.
  addEventListener('click', e => {
    if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = e.target.closest('a[href]');
    if (!a || a.target || a.hasAttribute('download')) return;
    let u;
    try { u = new URL(a.href, location.href); } catch { return; }
    if (u.origin !== location.origin) return;
    if (u.pathname === location.pathname && u.search === location.search) return;
    recordOrigin({ x: e.clientX, y: e.clientY }, a, true);
  });

  // Clean up any leftover classes when returning via browser bfcache
  addEventListener('pageshow', e => {
    document.documentElement.classList.remove('vt-fallback-out', 'vt-back', 'page-pending');
    if (e.persisted) document.querySelectorAll('.vt-wave-stage,.vt-top-beam').forEach(n => n.remove());
  });

  window.blogTransition = {
    recordOrigin,
    spawnWave,
    reveal: revealMain,
    async swap(commit, origin, back = false, startedAt = 0, signal = null) {
      if (signal?.aborted) return;
      const picked = recordOrigin(origin || lastOrigin, null, false);
      try { sessionStorage.removeItem(VT_KEY); } catch {}
      const root = document.documentElement;
      if (reduced()) {
        if (!signal?.aborted) commit();
        return;
      }
      handlingSpa = true;
      root.classList.toggle('vt-back', Boolean(back));
      try {
        // Reserve a gentle breathing window (120ms) for cached instant hops;
        // if network fetch already took >= 120ms, proceed immediately, and cancel immediately if aborted.
        if (!back && startedAt) {
          const remain = 120 - (performance.now() - startedAt);
          if (remain > 16) await waitAbortable(remain, signal);
        }
        if (signal?.aborted) return;
        document.querySelectorAll('.vt-wave-stage,.vt-top-beam').forEach(n => n.remove());
        if (typeof document.startViewTransition === 'function') {
          if (activeVT) {
            try { activeVT.skipTransition(); } catch {}
          }
          let committed = false, commitErr = null;
          const vt = activeVT = document.startViewTransition(() => {
            try {
              committed = commit() !== false;
              if (committed && !back) spawnWave(picked, picked.mode, picked.edge);
            } catch (err) {
              commitErr = err;
              throw err;
            }
          });
          try { await vt.updateCallbackDone; } catch {}
          if (commitErr) throw commitErr;
          vt.finished.catch(() => {}).finally(() => {
            if (activeVT === vt) activeVT = null;
            root.classList.remove('vt-back');
          });
        } else {
          root.classList.add('vt-fallback-out');
          await waitAbortable(260, signal);
          if (signal?.aborted) {
            root.classList.remove('vt-fallback-out', 'vt-back');
            return;
          }
          const committed = commit() !== false;
          root.classList.remove('vt-fallback-out', 'vt-back');
          if (committed && !back) spawnWave(picked, picked.mode, picked.edge);
          if (committed) revealMain(picked.mode, picked.edge);
        }
      } finally {
        handlingSpa = false;
      }
    },
    onMount() {
      if (handlingSpa || reduced()) return;
      let stored = null;
      try {
        stored = JSON.parse(sessionStorage.getItem(VT_KEY) || 'null');
        sessionStorage.removeItem(VT_KEY);
      } catch {}
      // Check after pagereveal (guaranteed before rAF) so native @view-transition never double-animates.
      if (nativeRevealed || window.__vtNative) return;
      if (stored && Date.now() - stored.t < 8000) {
        requestAnimationFrame(() => {
          if (handlingSpa || reduced() || nativeRevealed || window.__vtNative) return;
          const picked = recordOrigin(stored, null, false, stored.m, stored.e);
          spawnWave(picked, picked.mode, picked.edge);
          revealMain(picked.mode, picked.edge);
        });
      }
    },
  };
})();

window.blogPage((signal) => {
  'use strict';

  const media = matchMedia('(prefers-reduced-motion: reduce)');
  const reduced = () => media.matches;
  const clamp = (n, a, b) => Math.max(a, Math.min(b, n));
  const cleanups = [];
  signal.addEventListener('abort', () => {
    while (cleanups.length) {
      try { cleanups.pop()(); } catch {}
    }
  }, { once: true });

  // Analytical critically/under-damped spring (adapted from LeiBox stacked-metadata-spring)
  function stepSpring(state, stiffness, damping, dt) {
    const force = (state.target - state.value) * stiffness;
    state.velocity = (state.velocity + force * dt) * Math.exp(-damping * dt);
    state.value += state.velocity * dt;
    if (Math.abs(state.target - state.value) < 0.01 && Math.abs(state.velocity) < 0.05) {
      state.value = state.target;
      state.velocity = 0;
      return false;
    }
    return true;
  }

  /* ========================================================================
     1. FLUID SPRING NAV & FILTER INDICATOR (LeiBox fluid-tooltip / glass-tab)
     ======================================================================== */
  function mountFluidBar(container, itemSelector, activeSelector, opts = {}) {
    if (!container) return;
    const items = [...container.querySelectorAll(itemSelector)].filter(
      el => el.offsetWidth > 0 && el.offsetHeight > 0
    );
    if (items.length < 2) return;

    const pill = document.createElement('i');
    pill.className = 'fluid-pill';
    pill.setAttribute('aria-hidden', 'true');
    container.prepend(pill);
    container.classList.add('has-fluid-pill');

    const padX = opts.padX ?? 8;
    const padY = opts.padY ?? 2;
    const sX = { value: 0, target: 0, velocity: 0 };
    const sY = { value: 0, target: 0, velocity: 0 };
    const sW = { value: 0, target: 0, velocity: 0 };
    const sH = { value: 0, target: 0, velocity: 0 };
    let visible = false, raf = 0, last = 0, currentHot = null;

    function measure(el) {
      const cr = container.getBoundingClientRect();
      const er = el.getBoundingClientRect();
      return {
        x: er.left - cr.left - padX,
        y: er.top - cr.top - padY,
        w: er.width + padX * 2,
        h: er.height + padY * 2,
      };
    }

    function paint() {
      pill.style.transform = `translate3d(${sX.value.toFixed(2)}px,${sY.value.toFixed(2)}px,0)`;
      pill.style.width = `${Math.max(0, sW.value).toFixed(2)}px`;
      pill.style.height = `${Math.max(0, sH.value).toFixed(2)}px`;
      pill.style.opacity = visible ? '1' : '0';
    }

    function tick(now) {
      raf = 0;
      const dt = last ? Math.min(0.04, (now - last) / 1000) : 0.016;
      last = now;
      const m1 = stepSpring(sX, 155, 18, dt);
      const m2 = stepSpring(sY, 155, 18, dt);
      const m3 = stepSpring(sW, 155, 18, dt);
      const m4 = stepSpring(sH, 155, 18, dt);
      paint();
      if (m1 || m2 || m3 || m4) raf = requestAnimationFrame(tick);
      else last = 0;
    }

    function moveTo(el, snap = false) {
      if (currentHot && currentHot !== el) currentHot.classList.remove('is-fluid-hot');
      currentHot = el || null;
      if (!el) {
        visible = false;
        pill.style.opacity = '0';
        return;
      }
      el.classList.add('is-fluid-hot');
      const m = measure(el);
      const firstSnap = !visible || snap || reduced();
      visible = true;
      sX.target = m.x; sY.target = m.y; sW.target = m.w; sH.target = m.h;
      if (firstSnap) {
        sX.value = m.x; sY.value = m.y; sW.value = m.w; sH.value = m.h;
        sX.velocity = sY.velocity = sW.velocity = sH.velocity = 0;
        paint();
      } else if (!raf) {
        last = 0;
        raf = requestAnimationFrame(tick);
      }
    }

    const activeEl = () => container.querySelector(activeSelector);
    moveTo(activeEl(), true);

    for (const item of items) {
      item.addEventListener('pointerenter', e => {
        if (e.pointerType === 'touch') return;
        moveTo(item);
      }, { signal });
      item.addEventListener('focus', () => moveTo(item), { signal });
    }
    container.addEventListener('pointerleave', () => moveTo(activeEl()), { signal });
    container.addEventListener('focusout', e => {
      if (!container.contains(e.relatedTarget)) moveTo(activeEl());
    }, { signal });
    addEventListener('resize', () => moveTo(currentHot || activeEl(), true), { signal });

    cleanups.push(() => {
      if (raf) cancelAnimationFrame(raf);
      pill.remove();
      container.classList.remove('has-fluid-pill');
      items.forEach(el => el.classList.remove('is-fluid-hot'));
    });
  }

  mountFluidBar(document.querySelector('header nav'), ':scope > a, :scope > details > summary', ':scope > a[aria-current]', { padX: 8, padY: 4 });
  mountFluidBar(document.querySelector('.filters'), ':scope > a', ':scope > a.selected', { padX: 0, padY: 0 });

  /* ========================================================================
     2. SPRING TILT + OPTICAL POINTER SHEEN (LeiBox perforated-stamp-cards)
     ======================================================================== */
  (function mountCardSheen() {
    if (reduced() || matchMedia('(hover: none)').matches) return;
    const cards = [...document.querySelectorAll('.deck, .glass-cut, .tiles > .tile')];
    if (!cards.length) return;

    const states = cards.map(card => {
      card.classList.add('gr-tilt-card');
      let sheen = card.querySelector(':scope > .gr-sheen');
      if (!sheen) {
        sheen = document.createElement('i');
        sheen.className = 'gr-sheen';
        sheen.setAttribute('aria-hidden', 'true');
        card.append(sheen);
      }
      return {
        card, sheen,
        hover: false,
        rx: { value: 0, target: 0, velocity: 0 },
        ry: { value: 0, target: 0, velocity: 0 },
        ty: { value: 0, target: 0, velocity: 0 },
      };
    });

    const moving=new Set();
    let raf = 0, last = 0;

    function tick(now) {
      raf = 0;
      const dt = last ? Math.min(0.04, (now - last) / 1000) : 0.016;
      last = now;
      let alive = false;
      for (const s of moving) {
        if(s.dirty){
          s.dirty=false;
          const r = s.card.getBoundingClientRect();
          if (!r.width || !r.height) { moving.delete(s); continue; }
          const nx = clamp((s.x - r.left) / r.width, 0, 1);
          const ny = clamp((s.y - r.top) / r.height, 0, 1);
          s.sheen.style.setProperty('--mx', (nx * 100).toFixed(1) + '%');
          s.sheen.style.setProperty('--my', (ny * 100).toFixed(1) + '%');
          if (!s.hover) { s.hover = true; s.card.dataset.tilting = 'true'; }
          // Restrained Graphic Realism tilt (±2.6 deg max)
          s.rx.target = (0.5 - ny) * 5.2;
          s.ry.target = (nx - 0.5) * 5.2;
          s.ty.target = -3;
        }
        const a = stepSpring(s.rx, 110, 15, dt);
        const b = stepSpring(s.ry, 110, 15, dt);
        const c = stepSpring(s.ty, 125, 16, dt);
        if (a || b || c) alive = true; else moving.delete(s);
        if (s.rx.value === 0 && s.ry.value === 0 && s.ty.value === 0) {
          s.card.style.transform = '';
        } else {
          s.card.style.transform =
            `perspective(900px) translateY(${s.ty.value.toFixed(2)}px) rotateX(${s.rx.value.toFixed(2)}deg) rotateY(${s.ry.value.toFixed(2)}deg)`;
        }
      }
      if (alive) raf = requestAnimationFrame(tick);
      else last = 0;
    }

    function kick() {
      if (!raf) raf = requestAnimationFrame(tick);
    }

    const SHEEN_TONES = [
      ['rgba(255,255,255,.32)', 'rgba(204,255,0,.14)', 'rgba(0,47,167,.10)'],
      ['rgba(220,238,255,.34)', 'rgba(46,104,255,.15)', 'rgba(0,200,255,.09)'],
      ['rgba(255,255,255,.28)', 'rgba(0,200,255,.12)', 'rgba(255,43,120,.08)'],
    ];
    for (const s of states) {
      s.card.addEventListener('pointerenter', e => {
        if (e.pointerType === 'touch' || reduced()) return;
        const tone = SHEEN_TONES[Math.floor(Math.random() * SHEEN_TONES.length)];
        s.sheen.style.setProperty('--sh-core', tone[0]);
        s.sheen.style.setProperty('--sh-mid', tone[1]);
        s.sheen.style.setProperty('--sh-edge', tone[2]);
      }, { signal });
      s.card.addEventListener('pointermove', e => {
        if (e.pointerType === 'touch' || reduced()) return;
        s.x=e.clientX; s.y=e.clientY; s.dirty=true;
        moving.add(s);
        kick();
      }, { signal });
      s.card.addEventListener('pointerleave', () => {
        moving.add(s); s.dirty=false;
        s.hover = false;
        s.card.dataset.tilting = 'false';
        s.rx.target = 0; s.ry.target = 0; s.ty.target = 0;
        kick();
      }, { signal });
    }

    cleanups.push(() => {
      if (raf) cancelAnimationFrame(raf);
      for (const s of states) {
        s.card.style.transform = '';
        delete s.card.dataset.tilting;
        s.sheen.remove();
      }
    });
  })();

  /* ========================================================================
     3. STACKED METADATA SPRING TAG SPREAD (LeiBox stacked-metadata)
     ======================================================================== */
  (function mountStackedTags() {
    const rows = [...document.querySelectorAll('.row, .timeline .line')];
    const stacks = [];
    for (const row of rows) {
      const tags = [...row.querySelectorAll('span.tag-px')].filter(t => !t.closest('h1,h2,h3,h4'));
      if (tags.length < 2) continue;
      // Only group tags sharing the exact same parent container
      const parent = tags[0].parentElement;
      if (!parent || parent.classList.contains('tag-stack') || tags.some(t => t.parentElement !== parent)) continue;
      const wrap = document.createElement('span');
      wrap.className = 'tag-stack';
      parent.insertBefore(wrap, tags[0]);
      tags.forEach(t => wrap.append(t));

      const spring = { value: 0, target: 0, velocity: 0 };
      stacks.push({ row, wrap, tags, spring });
    }
    if (!stacks.length) return;

    const moving=new Set();
    let raf = 0, last = 0;

    function paintStack(s) {
      const p = clamp(s.spring.value, -0.08, 1.12);
      s.tags.forEach((tag, i) => {
        if (i === 0) return;
        // Collapsed: gently overlapping (-7px each); Expanded: crisp 6px gap
        const tx = (-7 * (1 - p) + 6 * p) * i;
        tag.style.transform = `translateX(${tx.toFixed(2)}px)`;
        tag.style.zIndex = String(s.tags.length - i);
      });
    }

    function tick(now) {
      raf = 0;
      const dt = last ? Math.min(0.04, (now - last) / 1000) : 0.016;
      last = now;
      let alive = false;
      for (const s of moving) {
        if (stepSpring(s.spring, 118, 17, dt)) alive = true; else moving.delete(s);
        paintStack(s);
      }
      if (alive) raf = requestAnimationFrame(tick);
      else last = 0;
    }

    for (const s of stacks) {
      paintStack(s);
      const expand = () => {
        s.spring.target = 1;
        if (reduced()) { s.spring.value = 1; s.spring.velocity = 0; paintStack(s); }
        else { moving.add(s); if (!raf) raf = requestAnimationFrame(tick); }
      };
      const collapse = () => {
        s.spring.target = 0;
        if (reduced()) { s.spring.value = 0; s.spring.velocity = 0; paintStack(s); }
        else { moving.add(s); if (!raf) raf = requestAnimationFrame(tick); }
      };
      s.row.addEventListener('pointerenter', expand, { signal });
      s.row.addEventListener('pointerleave', collapse, { signal });
      s.row.addEventListener('focusin', expand, { signal });
      s.row.addEventListener('focusout', collapse, { signal });
    }

    cleanups.push(() => { if (raf) cancelAnimationFrame(raf); });
  })();

  /* ========================================================================
     4. SAILING CURVE SCROLL TOC (LeiBox sailing-toc)
     ======================================================================== */
  (function mountSailingToc() {
    const prose = document.querySelector('article .prose');
    if (!prose) return;
    const headings = [...prose.querySelectorAll('h1,h2,h3,h4')].filter(h => h.textContent.trim());
    if (headings.length < 2) return;

    headings.forEach((h, i) => { if (!h.id) h.id = 'section-' + i; });

    document.querySelector('.sail-toc')?.remove();
    const aside = document.createElement('aside');
    aside.className = 'sail-toc';
    aside.setAttribute('aria-label', '文章航行目录');

    const head = document.createElement('div');
    head.className = 'sail-toc-head';
    const tag = document.createElement('span');
    tag.className = 'sail-toc-tag';
    tag.textContent = 'COURSE // TOC';
    const pct = document.createElement('span');
    pct.className = 'sail-toc-pct';
    pct.textContent = '0%';
    head.append(tag, pct);

    const body = document.createElement('div');
    body.className = 'sail-toc-body';

    const track = document.createElement('div');
    track.className = 'sail-track';
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('class', 'sail-svg');
    const route = document.createElementNS(ns, 'path');
    route.setAttribute('class', 'sail-route');
    const wake = document.createElementNS(ns, 'ellipse');
    wake.setAttribute('class', 'sail-wake');
    svg.append(wake, route);

    // Graphic Realism Geometric Sail / Beacon Marker
    const ship = document.createElement('div');
    ship.className = 'sail-ship';
    ship.innerHTML =
      '<svg viewBox="0 0 24 24" aria-hidden="true">' +
      '<polygon points="12,2 20,14 12,12" fill="var(--blue)"/>' +
      '<polygon points="12,5 5,14 12,13" fill="var(--lime)"/>' +
      '<path d="M4 16h16l-2.5 4h-11Z" fill="var(--ink)"/>' +
      '</svg>';
    track.append(svg, ship);

    const linksBox = document.createElement('div');
    linksBox.className = 'sail-links';
    const buttons = headings.map((h, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'sail-link';
      b.dataset.depth = h.tagName[1];
      b.textContent = h.textContent.trim();
      b.title = b.textContent;
      b.addEventListener('click', () => {
        h.scrollIntoView({ behavior: reduced() ? 'auto' : 'smooth', block: 'start' });
        select(i);
      }, { signal });
      linksBox.append(b);
      return b;
    });

    body.append(track, linksBox);
    aside.append(head, body);
    document.body.append(aside);
    document.body.classList.add('has-sail-toc');

    let active = 0, y = 14, target = 14, vel = 0, roll = 0, phase = 0, raf = 0, last = 0, prevScroll = scrollY;

    function draw() {
      const H = Math.max(linksBox.offsetHeight, 48);
      svg.setAttribute('viewBox', `0 0 28 ${H}`);
      svg.style.height = H + 'px';
      const c = clamp(y, 12, Math.max(12, H - 12));
      const topY = Math.max(2, c - 26);
      const botY = Math.min(H - 2, c + 26);
      // Curved dashed route bending around the active beacon (LeiBox sailing-toc geometry)
      route.setAttribute(
        'd',
        `M10 2 L10 ${topY.toFixed(1)} C10 ${(c - 12).toFixed(1)} 23 ${(c - 12).toFixed(1)} 23 ${c.toFixed(1)} C23 ${(c + 12).toFixed(1)} 10 ${(c + 12).toFixed(1)} 10 ${botY.toFixed(1)} L10 ${(H - 2).toFixed(1)}`
      );
      ship.style.transform = `translate3d(4px,${(c - 10).toFixed(2)}px,0) rotate(${roll.toFixed(2)}deg)`;
      const p = (phase * 0.65) % 1;
      wake.setAttribute('cx', '16');
      wake.setAttribute('cy', String(c + 4));
      wake.setAttribute('rx', (5 + p * 8).toFixed(1));
      wake.setAttribute('ry', (2 + p * 3).toFixed(1));
      wake.style.opacity = reduced() ? '0' : String((Math.sin(p * Math.PI) ** 2 * 0.55).toFixed(3));
    }

    function select(idx, snap = false) {
      buttons[active].classList.remove('is-active');
      buttons[active].removeAttribute('aria-current');
      active = clamp(idx, 0, buttons.length - 1);
      const btn = buttons[active];
      btn.classList.add('is-active');
      btn.setAttribute('aria-current','location');
      target = btn.offsetTop + btn.offsetHeight / 2;
      if (snap || reduced()) {
        y = target; vel = 0; roll = 0;
        draw();
      } else if (!raf) {
        raf = requestAnimationFrame(tick);
      }
    }

    function tick(now) {
      raf = 0;
      if (document.hidden) { last = 0; return; }
      const dt = last ? Math.min(0.032, (now - last) / 1000) : 0.016;
      last = now;
      phase += dt;
      const scrollDelta = dt > 0 ? clamp((scrollY - prevScroll) / dt, -5000, 5000) : 0;
      prevScroll = scrollY;
      vel += (115 * (target - y) - 19 * vel) * dt;
      y += vel * dt;
      const targetRoll = clamp(vel * 0.045 + scrollDelta * 0.004, -14, 14);
      roll += (targetRoll - roll) * (1 - Math.exp(-dt * 9));
      draw();
      if (Math.abs(target - y) > 0.15 || Math.abs(vel) > 0.25 || Math.abs(roll) > 0.2) {
        raf = requestAnimationFrame(tick);
      } else {
        y = target; vel = 0; roll = 0; last = 0;
        draw();
      }
    }

    const wide=matchMedia('(min-width:1281px)');
    let scrollFrame=0;
    function onScroll() {
      scrollFrame=0;
      if(!wide.matches)return;
      const rect=prose.getBoundingClientRect();
      const progress=clamp(Math.round(100*(innerHeight*.65-rect.top)/Math.max(rect.height,1)),0,100);
      // Headings follow document order. Only measure the binary search path.
      let lo=0,hi=headings.length;
      while(lo<hi){
        const mid=(lo+hi)>>>1;
        if(headings[mid].getBoundingClientRect().top<=136)lo=mid+1;else hi=mid;
      }
      const next=scrollY+innerHeight>=document.documentElement.scrollHeight-8?headings.length-1:Math.max(0,lo-1);
      if(pct.textContent!==progress+'%')pct.textContent=progress+'%';
      if(next!==active)select(next);
      else if(!reduced()&&!raf)raf=requestAnimationFrame(tick);
    }
    function schedule(){
      if(wide.matches&&!scrollFrame)scrollFrame=requestAnimationFrame(onScroll);
    }
    function resize(){
      if(!wide.matches){cancelAnimationFrame(raf);raf=0;return}
      select(active,true);
      aside.classList.add('is-ready');
      schedule();
    }
    addEventListener('scroll',schedule,{passive:true,signal});
    addEventListener('resize',resize,{signal});
    resize();

    cleanups.push(() => {
      cancelAnimationFrame(scrollFrame);
      if (raf) cancelAnimationFrame(raf);
      aside.remove();
      document.body.classList.remove('has-sail-toc');
    });
  })();

  /* ========================================================================
     5. NOTES TEXT COLOR — READER PASSAGE HIGHLIGHTER (LeiBox notes-text-color)
     ======================================================================== */
  (function mountPassageHighlighter() {
    const prose = document.querySelector('article .prose');
    if (!prose) return;

    const STORAGE_KEY = 'journal.notes.' + location.pathname;
    const SWATCHES = [
      { id: 'lime', label: '荧光绿标注', color: '#ccff00', bg: 'rgba(204,255,0,.34)', border: '#a3cc00' },
      { id: 'blue', label: '克莱因蓝标注', color: '#2e68ff', bg: 'rgba(46,104,255,.22)', border: '#002fa7' },
      { id: 'amber', label: '琥珀书签标注', color: '#f59e0b', bg: 'rgba(245,158,11,.26)', border: '#d97706' },
      { id: 'magenta', label: '品红批注', color: '#ff2b78', bg: 'rgba(255,43,120,.20)', border: '#ff2b78' },
    ];

    const palette = document.createElement('div');
    palette.className = 'nt-palette';
    palette.setAttribute('role', 'toolbar');
    palette.setAttribute('aria-label', '划词荧光标注');

    for (const sw of SWATCHES) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'nt-swatch';
      btn.dataset.swatch = sw.id;
      btn.style.setProperty('--sw-color', sw.color);
      btn.title = sw.label;
      btn.setAttribute('aria-label', sw.label);
      palette.append(btn);
    }

    const div = document.createElement('span');
    div.className = 'nt-divider';
    palette.append(div);

    const copyBtn = document.createElement('button');
    copyBtn.type = 'button';
    copyBtn.className = 'nt-action';
    copyBtn.textContent = '摘录';
    copyBtn.title = '复制选中引文';
    palette.append(copyBtn);

    const clearBtn = document.createElement('button');
    clearBtn.type = 'button';
    clearBtn.className = 'nt-action';
    clearBtn.textContent = '清除';
    clearBtn.hidden = true;
    palette.append(clearBtn);

    document.body.append(palette);

    let savedRange = null;
    let activeMark = null;
    let selTimer = 0;

    function loadSaved() {
      try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]'); } catch { return []; }
    }
    function writeSaved(list) {
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(list.slice(-40))); } catch {}
    }

    function getOffsets(range) {
      const pre = document.createRange();
      pre.selectNodeContents(prose);
      pre.setEnd(range.startContainer, range.startOffset);
      const start = pre.toString().length;
      const text = range.toString();
      return { start, end: start + text.length, text };
    }

    function rangeFromOffsets(start, end) {
      const walker = document.createTreeWalker(prose, NodeFilter.SHOW_TEXT);
      let node, pos = 0, sNode = null, sOff = 0, eNode = null, eOff = 0;
      while ((node = walker.nextNode())) {
        const next = pos + node.length;
        if (!sNode && start >= pos && start < next) { sNode = node; sOff = start - pos; }
        if (end > pos && end <= next) { eNode = node; eOff = end - pos; break; }
        pos = next;
      }
      if (!sNode || !eNode) return null;
      const r = document.createRange();
      r.setStart(sNode, sOff);
      r.setEnd(eNode, eOff);
      return r;
    }

    function applyMarkToRange(range, sw) {
      const walker = document.createTreeWalker(
        range.commonAncestorContainer.nodeType === 3 ? range.commonAncestorContainer.parentNode : range.commonAncestorContainer,
        NodeFilter.SHOW_TEXT
      );
      const segments = [];
      let n;
      while ((n = walker.nextNode())) {
        if (!range.intersectsNode(n)) continue;
        if (n.parentElement?.closest('pre,code,script,style,.katex')) continue;
        const start = n === range.startContainer ? range.startOffset : 0;
        const end = n === range.endContainer ? range.endOffset : n.length;
        if (end > start && n.nodeValue.slice(start, end).trim()) {
          segments.push({ node: n, start, end });
        }
      }
      const created = [];
      for (const seg of segments) {
        let target = seg.node;
        if (seg.end < target.length) target.splitText(seg.end);
        if (seg.start > 0) target = target.splitText(seg.start);
        const existing = target.parentElement?.closest('mark.nt-mark');
        if (existing) {
          existing.dataset.swatch = sw.id;
          existing.style.setProperty('--nt-bg', sw.bg);
          existing.style.setProperty('--nt-border', sw.border);
          created.push(existing);
        } else {
          const mark = document.createElement('mark');
          mark.className = 'nt-mark';
          mark.dataset.swatch = sw.id;
          mark.style.setProperty('--nt-bg', sw.bg);
          mark.style.setProperty('--nt-border', sw.border);
          target.parentNode.insertBefore(mark, target);
          mark.append(target);
          created.push(mark);
        }
      }
      return created;
    }

    function unwrapMark(mark) {
      const parent = mark.parentNode;
      if (!parent) return;
      while (mark.firstChild) parent.insertBefore(mark.firstChild, mark);
      mark.remove();
      parent.normalize();
    }

    function persistAllMarks() {
      const list = [];
      for (const m of prose.querySelectorAll('mark.nt-mark')) {
        const r = document.createRange();
        r.selectNodeContents(m);
        const off = getOffsets(r);
        if (off.end > off.start) list.push({ start: off.start, end: off.end, swatch: m.dataset.swatch || 'lime' });
      }
      writeSaved(list);
    }

    // Restore persisted highlights for this article
    for (const item of loadSaved()) {
      const sw = SWATCHES.find(s => s.id === item.swatch) || SWATCHES[0];
      const r = rangeFromOffsets(item.start, item.end);
      if (r) applyMarkToRange(r, sw);
    }

    function hide() {
      palette.classList.remove('is-open');
      savedRange = null;
      activeMark = null;
      clearBtn.hidden = true;
    }

    function positionForRect(rect) {
      const pw = palette.offsetWidth || 210;
      const ph = palette.offsetHeight || 36;
      const cx = rect.left + rect.width / 2;
      const x = clamp(cx - pw / 2, 10, innerWidth - pw - 10);
      const above = rect.top - ph - 10;
      const below = above < 74;
      palette.dataset.side = below ? 'below' : 'above';
      palette.style.left = Math.round(x) + 'px';
      palette.style.top = Math.round(below ? Math.min(innerHeight - ph - 10, rect.bottom + 10) : above) + 'px';
      palette.classList.add('is-open');
    }

    function inspectSelection() {
      const sel = getSelection();
      if (!sel || sel.isCollapsed || !sel.rangeCount) {
        if (!activeMark) hide();
        return;
      }
      const r = sel.getRangeAt(0);
      if (!prose.contains(r.startContainer) || !prose.contains(r.endContainer)) {
        if (!activeMark) hide();
        return;
      }
      const txt = r.toString().trim();
      if (txt.length < 2) { hide(); return; }
      const rect = r.getBoundingClientRect();
      if (!rect.width && !rect.height) { hide(); return; }
      savedRange = r.cloneRange();
      activeMark = null;
      clearBtn.hidden = true;
      copyBtn.textContent = '摘录';
      positionForRect(rect);
    }

    document.addEventListener('selectionchange', () => {
      clearTimeout(selTimer);
      selTimer = setTimeout(inspectSelection, 65);
    }, { signal });

    prose.addEventListener('click', e => {
      const mark = e.target.closest('mark.nt-mark');
      const sel = getSelection();
      if (sel && !sel.isCollapsed) return;
      if (mark) {
        activeMark = mark;
        const r = document.createRange();
        r.selectNodeContents(mark);
        savedRange = r;
        clearBtn.hidden = false;
        copyBtn.textContent = '摘录';
        positionForRect(mark.getBoundingClientRect());
      } else {
        hide();
      }
    }, { signal });

    palette.addEventListener('pointerdown', e => {
      if (e.target.closest('button')) e.preventDefault();
    }, { signal });

    palette.addEventListener('click', async e => {
      const swBtn = e.target.closest('.nt-swatch');
      if (swBtn && savedRange) {
        const sw = SWATCHES.find(s => s.id === swBtn.dataset.swatch) || SWATCHES[0];
        if (activeMark) {
          activeMark.dataset.swatch = sw.id;
          activeMark.style.setProperty('--nt-bg', sw.bg);
          activeMark.style.setProperty('--nt-border', sw.border);
        } else {
          applyMarkToRange(savedRange, sw);
          getSelection()?.removeAllRanges();
        }
        persistAllMarks();
        hide();
        return;
      }
      if (e.target === clearBtn && activeMark) {
        unwrapMark(activeMark);
        persistAllMarks();
        hide();
        return;
      }
      if (e.target === copyBtn && savedRange) {
        const text = savedRange.toString().trim();
        const heading = document.querySelector('article h1')?.textContent.trim();
        const quote = heading ? `「${text}」——《${heading}》` : `「${text}」`;
        try {
          await navigator.clipboard.writeText(quote);
          copyBtn.textContent = '已复制';
          setTimeout(() => hide(), 700);
        } catch {
          prompt('复制摘录', quote);
        }
      }
    }, { signal });

    document.addEventListener('pointerdown', e => {
      if (palette.classList.contains('is-open') && !palette.contains(e.target) && !e.target.closest('mark.nt-mark')) {
        hide();
      }
    }, { signal });
    addEventListener('scroll', () => { if (palette.classList.contains('is-open')) hide(); }, { passive: true, signal });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') hide(); }, { signal });

    cleanups.push(() => {
      clearTimeout(selTimer);
      palette.remove();
    });
  })();

  window.blogTransition?.onMount();
});
