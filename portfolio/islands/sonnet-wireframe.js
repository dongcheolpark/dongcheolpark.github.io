import { attachSpringSegment } from '../domain/spring.mjs';

export function mount(root) {
  let screen = 'profile';
  let sortOrder = 'latest';
  let searchTab = 'music';
  let featuredTrack = { title: '붉은 노을', artist: 'BIGBANG' };
  let followingOther = false;
  let likedFeed = false;
  let handleValue = 'dongcheol_022';
  let history = [
    { title: '가짜 꿈', artist: 'Ajory-Kenshi', date: '2025-10-30', memo: '늦은 밤 반복해서 들었던 트랙' },
    { title: 'Sunset Glow', artist: 'BIGBANG', date: '2025-10-31', memo: '오늘의 추천곡으로 등록한 곡' },
    { title: '60s Cardin', artist: 'Glen Check', date: '2025-10-25', memo: '드라이브할 때 듣기 좋은 리듬' },
    { title: 'Take pills', artist: '바밍타이거', date: '2025-10-21', memo: '가사 전개가 인상적이었던 곡' },
  ];
  let statusNote = '좌측 메뉴나 화면 내부 버튼을 눌러 Sonnets의 실제 레이아웃과 사용 흐름을 확인할 수 있습니다.';

  const screens = [
    { id: 'profile', label: '프로필 · 기록' },
    { id: 'search', label: '검색' },
    { id: 'write', label: '메모 작성' },
    { id: 'feed', label: '피드' },
    { id: 'settings', label: '설정' },
  ];

  root.innerHTML = `
    <div class="wf-wrap">
      <div class="craft-controls craft-controls-split">
        <div class="seg-group" role="group" aria-label="화면 전환" data-wf-tabs>
          ${screens
            .map(
              (s, i) =>
                `<button type="button" data-screen="${s.id}" aria-pressed="${i === 0}">${s.label}</button>`
            )
            .join('')}
        </div>
        <span class="craft-url-pill" data-wf-url>/profile/dongcheol_022</span>
      </div>

      <div class="wf-shell">
        <aside class="wf-sidebar" aria-label="와이어프레임 좌측 내비게이션">
          <div class="wf-brand">Sonnets</div>
          <button type="button" class="wf-nav" data-nav="profile">@<span data-handle-nav>dongcheol_022</span></button>
          <button type="button" class="wf-nav" data-nav="feed">피드</button>
          <button type="button" class="wf-nav" data-nav="write">기록하기</button>
          <button type="button" class="wf-nav" data-nav="settings">설정</button>
        </aside>

        <div class="wf-main">
          <div class="wf-topbar">
            <button type="button" class="wf-search-trigger" data-nav="search">
              음악, 메모, 사용자를 검색해보세요
            </button>
          </div>
          <div class="wf-viewport" data-wf-body></div>
        </div>
      </div>

      <p class="craft-note" role="status" data-wf-note></p>
    </div>
  `;

  const segGroup = root.querySelector('[data-wf-tabs]');
  const syncSeg = attachSpringSegment(segGroup);
  const tabButtons = [...segGroup.querySelectorAll('button')];
  const urlEl = root.querySelector('[data-wf-url]');
  const bodyEl = root.querySelector('[data-wf-body]');
  const noteEl = root.querySelector('[data-wf-note]');
  const navButtons = [...root.querySelectorAll('[data-nav]')];
  const handleNavEl = root.querySelector('[data-handle-nav]');

  const urls = {
    profile: () => `/profile/${handleValue}`,
    search: () => `/search?q=빅뱅&tab=${searchTab}`,
    write: () => `/music/spotify-track/user/${handleValue}/create`,
    feed: () => `/profile/${handleValue}/feed`,
    settings: () => `/profile/${handleValue}/settings`,
  };

  function setScreen(next, note) {
    screen = next;
    if (note) statusNote = note;
    tabButtons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.screen === screen)));
    syncSeg();
    render();
  }

  function renderProfile() {
    const items = sortOrder === 'latest' ? history : [...history].reverse();
    return `
      <div class="wf-hero-cover">
        <div class="wf-cover-meta">
          <span class="craft-kicker">오늘의 추천곡 · 히어로 커버</span>
          <strong>${featuredTrack.title} — ${featuredTrack.artist}</strong>
        </div>
        <button type="button" class="wf-btn" data-act="go-write">메모하기</button>
      </div>

      <div class="wf-profile-bar">
        <div class="wf-avatar" aria-hidden="true">IMG</div>
        <div>
          <strong>@${handleValue}</strong>
          <span class="craft-kicker">팔로워 5 · 팔로잉 ${followingOther ? 6 : 5}</span>
        </div>
      </div>

      <div class="wf-section-bar">
        <span class="craft-kicker">HISTORY · 앨범 커버 타임라인</span>
        <button type="button" class="wf-btn" data-act="toggle-sort">
          ${sortOrder === 'latest' ? '최신순' : '오래된순'}
        </button>
      </div>

      <div class="wf-album-grid">
        ${items
          .map(
            (item) => `
          <div class="wf-album-tile">
            <span class="wf-tile-date">${item.date}</span>
            <strong>${item.title}</strong>
            <span>${item.artist}</span>
          </div>`
          )
          .join('')}
      </div>
    `;
  }

  function renderSearch() {
    const tracks = [
      { title: '붉은 노을', artist: 'BIGBANG' },
      { title: 'LOSER', artist: 'BIGBANG' },
      { title: '하루하루', artist: 'BIGBANG' },
    ];
    return `
      <div class="wf-section-bar">
        <div class="craft-actions-inline">
          <button type="button" class="wf-btn${searchTab === 'music' ? ' is-on' : ''}" data-act="tab-music">음악 (Spotify API)</button>
          <button type="button" class="wf-btn${searchTab === 'user' ? ' is-on' : ''}" data-act="tab-user">사용자</button>
        </div>
        <span class="craft-kicker">검색어: 빅뱅</span>
      </div>
      ${
        searchTab === 'music'
          ? `<div class="wf-list">
              ${tracks
                .map(
                  (t, idx) => `
                <div class="wf-list-row">
                  <div class="wf-thumb" aria-hidden="true">ALBUM</div>
                  <div class="wf-row-info">
                    <strong>${t.title}</strong>
                    <span>${t.artist}</span>
                  </div>
                  <div class="craft-actions-inline">
                    <button type="button" class="wf-btn" data-act="set-featured" data-idx="${idx}">오늘의 추천곡</button>
                    <button type="button" class="wf-btn is-on" data-act="go-write-track" data-idx="${idx}">메모</button>
                  </div>
                </div>`
                )
                .join('')}
            </div>`
          : `<div class="wf-list">
              <div class="wf-list-row">
                <div class="wf-thumb" aria-hidden="true">USER</div>
                <div class="wf-row-info">
                  <strong>@Minoes</strong>
                  <span>오늘의 추천곡 · 촛불하나 (god)</span>
                </div>
                <button type="button" class="wf-btn${followingOther ? ' is-on' : ''}" data-act="toggle-follow">
                  ${followingOther ? '언팔로우' : '팔로우'}
                </button>
              </div>
            </div>`
      }
    `;
  }

  function renderWrite() {
    return `
      <div class="wf-player">
        <div class="wf-thumb" aria-hidden="true">PLAY</div>
        <div class="wf-row-info">
          <strong>${featuredTrack.title} — ${featuredTrack.artist}</strong>
          <span>Spotify 임베드 플레이어 · 곡 메타데이터 자동 입력</span>
        </div>
      </div>
      <div class="wf-editor-box">
        <div class="wf-section-bar">
          <strong>메모 작성하기 (BlockNote Markdown)</strong>
          <button type="button" class="wf-btn is-on" data-act="save-memo">저장</button>
        </div>
        <div class="wf-editor-lines">
          <span>감상과 생각을 자유롭게 기록합니다. 저장 시 50~100ms 내 응답 후</span>
          <span>RabbitMQ(feed.create)로 팔로워 피드 생성을 비동기 위임합니다.</span>
        </div>
      </div>
    `;
  }

  function renderFeed() {
    return `
      <div class="wf-section-bar">
        <span class="craft-kicker">팔로우 피드 · FeedData 비동기 적재</span>
        <span class="craft-kicker">최소화된 소셜 (좋아요 전용)</span>
      </div>
      <div class="wf-feed-card">
        <div class="wf-feed-cover">ALBUM COVER · 시작의 아이</div>
        <div class="wf-section-bar">
          <div>
            <strong>시작의 아이</strong>
            <span class="craft-kicker"> · @K_PaaS_USER</span>
          </div>
          <button type="button" class="wf-btn${likedFeed ? ' is-on' : ''}" data-act="toggle-like">
            ♥ ${likedFeed ? 1 : 0}
          </button>
        </div>
      </div>
    `;
  }

  function renderSettings() {
    return `
      <div class="wf-settings">
        <div class="wf-list-row">
          <div class="wf-avatar" aria-hidden="true">IMG</div>
          <div class="wf-row-info">
            <strong>프로필 사진 (MinIO S3 · file.formabridge.cc)</strong>
            <span>서버에서 10MB 이하 · JPEG/PNG/WebP 검증 후 업로드</span>
          </div>
        </div>
        <div class="wf-list-row">
          <div class="wf-row-info">
            <strong>핸들 (@${handleValue})</strong>
            <span>유니크 제약 검증 후 URL 식별자로 사용</span>
          </div>
          <button type="button" class="wf-btn" data-act="toggle-handle">핸들 전환 예시</button>
        </div>
        <div class="wf-list-row">
          <div class="wf-row-info">
            <strong>계정 세션 (HttpOnly JWT · 7일)</strong>
            <span>로그아웃 시 auth-service(/logout)에서 쿠키 제거</span>
          </div>
        </div>
      </div>
    `;
  }

  function render() {
    handleNavEl.textContent = handleValue;
    urlEl.textContent = urls[screen]();
    noteEl.textContent = statusNote;
    navButtons.forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.nav === screen);
    });

    if (screen === 'profile') bodyEl.innerHTML = renderProfile();
    else if (screen === 'search') bodyEl.innerHTML = renderSearch();
    else if (screen === 'write') bodyEl.innerHTML = renderWrite();
    else if (screen === 'feed') bodyEl.innerHTML = renderFeed();
    else bodyEl.innerHTML = renderSettings();
  }

  tabButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.screen;
      const notes = {
        profile: '프로필 화면: 상단 오늘의 추천곡 히어로 커버와 하단 앨범 커버 타임라인(HISTORY)으로 회고합니다.',
        search: '통합 검색: Spotify Web API로 곡을 찾아 바로 오늘의 추천곡 등록 또는 메모 작성으로 이동합니다.',
        write: '메모 작성: 상단 Spotify 플레이어로 들으며 BlockNote 마크다운 에디터로 30초 안에 기록합니다.',
        feed: '피드 화면: 팔로우한 유저가 메모를 남기면 RabbitMQ 워커가 적재한 FeedData를 시간순으로 조회합니다.',
        settings: '설정 화면: MinIO S3 프로필 이미지 업로드, 핸들 관리, auth-service 로그아웃을 제공합니다.',
      };
      setScreen(target, notes[target]);
    });
  });

  navButtons.forEach((btn) => {
    btn.addEventListener('click', () => setScreen(btn.dataset.nav));
  });

  bodyEl.addEventListener('click', (event) => {
    const btn = event.target.closest('[data-act]');
    if (!btn) return;
    const act = btn.dataset.act;
    const tracks = [
      { title: '붉은 노을', artist: 'BIGBANG' },
      { title: 'LOSER', artist: 'BIGBANG' },
      { title: '하루하루', artist: 'BIGBANG' },
    ];

    if (act === 'go-write') {
      setScreen('write', '추천곡에서 바로 메모 작성 화면으로 이동했습니다.');
    } else if (act === 'toggle-sort') {
      sortOrder = sortOrder === 'latest' ? 'oldest' : 'latest';
      statusNote = `HISTORY 타임라인 정렬을 ${sortOrder === 'latest' ? '최신순' : '오래된순'}으로 전환했습니다.`;
      render();
    } else if (act === 'tab-music') {
      searchTab = 'music';
      statusNote = '음악 탭: Spotify Search API 결과를 Remix Loader에서 서버 사이드로 조회합니다.';
      render();
    } else if (act === 'tab-user') {
      searchTab = 'user';
      statusNote = '사용자 탭: 핸들로 다른 유저를 검색해 프로필 방문 및 팔로우할 수 있습니다.';
      render();
    } else if (act === 'set-featured') {
      featuredTrack = tracks[Number(btn.dataset.idx)];
      setScreen('profile', `‘${featuredTrack.title}’을 오늘의 추천곡으로 등록해 프로필 상단에 반영했습니다.`);
    } else if (act === 'go-write-track') {
      featuredTrack = tracks[Number(btn.dataset.idx)];
      setScreen('write', `‘${featuredTrack.title}’의 메타데이터를 자동 채운 메모 작성 화면으로 이동했습니다.`);
    } else if (act === 'save-memo') {
      const exists = history.some((h) => h.title === featuredTrack.title);
      if (!exists) {
        history = [
          { title: featuredTrack.title, artist: featuredTrack.artist, date: '방금 전', memo: '새로 작성한 메모' },
          ...history,
        ];
      }
      setScreen('profile', '메모 저장 완료(50~100ms) → HISTORY 최상단에 반영되고 RabbitMQ로 피드 생성이 발행되었습니다.');
    } else if (act === 'toggle-follow') {
      followingOther = !followingOther;
      statusNote = followingOther
        ? '@Minoes를 팔로우했습니다. 이후 작성되는 메모가 피드에 자동으로 적재됩니다.'
        : '@Minoes 팔로우를 해제했습니다.';
      render();
    } else if (act === 'toggle-like') {
      likedFeed = !likedFeed;
      statusNote = likedFeed
        ? '좋아요를 남겼습니다. 댓글 대신 좋아요로만 반응하도록 SNS 기능을 최소화했습니다.'
        : '좋아요를 취소했습니다.';
      render();
    } else if (act === 'toggle-handle') {
      handleValue = handleValue === 'dongcheol_022' ? 'formalbridge' : 'dongcheol_022';
      statusNote = `프로필 핸들을 @${handleValue}로 변경했습니다. 프로필 URL도 함께 반영됩니다.`;
      render();
    }
  });

  render();
}
