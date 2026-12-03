export const sonnetCase = {
  id: 'sonnet',
  kind: 'side',
  domain: '사이드 프로젝트 · 제9회 K-PaaS 공모전 · 4인 팀',
  scope: '4인 팀(formalbridge) 대표 · 최다 기여(106커밋) · 프로젝트 구조·협업 규약·풀스택·인프라',
  period: '2025.01–11',
  title: 'Sonnets — 음악 기록·피드 서비스의 구조 설계와 팀 프로젝트 운영',
  summary:
    '감상 순간의 음악과 감정을 기록하고 팔로우 피드로 나누는 사이드 프로젝트입니다. 4인 팀을 이끌며 피처 단위 구조, createService 기반 타입 추론 계층, 비동기 피드 워커와 K-PaaS 배포 파이프라인을 일관된 규칙으로 묶었습니다.',
  result: '4인 팀 프로젝트 주도(106커밋) · createService 계층 설계 · RabbitMQ·K8s 운영',
  repo: 'https://github.com/formalBridge/project_alpha',
  repoLabel: 'formalBridge/project_alpha',
  tags: ['TypeScript', 'Remix', 'PostgreSQL', 'Prisma', 'RabbitMQ', 'Kubernetes', 'Docker'],
  metrics: [
    { label: '팀 구성 · 기여', value: '4인 팀 대표 · 106커밋' },
    { label: '코드 구조', value: 'Feature 분리 · createService/Loader' },
    { label: '컨테이너 · 배포', value: '1.2GB→480MB · 단일 배포 23.7초' },
  ],
  lead: [
    'Sonnets(소네트)는 회사 실무가 아니라 4인 팀(formalbridge)으로 제9회 K-PaaS 활용 공모전에 출품하기 위해 기획·개발·배포한 사이드 프로젝트입니다. 음악을 들으며 떠오른 감정을 30초 안에 기록하고 앨범 커버 타임라인과 팔로우 피드로 되돌아보는 음악 전용 블로그를 만들었습니다.',
    '이 프로젝트에서 제가 집중한 부분은 두 가지입니다. 첫째는 4명이 약 10개월간 충돌 없이 기능을 쌓고 배포까지 이어갈 수 있도록 코드 계층, 타입 경계, 로컬 개발 환경, CI/CD를 일관된 구조로 관리하는 일이었습니다. 둘째는 `createService`·`createLoader`·`createAction`처럼 의존성 주입과 TypeScript 타입 추론을 활용해, 도메인이 늘어나도 데이터 계층에서 UI까지 타입이 깨지지 않는 구조를 직접 설계하는 일이었습니다.',
  ],
  constraints: [
    '4인 팀이 auth·profile·music·search·feed 도메인을 병렬 개발해도 파일 위치와 계층 책임이 흔들리지 않아야 함',
    'DB 접근(Prisma)을 서비스 함수와 라우트 로더/액션에서 안전하게 주입하면서, 반환 타입이 Remix UI까지 수동 중복 없이 추론되어야 함',
    '메모 작성 시 팔로워가 많아도 HTTP 응답(50~100ms)이 피드 생성 때문에 지연되지 않고, 워커 재시작 시 메시지가 유실되지 않아야 함',
    '단일 코드베이스의 개발 속도를 유지하면서 도메인별 배포·스케일링과 로컬 개발 환경 재현을 단순하게 유지해야 함',
  ],
  sections: [
    {
      id: 'product-flow',
      title: '서비스 구성과 사용 흐름: 5개 핵심 화면으로 만든 기록 경험',
      paragraphs: [
        '기존 블로그나 SNS에서는 음악 감상과 기록이 분리되어 있었습니다. 인스타그램 스토리는 24시간 뒤 사라지고, 카카오톡은 이전 기록을 찾기 어려웠으며, 일반 블로그에 곡명·아티스트·앨범 커버를 직접 찾아 올리는 데 최소 3~5분이 걸렸습니다. Sonnets는 Spotify Web API로 메타데이터를 자동 채워 기록 과정을 30초 이내로 줄이고, 댓글 대신 좋아요로만 반응하는 최소화된 소셜 피드에 집중했습니다.',
        '화면은 좌측 고정 내비게이션(`@핸들`, `피드`, `기록하기`, `설정`)과 상단 통합 검색바(`음악, 메모, 사용자를 검색해보세요`)를 공통 셸로 두고 다섯 가지 핵심 흐름으로 이어집니다. 첫 방문 시 별도 가입 양식 없이 Google OAuth 2.0으로 로그인하면 계정이 자동 생성되어 프로필 화면으로 이동합니다.',
        '프로필 화면 상단에는 ‘오늘의 추천곡’ 히어로 커버가 놓이고, 하단에는 기록한 메모들이 앨범 커버 그리드(`HISTORY`, 최신순·오래된순 정렬)로 쌓입니다. 상단 검색창에서 곡을 찾으면 결과에서 바로 ‘오늘의 추천곡’으로 지정하거나 ‘메모’ 화면으로 이동해 상단 Spotify 플레이어와 중앙 BlockNote 마크다운 에디터로 기록을 남깁니다. ‘사용자’ 탭에서 다른 리스너를 팔로우하면 좌측 `피드`에서 새 메모를 받아볼 수 있고, `설정`에서 MinIO 기반 프로필 사진과 `@핸들`을 관리합니다.',
      ],
      island: {
        name: 'sonnet-wireframe',
        title: 'Sonnets 화면 레이아웃 · 사용 흐름 와이어프레임',
        badge: '직접 조작 가능',
        fallback:
          '좌측 내비게이션(@핸들·피드·기록하기·설정)과 상단 통합 검색바를 중심으로 프로필(오늘의 추천곡·HISTORY), 검색(음악/사용자), Spotify 플레이어+메모 작성, 팔로우 피드, 설정 화면으로 구성됩니다.',
      },
    },
    {
      id: 'architecture-and-create-service',
      title: '팀 협업 구조와 createService·createLoader 기반 타입 추론 계층',
      paragraphs: [
        '4명이 동시에 여러 기능을 개발할 때 가장 먼저 생기는 문제는 라우트 파일 안에 DB 쿼리, 입력 검증, 외부 API 호출, UI가 뒤섞이는 것입니다. 이를 막기 위해 `app/routes/`는 얇은 진입점으로만 두고 실제 구현은 도메인별 `app/features/{auth,profile,music,search,feed}` 아래 `loader`, `action`, `services`, `schema`, `pages`, `components`로 분리했습니다. 외부 시스템 연동(Google OAuth·JWT, Spotify API, MinIO)은 `app/external/` 경계 뒤에 모아 두어, 초기 MusicBrainz API를 Spotify Web API로 교체할 때도 `SearchMusic`과 `IMusicSearchAPI` 경계 덕분에 상위 기능 코드를 거의 건드리지 않았습니다.',
        '데이터 계층의 핵심으로 `createService`와 `createLoader`·`createAction` 래퍼를 설계했습니다. 서비스 함수가 전역 DB 인스턴스를 직접 import하지 않고 `(db: PrismaClient) => (args?: ArgType) => Promise<ReturnType>` 커링 형태로 DB를 주입받도록 만들어, 함수의 의존성과 입출력 경계를 명확히 했습니다. 호출 측에서는 `fetchUserProfile(db)({ userId })`처럼 입력 인자와 반환 타입이 제네릭으로 자동 연결됩니다.',
        '여기에 Prisma의 `Prisma.*GetPayload<{ include: ... }>`로 관계 포함 반환 타입을 정확히 추론하고, `createLoader<LoaderReturnType>`가 내부 `loader`의 반환 타입을 그대로 보존해 반환하도록 구성했습니다. 덕분에 DB 스키마·`include` 옵션이 바뀌어도 별도의 DTO 타입을 수동으로 다시 적지 않고 `services → loader → Remix 컴포넌트(useLoaderData<typeof loader>)`까지 타입이 끊기지 않고 추론됩니다. 또한 서버에서는 `PrismaClient` 싱글턴(`getPrisma.tsx`)을 주입해 요청마다 커넥션이 중복 생성되지 않도록 관리했습니다.',
      ],
      tradeoff: {
        question: '팀 개발에서 DB 접근과 라우트 간 타입 연결을 어떻게 표준화할 것인가',
        options: [
          {
            approach: '각 라우트에서 Prisma 직접 호출 + 수동 DTO 타입 정의',
            pros: '초기 보일러플레이트 없이 바로 쿼리 작성 가능',
            cons: '라우트와 DB가 강결합되고, 스키마·include 변경 시 DTO 타입 불일치가 쉽게 발생',
          },
          {
            approach: 'Feature 계층 분리 + createService 커링·createLoader 제네릭 타입 추론 (채택)',
            pros: 'DB 의존성 주입 통일, 서비스→로더→UI까지 엔드투엔드 타입 추론 유지, 팀원 간 코드 패턴 일관화',
            cons: '초기에 디렉터리 규칙과 래퍼 사용법을 팀 내에서 합의·공유해야 함',
            selected: true,
          },
        ],
      },
      code: {
        caption: '실제 커링·타입 추론 유틸 및 사용 예시 (createService.ts / createLoader.tsx / profile/services.ts)',
        lang: 'ts',
        snippet: `// app/utils/createService.ts — DB 주입 커링 + 입출력 제네릭 추론
export default function createService<
  ArgType extends Record<string, unknown>,
  ReturnType
>(serviceCallback: (db: PrismaClient, args: ArgType) => Promise<ReturnType>) {
  return (db: PrismaClient) => (args?: ArgType) => {
    return serviceCallback(db, args ?? ({} as ArgType));
  };
}

// app/utils/createLoader.tsx — db 주입 후에도 LoaderReturnType 그대로 보존
export default function createLoader<LoaderReturnType>(
  loader: (args: LoaderFunctionArgs & { db: PrismaClient }) => LoaderReturnType
) {
  return (args: LoaderFunctionArgs) => loader({ ...args, db: prisma });
}

// app/features/profile/services.ts — Prisma GetPayload로 관계 타입까지 추론
export const fetchUserMusicMemo = createService<
  { userId: number; sortOrder?: 'asc' | 'desc' },
  Prisma.UserMusicMemoGetPayload<{ include: { song: true } }>[]
>(async (db, { userId, sortOrder = 'desc' }) =>
  db.userMusicMemo.findMany({ where: { userId }, include: { song: true }, orderBy: { updatedAt: sortOrder } })
);`,
      },
    },
    {
      id: 'data-model-and-auth',
      title: '프로젝트 관리: 개발 환경 통일, 데이터 모델과 Stateless 인증',
      paragraphs: [
        '팀원이 각자 다른 OS·Node 버전·로컬 DB 설정으로 막히지 않도록 `.nvmrc`·`.tool-versions`와 `docker-compose.yml`로 앱과 PostgreSQL 개발 환경을 통일했고, `pnpm docker:dev` 한 줄로 실행할 수 있게 정리했습니다. PR 단계에서는 GitHub Actions의 `CodeCheck`(ESLint·Prettier·TypeScript)와 `BuildCheck`를 자동 실행해 병합 전 오류를 미리 걸렀습니다.',
        'PostgreSQL 스키마는 도메인 불변식을 DB 제약으로 고정했습니다. `Song`은 `[title, artist]` 복합 유니크 제약으로 중복 곡 저장을 막고, `UserRanking`은 `[userId, songId]`와 `[userId, rank]` 이중 유니크 제약으로 랭킹 충돌을 차단했습니다. `UserMusicMemo`는 `[userId, songId]` 유니크 제약 아래 태그·좋아요를 연결했고, `Follow`는 `[followerId, followingId]` 유니크 및 양방향 인덱스를 두었습니다.',
        '인증은 비밀번호 관리 부담과 가입 장벽을 줄이기 위해 Google OAuth 2.0 Authorization Code Flow만 제공했습니다. OAuth 콜백에서 일회용 `code`와 Kubernetes Secret의 `client_secret`을 서버 간 교환해 자동 가입·로그인을 마친 뒤, 서버 세션을 두지 않는 HttpOnly JWT 쿠키(만료 7일, TLS 적용)를 발급해 다중 Pod 환경에서도 Stateless하게 인증을 검증했습니다.',
      ],
    },
    {
      id: 'async-feed-worker',
      title: '팔로워 피드 Fan-out을 RabbitMQ와 독립 워커로 비동기 분리했습니다',
      paragraphs: [
        '메모 작성 시 팔로워들의 `FeedData`를 HTTP 요청 안에서 동기 삽입하면, 팔로워가 500명만 되어도 2~3초 이상 대기하게 되고 중간 실패 시 롤백 경계도 모호해집니다. 음악 블로그 피드는 몇 초의 최종 일관성을 허용할 수 있다고 판단해, 웹 서버는 메모 저장(50~100ms) 직후 RabbitMQ `feed.create` durable 큐에 `{ memoId, authorId }`를 `persistent: true`로 발행(10ms 미만)하고 즉시 응답하도록 분리했습니다.',
        '독립 배포된 `workers/feed` 워커는 `prefetch(1)`로 과부하를 막고 팔로워를 1,000건씩 묶어 `prisma.feedData.createMany(..., { skipDuplicates: true })`로 배치 삽입합니다. 완료 시에만 `ack`하고 실패 시 `nack`으로 재큐잉하며, `SIGINT`/`SIGTERM` 시 채널·커넥션·Prisma를 순서대로 닫는 Graceful Shutdown을 구현했습니다.',
      ],
      code: {
        caption: '실제 워커 구현 발췌 (workers/feed/src/index.ts)',
        lang: 'ts',
        snippet: `const BATCH_SIZE = 1000;
for (let i = 0; i < followers.length; i += BATCH_SIZE) {
  const batch = followers.slice(i, i + BATCH_SIZE);
  await prisma.feedData.createMany({
    data: batch.map((f) => ({ userId: f.followerId, memoId })),
    skipDuplicates: true,
  });
}

channel.consume(QUEUE_NAME, async (msg) => {
  if (!msg) return;
  try {
    await createFeedsForFollowers(JSON.parse(msg.content.toString()));
    channel.ack(msg);
  } catch {
    channel.nack(msg, false, true);
  }
}, { noAck: false });`,
      },
      island: {
        name: 'sonnet-lab',
        variant: 'fanout',
        title: 'RabbitMQ 비동기 피드 파이프라인',
        badge: '시뮬레이터',
        fallback:
          '메모 작성 시 웹 서버가 feed.create 큐에 메시지를 발행하고, 독립 워커가 1,000건 배치로 FeedData를 생성한 뒤 ACK합니다.',
      },
    },
    {
      id: 'k8s-and-cicd',
      title: 'K-PaaS 경로별 배포·CI/CD 분리와 운영에서 확인한 한계',
      paragraphs: [
        '4인 팀 규모에서 저장소를 완전히 쪼개는 MSA 대신, 단일 Remix 코드베이스를 유지하면서 K-PaaS Kubernetes의 Nginx Ingress 경로(`/music`, `/profile`, `/auth`, `/`)로 서비스별 Deployment와 HPA를 나누는 방식을 택했습니다. 프로필 이미지는 별도 호스트(`file.formabridge.cc`, MinIO 50GB PVC)로 분리했고, PostgreSQL(20GB PVC)·RabbitMQ(10GB PVC)는 StatefulSet으로, DB 마이그레이션은 별도 K8s Job으로 관리했습니다. 모든 배포는 `maxSurge: 1, maxUnavailable: 0` Rolling Update와 Readiness(5초)/Liveness(30초) Probe로 구성했습니다.',
        '컨테이너는 Multi-stage Alpine 빌드, 의존성 레이어 캐싱, non-root 실행을 적용해 이미지 크기를 1.2GB에서 480MB로 60% 이상 줄이고 재빌드 시간을 5분에서 1분으로 80% 단축했습니다. CI/CD는 GitHub Actions(이미지 빌드·SHA 태깅·GHCR 푸시)와 NHN Cloud Pipeline(4개 스테이지 독립 배포: 전체 125.3초, 단일 서비스 23.7초, 이전 태그 롤백 약 2분)으로 책임을 나누어 `kubeconfig` 외부 노출을 없앴습니다.',
        '운영을 마치며 한계도 명확히 확인했습니다. 로그와 모니터링을 `kubectl logs`와 기본 대시보드에 의존해 Pod 재시작 시 이전 로그 추적과 구간별 지연 분석이 어려웠고, 인증도 7일 만료 JWT까지만 구현해 Refresh Token 연장은 마치지 못했습니다. 이후에는 Prometheus·Grafana 메트릭, ELK 중앙 로그, Jaeger 분산 추적과 Refresh Token 도입을 후속 과제로 정리했습니다.',
      ],
      island: {
        name: 'sonnet-lab',
        variant: 'k8s',
        title: 'Nginx Ingress 경로 라우팅 · HPA',
        badge: '인터랙션',
        fallback:
          'Nginx Ingress가 /music, /profile, /auth, file.* 경로를 각각의 Kubernetes 서비스로 라우팅하고 HPA로 독립 스케일링합니다.',
      },
      metrics: [
        ['Docker 이미지 크기', '1.2GB → 480MB (60%+↓)'],
        ['이미지 재빌드 시간', '5분 → 1분 (80%↓)'],
        ['단일 서비스 배포 / 롤백', '23.7초 / 약 2분'],
      ],
    },
  ],
  relatedPosts: ['functional_thinking', 'good_code'],
};
