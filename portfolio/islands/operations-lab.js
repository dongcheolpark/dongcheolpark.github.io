import { attachSpringSegment, isReducedMotion } from '../domain/spring.mjs';

function mountQuery(root) {
  let mode = 'after';
  let rafId = null;

  root.innerHTML = `
    <div class="craft-fig">
      <div class="craft-controls craft-controls-split">
        <div class="seg-group" role="group" aria-label="조회 방식">
          <button type="button" data-mode="before" aria-pressed="false">변경 전 · 다중 1:N JOIN</button>
          <button type="button" data-mode="after" aria-pressed="true">변경 후 · 비정규화 단일 읽기</button>
        </div>
        <button type="button" class="craft-action-btn" data-run>조회 실행</button>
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
        ? '약 20만 건 이상 테이블 4개를 매 조회마다 다중 1:N JOIN으로 합친다.'
        : '쓰기 시점 비정규화로 조회용 컬럼을 저장해 단일 레코드만 읽는다.';
  }

  function runSimulation() {
    if (rafId) cancelAnimationFrame(rafId);
    const reduced = isReducedMotion();
    const targetSec = mode === 'before' ? 4.0 : 0.1;
    // Compress real 4.0s -> 1600ms while preserving exact 40:1 ratio (0.1s -> 40ms)
    const durationMs = reduced ? 0 : mode === 'before' ? 1600 : 80;
    const start = performance.now();

    if (durationMs === 0) {
      setStaticState();
      return;
    }

    note.textContent = mode === 'before' ? '다중 1:N JOIN 실행 중…' : '비정규화 컬럼 읽는 중…';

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
            ? '조회 완료 (4.0s) · 변경 후 모드로 전환해 응답 시간 차이를 비교할 수 있다.'
            : '조회 완료 (0.1s) · 다중 조인을 제거해 평균 4초에서 0.1초로 단축됐다.';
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

function mountArchive(root) {
  const stages = [
    {
      label: '1. 추출',
      source: '미참조 후보 추출',
      glacier: '대기',
      cost: '기존 비용',
      note: '어떤 강의와도 연결되지 않은 미참조 동영상 목록을 스크립트로 추출한다.',
    },
    {
      label: '2. 재확인',
      source: '실제 참조 0건 검증',
      glacier: '백업 준비',
      cost: '기존 비용',
      note: '누락된 참조로 인한 오삭제를 막기 위해 실제 참조 여부를 이중 교차 확인한다.',
    },
    {
      label: '3. 백업',
      source: '원본 유지',
      glacier: 'Deep Archive 보관',
      cost: '백업 완료',
      note: '원본 파일을 정리하기 전 AWS S3 Glacier Deep Archive에 백업한다.',
    },
    {
      label: '4. 정리',
      source: '미사용 원본 제거',
      glacier: 'Deep Archive 보관',
      cost: '월 약 100만 원 절감',
      note: '아카이브 보관 비용을 포함하고도 월 저장 비용을 약 100만 원 절감했다.',
    },
    {
      label: '5. 복구',
      source: '필요 영상 복원',
      glacier: '백업에서 복구 검증',
      cost: '복구 경로 실증',
      note: '정리 이후 강의 재제작에 필요해진 영상을 백업에서 실제로 복구해 경로를 검증했다.',
    },
  ];

  let active = 3;

  root.innerHTML = `
    <div class="craft-fig">
      <div class="craft-controls">
        <div class="seg-group" role="group" aria-label="아카이빙 단계">
          ${stages
            .map(
              (s, i) =>
                `<button type="button" data-idx="${i}" aria-pressed="${i === active}">${s.label}</button>`
            )
            .join('')}
        </div>
      </div>
      <div class="craft-grid-3">
        <div class="craft-box">
          <span class="craft-kicker">원본 스토리지</span>
          <strong data-val="source"></strong>
        </div>
        <div class="craft-box">
          <span class="craft-kicker">Glacier Archive</span>
          <strong data-val="glacier"></strong>
        </div>
        <div class="craft-box">
          <span class="craft-kicker">비용 · 상태</span>
          <strong data-val="cost"></strong>
        </div>
      </div>
      <p class="craft-note" role="status" data-val="note"></p>
    </div>
  `;

  const segGroup = root.querySelector('.seg-group');
  const syncSeg = attachSpringSegment(segGroup);
  const buttons = [...segGroup.querySelectorAll('button')];

  function render() {
    const s = stages[active];
    root.querySelector('[data-val="source"]').textContent = s.source;
    root.querySelector('[data-val="glacier"]').textContent = s.glacier;
    root.querySelector('[data-val="cost"]').textContent = s.cost;
    root.querySelector('[data-val="note"]').textContent = s.note;
  }

  buttons.forEach((btn) => {
    btn.addEventListener('click', () => {
      active = Number(btn.dataset.idx);
      buttons.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      syncSeg();
      render();
    });
  });

  render();
}

export function mount(root) {
  const variant = root.dataset.variant ?? 'query';
  if (variant === 'archive') {
    mountArchive(root);
  } else {
    mountQuery(root);
  }
}
