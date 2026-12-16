import { attachSpringSegment, isReducedMotion } from '../domain/spring.mjs';

function mountBuild(root) {
  const scenarios = {
    dev: {
      label: '개발 서버 시작',
      before: 60,
      after: 10,
      note: '개발 서버 시작 시간이 약 60초에서 10초로 83% 단축됐고, 저장 시 전체 새로고침 없이 HMR이 반영된다.',
    },
    prod: {
      label: '배포 빌드',
      before: 120,
      after: 30,
      note: '배포 빌드 시간이 약 120초에서 30초로 75% 단축됐다.',
    },
  };

  let key = 'dev';
  let rafId = null;

  root.innerHTML = `
    <div class="craft-fig">
      <div class="craft-controls craft-controls-split">
        <div class="seg-group" role="group" aria-label="비교 항목">
          <button type="button" data-key="dev" aria-pressed="true">개발 서버 시작</button>
          <button type="button" data-key="prod" aria-pressed="false">배포 빌드</button>
        </div>
        <button type="button" class="craft-action-btn" data-run>측정 결과 재생</button>
      </div>
      <div class="race-rows">
        <div class="race-row">
          <div class="race-head">
            <span>Webpack (변경 전)</span>
            <strong data-before-time>60s</strong>
          </div>
          <div class="craft-meter-track"><span class="craft-meter-fill is-muted" data-before-bar></span></div>
        </div>
        <div class="race-row">
          <div class="race-head">
            <span>Vite (변경 후)</span>
            <strong data-after-time>10s</strong>
          </div>
          <div class="craft-meter-track"><span class="craft-meter-fill" data-after-bar></span></div>
        </div>
      </div>
      <p class="craft-note" role="status" data-note></p>
    </div>
  `;

  const segGroup = root.querySelector('.seg-group');
  const syncSeg = attachSpringSegment(segGroup);
  const buttons = [...segGroup.querySelectorAll('button')];
  const runBtn = root.querySelector('[data-run]');
  const beforeTime = root.querySelector('[data-before-time]');
  const afterTime = root.querySelector('[data-after-time]');
  const beforeBar = root.querySelector('[data-before-bar]');
  const afterBar = root.querySelector('[data-after-bar]');
  const note = root.querySelector('[data-note]');

  function setStatic() {
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
    const s = scenarios[key];
    beforeTime.textContent = `${s.before}s`;
    afterTime.textContent = `${s.after}s`;
    beforeBar.style.width = '100%';
    afterBar.style.width = `${((s.after / s.before) * 100).toFixed(1)}%`;
    note.textContent = s.note;
  }

  function runRace() {
    if (rafId) cancelAnimationFrame(rafId);
    const s = scenarios[key];
    if (isReducedMotion()) {
      setStatic();
      return;
    }

    const totalMs = 1800;
    const start = performance.now();
    note.textContent = `${s.label} 비교 재생 중…`;

    function frame(now) {
      const p = Math.min(1, (now - start) / totalMs);
      const elapsedSec = p * s.before;

      const beforeElapsed = Math.min(s.before, elapsedSec);
      const afterElapsed = Math.min(s.after, elapsedSec);

      beforeBar.style.width = `${((beforeElapsed / s.before) * 100).toFixed(1)}%`;
      afterBar.style.width = `${((afterElapsed / s.before) * 100).toFixed(1)}%`;
      beforeTime.textContent = `${Math.round(beforeElapsed)}s`;
      afterTime.textContent =
        elapsedSec >= s.after ? `${s.after}s 완료` : `${Math.round(afterElapsed)}s`;

      if (p < 1) {
        rafId = requestAnimationFrame(frame);
      } else {
        rafId = null;
        beforeTime.textContent = `${s.before}s`;
        afterTime.textContent = `${s.after}s`;
        note.textContent = s.note;
      }
    }

    rafId = requestAnimationFrame(frame);
  }

  buttons.forEach((btn) => {
    btn.addEventListener('click', () => {
      key = btn.dataset.key;
      buttons.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      syncSeg();
      runRace();
    });
  });

  runBtn.addEventListener('click', runRace);
  setStatic();
}

export function mount(root) {
  mountBuild(root);
}
