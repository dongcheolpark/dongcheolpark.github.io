import { attachSpringSegment, isReducedMotion } from '../domain/spring.mjs';

export function mount(root) {
  let mode = 'after';
  let rafId = null;

  root.innerHTML = `
    <div class="craft-fig">
      <div class="craft-controls craft-controls-split">
        <div class="seg-group" role="group" aria-label="조회 방식">
          <button type="button" data-mode="before" aria-pressed="false">변경 전 · 조인 후 합산</button>
          <button type="button" data-mode="after" aria-pressed="true">변경 후 · 저장한 금액 조회</button>
        </div>
        <button type="button" class="craft-action-btn" data-run>조회 과정 재생</button>
      </div>
      <div class="query-nodes" data-mode="after">
        <div class="craft-box is-active" data-step="0">
          <span class="craft-kicker">조회 대상</span>
          <strong>결제 내역</strong>
        </div>
        <div class="craft-box" data-step="1">
          <span class="craft-kicker">조인 1</span>
          <strong>테이블 B</strong>
        </div>
        <div class="craft-box" data-step="2">
          <span class="craft-kicker">조인 2</span>
          <strong>테이블 C</strong>
        </div>
        <div class="craft-box" data-step="3">
          <span class="craft-kicker">조인 3</span>
          <strong>테이블 D</strong>
        </div>
      </div>
      <div class="craft-meter">
        <div class="craft-meter-track"><span class="craft-meter-fill" data-fill></span></div>
        <strong class="craft-meter-num" data-timer>0.1s</strong>
      </div>
      <p class="craft-note" role="status" data-note></p>
    </div>
  `;

  const segGroup = root.querySelector('.seg-group');
  const syncSeg = attachSpringSegment(segGroup);
  const modeButtons = [...segGroup.querySelectorAll('button')];
  const runBtn = root.querySelector('[data-run]');
  const nodesWrap = root.querySelector('.query-nodes');
  const steps = [...root.querySelectorAll('[data-step]')];
  const fill = root.querySelector('[data-fill]');
  const timer = root.querySelector('[data-timer]');
  const note = root.querySelector('[data-note]');

  function setStaticState() {
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
    nodesWrap.dataset.mode = mode;
    steps.forEach((el, idx) => {
      el.classList.toggle('is-active', mode === 'before' || idx === 0);
      el.classList.toggle('is-dim', mode === 'after' && idx > 0);
    });
    fill.style.width = mode === 'before' ? '100%' : '2.5%';
    timer.textContent = mode === 'before' ? '4.0s' : '0.1s';
    note.textContent =
      mode === 'before'
        ? '테이블 4개를 조인하고 주문별 상세 금액을 합산한다.'
        : '결제할 때 미리 계산해 저장한 최종 금액을 읽는다.';
  }

  function runSimulation() {
    if (rafId) cancelAnimationFrame(rafId);
    const reduced = isReducedMotion();
    const targetSec = mode === 'before' ? 4.0 : 0.1;
    // Compress real 4.0s -> 1600ms while preserving exact 40:1 ratio (0.1s -> 40ms)
    const durationMs = reduced ? 0 : mode === 'before' ? 1600 : 40;
    const start = performance.now();

    if (durationMs === 0) {
      setStaticState();
      return;
    }

    note.textContent = mode === 'before' ? '조인 후 합산 실행 중…' : '비정규화 컬럼 읽는 중…';

    function frame(now) {
      const p = Math.min(1, (now - start) / durationMs);
      const sec = p * targetSec;
      const pct = (sec / 4.0) * 100;
      fill.style.width = `${Math.max(2.5, pct).toFixed(1)}%`;
      timer.textContent = `${sec.toFixed(1)}s`;

      if (mode === 'before') {
        const activeStep = Math.min(3, Math.floor(p * 4));
        steps.forEach((el, idx) => {
          el.classList.toggle('is-active', idx <= activeStep);
          el.classList.toggle('is-dim', idx > activeStep);
        });
      }

      if (p < 1) {
        rafId = requestAnimationFrame(frame);
      } else {
        rafId = null;
        timer.textContent = `${targetSec.toFixed(1)}s`;
        note.textContent =
          mode === 'before'
            ? '조회 완료 (4.0s) · 변경 후 모드로 전환해 SQL 실행 시간 차이를 비교할 수 있다.'
            : '조회 완료 (0.1s) · 다중 조인을 제거해 약 4초에서 0.1초로 단축됐다.';
      }
    }

    rafId = requestAnimationFrame(frame);
  }

  modeButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      mode = btn.dataset.mode;
      modeButtons.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      syncSeg();
      setStaticState();
      runSimulation();
    });
  });

  runBtn.addEventListener('click', runSimulation);
  setStaticState();
}
