import { attachSpringSegment } from '../domain/spring.mjs';

function mountSync(root) {
  let mode = 'before';
  let eventId = 'expire';

  const events = [
    { id: 'login', label: '로그인' },
    { id: 'expire', label: '토큰 만료' },
    { id: 'update', label: '신규 토큰 수신' },
    { id: 'logout', label: '로그아웃' },
  ];

  const scenarios = {
    before: {
      connector: '✕ 서비스별 개별 인증 로직 · 도메인 분리',
      storageLabel: '저장소 · 규칙 상태 (불일치)',
      login: {
        live: '인증됨',
        vod: '미인증 (재로그인 필요)',
        storage: '실시간 수업에만 인증 정보 저장',
        note: '두 서비스의 인증 저장소가 분리돼 다른 서비스로 이동하면 다시 로그인해야 한다.',
      },
      expire: {
        live: '만료 처리 · 로그아웃',
        vod: '이전 상태 유지 (인증 오류 위험)',
        storage: '만료 대응 규칙이 서비스마다 다름',
        note: '한쪽에서 토큰이 만료됐지만 다른 서비스는 만료 처리를 누락해 인증 오류가 생긴다.',
      },
      update: {
        live: '신규 토큰 저장',
        vod: '기존 토큰 유지 (상태 어긋남)',
        storage: 'API 응답으로 받은 새 토큰이 미공유',
        note: '한 서비스에서 새 토큰을 저장해도 다른 서비스에는 반영되지 않아 요청 결과가 엇갈린다.',
      },
      logout: {
        live: '로그아웃',
        vod: '인증 상태 잔존',
        storage: '실시간 수업 세션만 제거됨',
        note: '한쪽에서 로그아웃해도 다른 서비스에 이전 로그인 상태가 그대로 남는다.',
      },
    },
    after: {
      connector: '↕ 모노레포 공통 인증 패키지 · 공통 API 계층',
      storageLabel: '상위 도메인 인증 쿠키 (동기화)',
      login: {
        live: '인증됨',
        vod: '인증됨 (자동 동기화)',
        storage: '상위 도메인 쿠키에 인증 상태 저장',
        note: '어느 서비스에서 로그인하더라도 상위 도메인 쿠키를 통해 두 서비스가 같은 인증 상태를 공유한다.',
      },
      expire: {
        live: '만료 감지 · 동일 규칙 처리',
        vod: '만료 감지 · 동일 규칙 처리',
        storage: '공통 패키지의 단일 만료 규칙 통과',
        note: '두 서비스가 공통 인증 패키지의 같은 만료 규칙을 실행해 서비스 간 상태 불일치를 막는다.',
      },
      update: {
        live: '신규 토큰 반영',
        vod: '신규 토큰 반영',
        storage: '상위 도메인 쿠키에 신규 토큰 저장',
        note: '요청 과정에서 전달받은 새 토큰을 공통 패키지가 저장해 두 서비스가 같은 최신 상태를 유지한다.',
      },
      logout: {
        live: '로그아웃',
        vod: '로그아웃',
        storage: '상위 도메인 인증 쿠키 제거',
        note: '공통 로그아웃 규칙으로 상위 도메인 쿠키를 정리해 두 서비스가 동시에 로그아웃된다.',
      },
    },
  };

  root.innerHTML = `
    <div class="craft-fig">
      <div class="craft-controls craft-controls-split">
        <div class="seg-group" role="group" aria-label="인증 구조 선택" data-mode-group>
          <button type="button" data-mode="before" aria-pressed="true">변경 전 · 개별 구현</button>
          <button type="button" data-mode="after" aria-pressed="false">변경 후 · 공통 패키지</button>
        </div>
        <div class="seg-group" role="group" aria-label="실시간 수업에서 발생한 인증 이벤트" data-event-group>
          ${events
            .map(
              (ev) =>
                `<button type="button" data-event="${ev.id}" aria-pressed="${ev.id === eventId}">${ev.label}</button>`
            )
            .join('')}
        </div>
      </div>
      <div class="craft-grid-2">
        <div class="craft-box is-active" data-box="live">
          <span class="craft-kicker">실시간 수업 (이벤트 발생)</span>
          <strong data-val="live"></strong>
        </div>
        <div class="craft-box" data-box="vod">
          <span class="craft-kicker" data-vod-kicker>동영상 강의</span>
          <strong data-val="vod"></strong>
        </div>
      </div>
      <div class="craft-connector" data-connector aria-hidden="true"></div>
      <div class="craft-box craft-box-wide" data-box="storage">
        <span class="craft-kicker" data-storage-label></span>
        <strong data-val="storage"></strong>
      </div>
      <p class="craft-note" role="status" data-val="note"></p>
    </div>
  `;

  const modeGroup = root.querySelector('[data-mode-group]');
  const eventGroup = root.querySelector('[data-event-group]');
  const syncModeSeg = attachSpringSegment(modeGroup);
  const syncEventSeg = attachSpringSegment(eventGroup);
  const modeButtons = [...modeGroup.querySelectorAll('button')];
  const eventButtons = [...eventGroup.querySelectorAll('button')];
  const vodBox = root.querySelector('[data-box="vod"]');
  const storageBox = root.querySelector('[data-box="storage"]');
  const vodKicker = root.querySelector('[data-vod-kicker]');
  const connector = root.querySelector('[data-connector]');
  const storageLabel = root.querySelector('[data-storage-label]');

  function render(pulse = false) {
    const group = scenarios[mode];
    const current = group[eventId];
    const isBefore = mode === 'before';

    root.querySelector('[data-val="live"]').textContent = current.live;
    root.querySelector('[data-val="vod"]').textContent = current.vod;
    root.querySelector('[data-val="storage"]').textContent = current.storage;
    root.querySelector('[data-val="note"]').textContent = current.note;
    connector.textContent = group.connector;
    storageLabel.textContent = group.storageLabel;
    vodKicker.textContent = isBefore ? '동영상 강의 · 상태 불일치' : '동영상 강의 · 동기화됨';

    vodBox.classList.toggle('is-mismatch', isBefore);
    vodBox.classList.toggle('is-active', !isBefore);
    storageBox.classList.toggle('is-mismatch', isBefore);
    connector.classList.toggle('is-mismatch', isBefore);

    if (pulse) {
      for (const box of root.querySelectorAll('.craft-box')) {
        box.classList.remove('is-pulsing');
        void box.offsetWidth;
        box.classList.add('is-pulsing');
      }
    }
  }

  modeButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      mode = btn.dataset.mode;
      modeButtons.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      syncModeSeg();
      render(true);
    });
  });

  eventButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      eventId = btn.dataset.event;
      eventButtons.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      syncEventSeg();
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
        ? '모바일에서는 메뉴와 상세를 분리해 표시한다. 주소는 /mypage/payments다.'
        : '같은 주소를 PC에서 열면 좌측 메뉴와 상세 화면을 함께 표시한다.';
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
