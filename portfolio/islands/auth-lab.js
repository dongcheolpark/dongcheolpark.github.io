import { attachSpringSegment } from '../domain/spring.mjs';

function mountSync(root) {
  let state = {
    live: '인증됨',
    vod: '인증됨',
    cookie: 'access_token (유효)',
    rule: '공통 패키지 · 정상 세션 유지',
    tone: 'ok',
  };

  const actions = [
    {
      id: 'login',
      label: '로그인',
      next: {
        live: '인증됨',
        vod: '인증됨',
        cookie: 'access_token (발급)',
        rule: '상위 도메인 쿠키 발급 → 두 사이트 즉시 동기화',
        tone: 'ok',
      },
    },
    {
      id: 'expire',
      label: '토큰 만료',
      next: {
        live: '만료 감지',
        vod: '만료 감지',
        cookie: 'access_token (만료)',
        rule: '두 사이트가 동일한 만료 규칙으로 갱신 시도',
        tone: 'warn',
      },
    },
    {
      id: 'refresh',
      label: '토큰 갱신',
      next: {
        live: '인증됨',
        vod: '인증됨',
        cookie: 'access_token (갱신됨)',
        rule: '공통 패키지에서 재발급 → 두 사이트 모두 세션 유지',
        tone: 'ok',
      },
    },
    {
      id: 'logout',
      label: '로그아웃',
      next: {
        live: '로그아웃',
        vod: '로그아웃',
        cookie: '쿠키 제거됨',
        rule: '상위 도메인 쿠키 삭제로 두 사이트 동시 로그아웃',
        tone: 'idle',
      },
    },
  ];

  root.innerHTML = `
    <div class="craft-fig">
      <div class="craft-controls">
        <div class="seg-group" role="group" aria-label="인증 이벤트">
          ${actions
            .map(
              (a, i) =>
                `<button type="button" data-action="${a.id}" aria-pressed="${i === 0}">${a.label}</button>`
            )
            .join('')}
        </div>
      </div>
      <div class="craft-grid-2">
        <div class="craft-box" data-box="live">
          <span class="craft-kicker">실시간 수업</span>
          <strong data-val="live"></strong>
        </div>
        <div class="craft-box" data-box="vod">
          <span class="craft-kicker">동영상 강의</span>
          <strong data-val="vod"></strong>
        </div>
      </div>
      <div class="craft-connector" aria-hidden="true">↕ 공통 인증 패키지</div>
      <div class="craft-box craft-box-wide" data-box="cookie">
        <span class="craft-kicker">상위 도메인 쿠키</span>
        <strong data-val="cookie"></strong>
      </div>
      <p class="craft-note" role="status" data-val="rule"></p>
    </div>
  `;

  const segGroup = root.querySelector('.seg-group');
  const syncSeg = attachSpringSegment(segGroup);
  const buttons = [...segGroup.querySelectorAll('button')];

  function render(pulse = false) {
    root.querySelector('[data-val="live"]').textContent = state.live;
    root.querySelector('[data-val="vod"]').textContent = state.vod;
    root.querySelector('[data-val="cookie"]').textContent = state.cookie;
    root.querySelector('[data-val="rule"]').textContent = state.rule;
    root.querySelector('.craft-fig').dataset.tone = state.tone;

    if (pulse) {
      for (const box of root.querySelectorAll('.craft-box')) {
        box.classList.remove('is-pulsing');
        void box.offsetWidth;
        box.classList.add('is-pulsing');
      }
    }
  }

  buttons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = actions.find((a) => a.id === btn.dataset.action);
      if (!target) return;
      state = target.next;
      buttons.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      syncSeg();
      render(true);
    });
  });

  render(false);
}

function mountUrl(root) {
  let device = 'mobile';

  root.innerHTML = `
    <div class="craft-fig">
      <div class="craft-controls craft-controls-split">
        <div class="seg-group" role="group" aria-label="기기 전환">
          <button type="button" data-device="mobile" aria-pressed="true">모바일 (고객)</button>
          <button type="button" data-device="pc" aria-pressed="false">PC (CS 담당자)</button>
        </div>
        <span class="craft-url-pill" aria-label="공유 URL">/mypage/payments</span>
      </div>
      <div class="url-stage" data-device="mobile">
        <div class="url-sidebar">
          <span class="craft-kicker">메뉴</span>
          <span class="url-nav-item">프로필</span>
          <span class="url-nav-item is-active">결제 내역</span>
          <span class="url-nav-item">수강 관리</span>
        </div>
        <div class="url-detail">
          <span class="craft-kicker">상세 화면 · 동일 URL</span>
          <strong>결제 내역</strong>
          <span class="url-line"></span>
          <span class="url-line short"></span>
        </div>
      </div>
      <p class="craft-note" role="status" data-url-note></p>
    </div>
  `;

  const segGroup = root.querySelector('.seg-group');
  const syncSeg = attachSpringSegment(segGroup);
  const buttons = [...segGroup.querySelectorAll('button')];
  const stage = root.querySelector('.url-stage');
  const note = root.querySelector('[data-url-note]');

  function render() {
    stage.dataset.device = device;
    note.textContent =
      device === 'mobile'
        ? '모바일에서는 메뉴와 상세를 분리해 표시합니다. 주소는 /mypage/payments입니다.'
        : '같은 주소를 PC에서 열면 좌측 메뉴와 상세 화면을 함께 표시합니다.';
  }

  buttons.forEach((btn) => {
    btn.addEventListener('click', () => {
      device = btn.dataset.device;
      buttons.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      syncSeg();
      render();
    });
  });

  render();
}

export function mount(root) {
  const variant = root.dataset.variant ?? 'sync';
  if (variant === 'url') {
    mountUrl(root);
  } else {
    mountSync(root);
  }
}
