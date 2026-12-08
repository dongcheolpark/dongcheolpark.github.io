import { isReducedMotion, stepSpring } from '../domain/spring.mjs';

// 1. Floating Spring Dock (macOS / rauno.me style distance magnification)
function initDock(dock) {
  const items = [...dock.querySelectorAll('.dock-item')];
  if (items.length === 0) return;

  const isCoarsePointer = window.matchMedia('(pointer: coarse)').matches;
  const reduced = isReducedMotion();
  const baseSize = 40;
  const maxAdd = 16;
  const influenceRadius = 110;

  const states = items.map(() => ({ value: baseSize, velocity: 0 }));
  const targets = items.map(() => baseSize);
  let rafId = null;
  let lastTime = 0;

  function applySizes() {
    for (let i = 0; i < items.length; i += 1) {
      const size = states[i].value;
      const lift = ((size - baseSize) / maxAdd) * 8;
      items[i].style.width = `${size.toFixed(2)}px`;
      items[i].style.height = `${size.toFixed(2)}px`;
      items[i].style.transform = lift > 0.05 ? `translateY(${-lift.toFixed(2)}px)` : '';
    }
  }

  function tick(now) {
    const dt = lastTime ? Math.min((now - lastTime) / 1000, 0.04) : 1 / 60;
    lastTime = now;
    let moving = false;

    for (let i = 0; i < items.length; i += 1) {
      if (stepSpring(states[i], targets[i], dt, 420, 26)) {
        moving = true;
      }
    }
    applySizes();

    if (moving) {
      rafId = requestAnimationFrame(tick);
    } else {
      rafId = null;
      lastTime = 0;
    }
  }

  function schedule() {
    if (reduced || isCoarsePointer) return;
    if (rafId === null) {
      lastTime = 0;
      rafId = requestAnimationFrame(tick);
    }
  }

  dock.addEventListener('pointermove', (event) => {
    if (reduced || isCoarsePointer) return;
    const pointerX = event.clientX;
    for (let i = 0; i < items.length; i += 1) {
      const rect = items[i].getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const distance = Math.abs(pointerX - centerX);
      if (distance < influenceRadius) {
        const ratio = Math.cos((distance / influenceRadius) * (Math.PI / 2));
        targets[i] = baseSize + maxAdd * ratio * ratio;
      } else {
        targets[i] = baseSize;
      }
    }
    schedule();
  });

  dock.addEventListener('pointerleave', () => {
    for (let i = 0; i < targets.length; i += 1) {
      targets[i] = baseSize;
    }
    schedule();
  });
}

// 2. Shared Spring Highlight for index lists
function initSpringList(list) {
  const rows = [...list.querySelectorAll('.index-row')];
  if (rows.length === 0) return;

  const indicator = document.createElement('div');
  indicator.className = 'spring-highlight';
  indicator.setAttribute('aria-hidden', 'true');
  list.prepend(indicator);

  const reduced = isReducedMotion();
  const y = { value: 0, velocity: 0 };
  const h = { value: 0, velocity: 0 };
  let targetY = 0;
  let targetH = 0;
  let active = false;
  let initialized = false;
  let rafId = null;
  let lastTime = 0;

  function apply() {
    indicator.style.transform = `translate3d(0, ${y.value.toFixed(2)}px, 0)`;
    indicator.style.height = `${h.value.toFixed(2)}px`;
  }

  function tick(now) {
    const dt = lastTime ? Math.min((now - lastTime) / 1000, 0.04) : 1 / 60;
    lastTime = now;
    const m1 = stepSpring(y, targetY, dt, 460, 34);
    const m2 = stepSpring(h, targetH, dt, 460, 34);
    apply();
    if (m1 || m2) {
      rafId = requestAnimationFrame(tick);
    } else {
      rafId = null;
      lastTime = 0;
    }
  }

  function moveTo(row) {
    const listRect = list.getBoundingClientRect();
    const rowRect = row.getBoundingClientRect();
    targetY = rowRect.top - listRect.top;
    targetH = rowRect.height;

    if (!initialized || reduced) {
      y.value = targetY;
      y.velocity = 0;
      h.value = targetH;
      h.velocity = 0;
      initialized = true;
      apply();
    }

    if (!active) {
      active = true;
      indicator.style.opacity = '1';
    }

    if (!reduced && rafId === null) {
      lastTime = 0;
      rafId = requestAnimationFrame(tick);
    }
  }

  for (const row of rows) {
    row.addEventListener('pointerenter', () => moveTo(row));
    row.addEventListener('focusin', () => moveTo(row));
  }

  list.addEventListener('pointerleave', () => {
    active = false;
    initialized = false;
    indicator.style.opacity = '0';
  });

  list.addEventListener('focusout', (event) => {
    if (!list.contains(event.relatedTarget)) {
      active = false;
      initialized = false;
      indicator.style.opacity = '0';
    }
  });
}

// 3. Right-side Vertical Tick-mark TOC (Scroll Spy + Spring Wave)
function initTickToc(toc) {
  const links = [...toc.querySelectorAll('.tick-toc-item')];
  const lines = [...toc.querySelectorAll('[data-toc-line]')];
  if (links.length === 0 || lines.length === 0) return;

  const sections = links
    .map((link) => {
      const id = link.getAttribute('data-toc-target');
      const el = id ? document.getElementById(id) : null;
      return el ? { id, el, link } : null;
    })
    .filter(Boolean);

  const reduced = isReducedMotion();
  const baseWidths = lines.map((line) => (line.classList.contains('is-major') ? 18 : 10));
  const states = baseWidths.map((w) => ({ value: w, velocity: 0 }));
  const targets = [...baseWidths];

  let activeId = sections[0]?.id ?? null;
  let hovering = false;
  let rafId = null;
  let lastTime = 0;

  function applyWidths() {
    for (let i = 0; i < lines.length; i += 1) {
      lines[i].style.width = `${states[i].value.toFixed(2)}px`;
    }
  }

  function tickFrame(now) {
    const dt = lastTime ? Math.min((now - lastTime) / 1000, 0.04) : 1 / 60;
    lastTime = now;
    let moving = false;

    for (let i = 0; i < lines.length; i += 1) {
      if (stepSpring(states[i], targets[i], dt, 440, 28)) {
        moving = true;
      }
    }
    applyWidths();

    if (moving) {
      rafId = requestAnimationFrame(tickFrame);
    } else {
      rafId = null;
      lastTime = 0;
    }
  }

  function schedule() {
    if (reduced) {
      for (let i = 0; i < lines.length; i += 1) {
        states[i].value = targets[i];
      }
      applyWidths();
      return;
    }
    if (rafId === null) {
      lastTime = 0;
      rafId = requestAnimationFrame(tickFrame);
    }
  }

  function resetTargets() {
    for (let i = 0; i < lines.length; i += 1) {
      const isActiveMajor = lines[i].closest('.tick-toc-item')?.getAttribute('aria-current') === 'true';
      targets[i] = isActiveMajor ? 28 : baseWidths[i];
    }
    schedule();
  }

  function updateScrollSpy() {
    if (sections.length === 0) return;
    const scrollBottom = window.scrollY + window.innerHeight;
    const docHeight = document.documentElement.scrollHeight;
    let current = sections[0].id;

    if (scrollBottom >= docHeight - 24) {
      current = sections[sections.length - 1].id;
    } else {
      const threshold = window.innerHeight * 0.34;
      for (const section of sections) {
        if (section.el.getBoundingClientRect().top <= threshold) {
          current = section.id;
        }
      }
    }

    if (current !== activeId) {
      activeId = current;
      for (const section of sections) {
        if (section.id === activeId) {
          section.link.setAttribute('aria-current', 'true');
        } else {
          section.link.removeAttribute('aria-current');
        }
      }
      if (!hovering) resetTargets();
    }
  }

  toc.addEventListener('pointermove', (event) => {
    hovering = true;
    const pointerY = event.clientY;
    const radius = 64;
    for (let i = 0; i < lines.length; i += 1) {
      const rect = lines[i].getBoundingClientRect();
      const centerY = rect.top + rect.height / 2;
      const dist = Math.abs(pointerY - centerY);
      const isActiveMajor = lines[i].closest('.tick-toc-item')?.getAttribute('aria-current') === 'true';
      const rest = isActiveMajor ? 28 : baseWidths[i];
      if (dist < radius) {
        const w = Math.cos((dist / radius) * (Math.PI / 2));
        targets[i] = rest + 16 * w * w;
      } else {
        targets[i] = rest;
      }
    }
    schedule();
  });

  toc.addEventListener('pointerleave', () => {
    hovering = false;
    resetTargets();
  });

  for (const section of sections) {
    section.link.addEventListener('click', (event) => {
      event.preventDefault();
      section.el.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
      history.replaceState(null, '', `#${section.id}`);
    });
  }

  let scrollRaf = null;
  function onScroll() {
    if (scrollRaf === null) {
      scrollRaf = requestAnimationFrame(() => {
        scrollRaf = null;
        updateScrollSpy();
      });
    }
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
  updateScrollSpy();
  resetTargets();
}

function initCodeCopy() {
  const buttons = document.querySelectorAll('[data-copy-code]');
  for (const button of buttons) {
    if (button.dataset.copyReady) continue;
    button.dataset.copyReady = '1';
    let timer = null;

    button.addEventListener('click', async () => {
      const figure = button.closest('.code-figure');
      const lines = figure ? [...figure.querySelectorAll('.code-content')] : [];
      const text = lines.map((line) => line.textContent.replace(/\u200B/g, '')).join('\n');
      if (!text || !navigator.clipboard) return;
      try {
        await navigator.clipboard.writeText(text);
        button.textContent = '복사됨';
        button.dataset.copied = 'true';
        if (timer) clearTimeout(timer);
        timer = setTimeout(() => {
          button.textContent = '복사';
          delete button.dataset.copied;
        }, 1400);
      } catch {}
    });
  }
}

export function mount(root) {
  const dock = document.querySelector('[data-spring-dock]');
  if (dock && !dock.dataset.springReady) {
    dock.dataset.springReady = '1';
    initDock(dock);
  }

  const lists = document.querySelectorAll('[data-spring-list]');
  for (const list of lists) {
    if (!list.dataset.springReady) {
      list.dataset.springReady = '1';
      initSpringList(list);
    }
  }

  const toc = document.querySelector('[data-tick-toc]');
  if (toc && !toc.dataset.springReady) {
    toc.dataset.springReady = '1';
    initTickToc(toc);
  }

  initCodeCopy();

  if (root) {
    root.dataset.springReady = '1';
  }
}
