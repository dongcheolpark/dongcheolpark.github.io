import { attachSpringSegment, isReducedMotion } from '../domain/spring.mjs';

function mountFanout(root) {
  const presets = [
    { followers: 50, label: '팔로워 50명' },
    { followers: 1500, label: '팔로워 1,500명' },
    { followers: 5000, label: '팔로워 5,000명' },
  ];

  let presetIdx = 1;
  let simulateFailure = false;
  let timerId = null;

  root.innerHTML = `
    <div class="craft-fig">
      <div class="craft-controls craft-controls-split">
        <div class="seg-group" role="group" aria-label="팔로워 규모">
          ${presets
            .map(
              (p, i) =>
                `<button type="button" data-idx="${i}" aria-pressed="${i === presetIdx}">${p.label}</button>`
            )
            .join('')}
        </div>
        <div class="craft-actions-inline">
          <button type="button" class="craft-ghost-btn" data-fail aria-pressed="false">실패 재시도</button>
          <button type="button" class="craft-action-btn" data-run>메모 발행</button>
        </div>
      </div>

      <div class="craft-grid-3">
        <div class="craft-box" data-node="web">
          <span class="craft-kicker">1. Remix Web</span>
          <strong data-web>대기 중</strong>
        </div>
        <div class="craft-box" data-node="mq">
          <span class="craft-kicker">2. RabbitMQ</span>
          <strong data-mq>feed.create (durable)</strong>
        </div>
        <div class="craft-box" data-node="worker">
          <span class="craft-kicker">3. Feed Worker</span>
          <strong data-worker>prefetch(1) 대기</strong>
        </div>
      </div>

      <div class="craft-meter">
        <div class="craft-meter-track"><span class="craft-meter-fill" data-fill></span></div>
        <strong class="craft-meter-num" data-batch>0 / 2</strong>
      </div>
      <p class="craft-note" role="status" data-note></p>
    </div>
  `;

  const segGroup = root.querySelector('.seg-group');
  const syncSeg = attachSpringSegment(segGroup);
  const segButtons = [...segGroup.querySelectorAll('button')];
  const failBtn = root.querySelector('[data-fail]');
  const runBtn = root.querySelector('[data-run]');

  const webEl = root.querySelector('[data-web]');
  const mqEl = root.querySelector('[data-mq]');
  const workerEl = root.querySelector('[data-worker]');
  const fillEl = root.querySelector('[data-fill]');
  const batchEl = root.querySelector('[data-batch]');
  const noteEl = root.querySelector('[data-note]');
  const nodes = {
    web: root.querySelector('[data-node="web"]'),
    mq: root.querySelector('[data-node="mq"]'),
    worker: root.querySelector('[data-node="worker"]'),
  };

  function clearTimers() {
    if (timerId) {
      clearTimeout(timerId);
      timerId = null;
    }
  }

  function highlight(activeKey) {
    for (const [key, el] of Object.entries(nodes)) {
      el.classList.toggle('is-active', key === activeKey);
    }
  }

  function resetView() {
    clearTimers();
    const { followers } = presets[presetIdx];
    const batches = Math.ceil(followers / 1000);
    highlight(null);
    webEl.textContent = '메모 저장 대기';
    mqEl.textContent = 'feed.create (durable)';
    workerEl.textContent = 'prefetch(1) 대기';
    fillEl.style.width = '0%';
    batchEl.textContent = `0 / ${batches} 배치`;
    noteEl.textContent = `팔로워 ${followers.toLocaleString()}명 대상 · 1,000건 단위로 ${batches}회 배치 생성합니다.`;
  }

  function runFlow() {
    clearTimers();
    const { followers } = presets[presetIdx];
    const batches = Math.ceil(followers / 1000);
    const stepMs = isReducedMotion() ? 40 : 420;

    // Step 1: Web server responds immediately & publishes
    highlight('web');
    webEl.textContent = '200 OK 즉시 응답';
    mqEl.textContent = 'persistent 발행';
    workerEl.textContent = '수신 준비';
    fillEl.style.width = '10%';
    noteEl.textContent = '웹 서버가 메모를 저장하고 feed.create 큐에 발행한 뒤 즉시 응답했습니다.';

    let currentBatch = 0;
    let retried = false;

    function nextBatch() {
      currentBatch += 1;
      highlight('worker');
      mqEl.textContent = '소비 중 (unacked)';

      if (simulateFailure && !retried && currentBatch === 1) {
        retried = true;
        workerEl.textContent = '오류 → NACK 재큐잉';
        mqEl.textContent = '큐 재적재 (requeue)';
        noteEl.textContent =
          '처리 중 오류가 발생해 channel.nack(msg, false, true)로 재큐잉했습니다. skipDuplicates로 안전하게 재시도합니다.';
        currentBatch = 0;
        timerId = setTimeout(nextBatch, stepMs + 280);
        return;
      }

      const processed = Math.min(followers, currentBatch * 1000);
      const pct = Math.round((currentBatch / batches) * 100);
      workerEl.textContent = `${processed.toLocaleString()}건 삽입`;
      fillEl.style.width = `${pct}%`;
      batchEl.textContent = `${currentBatch} / ${batches} 배치`;
      noteEl.textContent = `Feed Worker가 createMany 배치 ${currentBatch}/${batches} (${processed.toLocaleString()}건)를 처리 중입니다.`;

      if (currentBatch < batches) {
        timerId = setTimeout(nextBatch, stepMs);
      } else {
        timerId = setTimeout(() => {
          highlight('mq');
          mqEl.textContent = 'ACK 완료 (큐 비움)';
          workerEl.textContent = '처리 완료 · 대기';
          noteEl.textContent = `총 ${followers.toLocaleString()}건의 FeedData 생성을 마치고 channel.ack(msg)로 완료했습니다.`;
        }, stepMs);
      }
    }

    timerId = setTimeout(() => {
      highlight('mq');
      mqEl.textContent = '메시지 전달됨';
      timerId = setTimeout(nextBatch, stepMs);
    }, stepMs);
  }

  segButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      presetIdx = Number(btn.dataset.idx);
      segButtons.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      syncSeg();
      resetView();
    });
  });

  failBtn.addEventListener('click', () => {
    simulateFailure = !simulateFailure;
    failBtn.setAttribute('aria-pressed', String(simulateFailure));
    noteEl.textContent = simulateFailure
      ? '실패 시뮬레이션 켜짐: 첫 배치에서 NACK 재큐잉 후 재처리 흐름을 확인합니다.'
      : '실패 시뮬레이션 꺼짐: 정상 배치 처리 후 ACK 흐름을 확인합니다.';
  });

  runBtn.addEventListener('click', runFlow);
  resetView();
}

function mountK8s(root) {
  const routes = [
    {
      path: '/music/*',
      service: 'music-service',
      desc: '음악 검색·메모 작성·편집 트래픽을 전담하고 CPU 70% / Mem 80% 기준으로 최대 10 Pod까지 확장합니다.',
      hpa: true,
    },
    {
      path: '/profile/*',
      service: 'profile-service',
      desc: '프로필·랭킹·팔로우·피드 조회 트래픽을 독립 Deployment로 처리합니다.',
      hpa: true,
    },
    {
      path: '/auth/*',
      service: 'auth-service',
      desc: 'Google OAuth 콜백·로그아웃·프로필 리다이렉트 인증 경로를 분리합니다.',
      hpa: true,
    },
    {
      path: 'file.*',
      service: 'minio-service',
      desc: '업로드 용량 제한을 해제한 별도 호스트(file.formabridge.cc)로 오브젝트 스토리지를 연결합니다.',
      hpa: false,
    },
  ];

  let activeIdx = 0;
  let burst = false;

  root.innerHTML = `
    <div class="craft-fig">
      <div class="craft-controls craft-controls-split">
        <div class="seg-group" role="group" aria-label="Ingress 경로 선택">
          ${routes
            .map(
              (r, i) =>
                `<button type="button" data-idx="${i}" aria-pressed="${i === 0}">${r.path}</button>`
            )
            .join('')}
        </div>
        <button type="button" class="craft-ghost-btn" data-burst aria-pressed="false">트래픽 급증 (CPU 85%)</button>
      </div>

      <div class="k8s-grid">
        ${routes
          .map(
            (r, i) => `
          <div class="craft-box" data-svc="${i}">
            <span class="craft-kicker">${r.path}</span>
            <strong>${r.service}</strong>
            <div class="pod-row" data-pods="${i}"></div>
          </div>`
          )
          .join('')}
      </div>
      <p class="craft-note" role="status" data-note></p>
    </div>
  `;

  const segGroup = root.querySelector('.seg-group');
  const syncSeg = attachSpringSegment(segGroup);
  const segButtons = [...segGroup.querySelectorAll('button')];
  const burstBtn = root.querySelector('[data-burst]');
  const noteEl = root.querySelector('[data-note]');

  function render() {
    const active = routes[activeIdx];
    routes.forEach((route, i) => {
      const box = root.querySelector(`[data-svc="${i}"]`);
      const podsEl = root.querySelector(`[data-pods="${i}"]`);
      const isSelected = i === activeIdx;
      box.classList.toggle('is-active', isSelected);
      box.classList.toggle('is-dim', !isSelected);

      const podCount = isSelected && burst && route.hpa ? 3 : 1;
      podsEl.innerHTML = Array.from(
        { length: podCount },
        (_, p) => `<span class="pod-chip">pod-${p + 1}</span>`
      ).join('');
    });

    if (burst && active.hpa) {
      noteEl.textContent = `${active.service} CPU가 70% 임계치를 넘어 HPA가 해당 서비스만 1 → 3 Pod로 확장했습니다. 다른 서비스에는 영향이 없습니다.`;
    } else if (burst && !active.hpa) {
      noteEl.textContent = `minio-service는 영속 볼륨 스토리지 서비스로, 앱 서버 HPA와 분리되어 운영됩니다.`;
    } else {
      noteEl.textContent = active.desc;
    }
  }

  segButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      activeIdx = Number(btn.dataset.idx);
      segButtons.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      syncSeg();
      render();
    });
  });

  burstBtn.addEventListener('click', () => {
    burst = !burst;
    burstBtn.setAttribute('aria-pressed', String(burst));
    render();
  });

  render();
}

export function mount(root) {
  const variant = root.dataset.variant ?? 'fanout';
  if (variant === 'k8s') {
    mountK8s(root);
  } else {
    mountFanout(root);
  }
}
