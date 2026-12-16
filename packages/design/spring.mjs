export function isReducedMotion() {
  return typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function stepSpring(state, target, dt, stiffness = 360, damping = 28) {
  const force = (target - state.value) * stiffness;
  const friction = -state.velocity * damping;
  state.velocity += (force + friction) * dt;
  state.value += state.velocity * dt;
  const settled =
    Math.abs(target - state.value) < 0.002 && Math.abs(state.velocity) < 0.002;
  if (settled) {
    state.value = target;
    state.velocity = 0;
  }
  return !settled;
}

/**
 * Horizontal segmented control with a single spring-driven pill indicator.
 */
export function attachSpringSegment(group) {
  const buttons = [...group.querySelectorAll('button')];
  if (buttons.length === 0) return () => {};

  const pill = document.createElement('span');
  pill.className = 'seg-pill';
  pill.setAttribute('aria-hidden', 'true');
  group.prepend(pill);

  const reduced = isReducedMotion();
  const x = { value: 0, velocity: 0 };
  const w = { value: 0, velocity: 0 };
  let targetX = 0;
  let targetW = 0;
  let initialized = false;
  let rafId = null;
  let lastTime = 0;

  function apply() {
    pill.style.transform = `translate3d(${x.value.toFixed(2)}px, 0, 0)`;
    pill.style.width = `${w.value.toFixed(2)}px`;
  }

  function tick(now) {
    const dt = lastTime ? Math.min((now - lastTime) / 1000, 0.04) : 1 / 60;
    lastTime = now;
    const m1 = stepSpring(x, targetX, dt, 480, 34);
    const m2 = stepSpring(w, targetW, dt, 480, 34);
    apply();
    if (m1 || m2) {
      rafId = requestAnimationFrame(tick);
    } else {
      rafId = null;
      lastTime = 0;
    }
  }

  function sync(immediate = false) {
    const active =
      buttons.find(
        (btn) =>
          btn.getAttribute('aria-pressed') === 'true' ||
          btn.getAttribute('aria-selected') === 'true'
      ) ?? buttons[0];
    if (!active) return;

    targetX = active.offsetLeft;
    targetW = active.offsetWidth;

    if (!initialized || immediate || reduced) {
      x.value = targetX;
      x.velocity = 0;
      w.value = targetW;
      w.velocity = 0;
      initialized = true;
      pill.style.opacity = '1';
      apply();
      return;
    }

    if (rafId === null) {
      lastTime = 0;
      rafId = requestAnimationFrame(tick);
    }
  }

  requestAnimationFrame(() => sync(true));
  window.addEventListener('resize', () => sync(true), { passive: true });
  return () => sync(false);
}
