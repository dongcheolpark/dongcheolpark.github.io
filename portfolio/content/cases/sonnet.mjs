export const sonnetCase = {
  id: 'sonnet',
  kind: 'side',
  domain: '사이드 프로젝트 · 4인 팀',
  scope: '팀 대표 · 초기 아키텍처 · 타입 계층 · 외부 연동 경계 · 개발 환경 설계',
  period: '2025.01–11',
  title: 'Sonnets — E2E 타입 추론과 변경에 강한 계층 구조',
  summary:
    '음악 감상과 감정을 기록하고 팔로우 피드로 공유하는 4인 팀 웹 서비스다. 초기 아키텍처와 개발 환경 설계를 맡아 커링 DI 기반 E2E 타입 계층, 외부 음악 검색 API 경계, Feature 단위 응집 구조와 PR 검증 기반을 구축했다.',
  result: '4인 팀 대표 · createService/Loader 타입 계층 · 외부 API 교체 경계 · Feature 구조',
  repo: 'https://github.com/formalBridge/project_alpha',
  repoLabel: 'formalBridge/project_alpha',
  tags: ['TypeScript', 'Remix', 'PostgreSQL', 'Prisma'],
  metrics: [
    { label: '팀 역할', value: '4인 팀 대표 · 아키텍처·DX 주도' },
    { label: '라우트 경량화 (PR #109)', value: '130줄 → 5줄 얇은 어댑터' },
    { label: 'API 교체 범위 (PR #113)', value: 'SearchMusic 3줄 수정 · UI 무수정' },
  ],
  lead: [
    'Sonnets는 4인 팀이 약 10개월간 기획·개발·배포한 음악 기록·소셜 피드 웹 서비스다. 팀 대표로서 초기 아키텍처와 개발 환경 설계를 맡아, 4명이 병렬로 기능을 개발하면서도 일관된 규칙을 유지할 기준을 세웠다.',
    '다인 협업에서 반복되는 문제는 네 가지였다. 라우트에 쿼리와 UI가 뒤섞이는 비대화, 스키마 변경 시 수동 DTO가 어긋나는 문제, 외부 음악 검색 API 교체 시 화면까지 수정이 번지는 결합, 팀원 간 로컬 환경 차이다. 각 문제를 계층 경계와 자동 검증으로 푸는 데 집중했다.',
  ],
  constraints: [
    '4인 병렬 개발에서 라우트·로더·서비스·UI의 파일 위치와 책임 경계가 일관되게 유지되어야 함',
    'DB 스키마와 관계 조회 옵션이 바뀌어도 수동 DTO 중복 없이 서비스에서 Remix UI까지 타입이 연결되어야 함',
    '외부 음악 검색 제공자를 교체할 때 상위 페이지와 UI 컴포넌트까지 수정이 번지지 않아야 함',
    '팀원마다 다른 OS·Node 버전·로컬 DB 설정으로 개발과 PR 검증이 막히지 않아야 함',
  ],
  sections: [
    {
      id: 'e2e-type-layer',
      title: '커링 DI와 E2E 타입 계층',
      paragraphs: [
        '서비스 함수가 전역 Prisma 인스턴스를 직접 import하면 의존성이 내부에 숨는다. 테스트나 트랜잭션처럼 다른 DB 클라이언트를 넘겨야 할 때 교체하기도 어렵다. 이를 분리하기 위해 DB를 첫 번째 인자로 주입받는 커링 유틸 `createService`와, 라우트 진입점에서 `db`를 주입하는 `createLoader`를 설계했다.',
        'DB 스키마와 `include` 옵션이 자주 바뀌는 초기 개발 단계에서는 별도의 DTO 인터페이스를 수동으로 관리할수록 타입 불일치가 잦아진다. `app/features/profile/services.ts`에서는 `Prisma.UserGetPayload`와 `Prisma.UserMusicMemoGetPayload<{ include: { song: true } }>` 같은 Prisma 타입 유틸로 스키마에서 파생된 반환 타입을 고정했다. `createLoader<LoaderReturnType>`가 내부 loader의 반환 타입을 그대로 보존하므로, 수동 DTO 중복 없이 `services → loader → useLoaderData<typeof loader>`까지 E2E 타입 연결이 유지된다.',
        '이 구조에도 트레이드오프가 있다. 서비스 반환 타입이 Prisma 스키마 구조에 직접 연결되므로, DB 모델과 화면 모델을 완전히 분리해야 하는 도메인에서는 별도 매핑 계층이 필요하다. 또한 `createService` 내부에서 인자 생략을 허용하기 위해 `args ?? ({} as ArgType)` 타입 단언을 두고 있어, 필수 인자 누락을 컴파일 타임에 더 엄격히 막으려면 인자 유무에 따른 오버로드 보완이 필요하다.',
      ],
      links: [
        {
          label: 'createService.ts 코드 보기',
          href: 'https://github.com/formalBridge/project_alpha/blob/main/app/utils/createService.ts',
        },
      ],
      tradeoff: {
        question: '서비스 계층의 DB 의존성과 UI 간 타입 전달 방식',
        options: [
          {
            approach: '전역 Prisma import + 수동 DTO 인터페이스 매핑',
            pros: 'DB 스키마와 도메인·화면 모델을 분리해 노출 필드를 명시적으로 통제할 수 있다',
            cons: '스키마·include 변경마다 DTO와 매퍼를 수동 동기화해야 하고, DB 의존성 교체가 어렵다',
          },
          {
            approach: 'createService·createLoader 커링 DI + Prisma.*GetPayload (채택)',
            pros: '수동 DTO 중복 없이 스키마→서비스→로더→UI까지 E2E 타입 연결을 유지하고 DB 의존성을 명시한다',
            cons: '서비스 반환 타입이 Prisma 스키마에 결합되며, 함수 정의 시 Prisma.*GetPayload 제네릭 명시가 필요하다',
            selected: true,
          },
        ],
      },
      code: {
        caption: '커링 DI 유틸과 Prisma 타입 유틸 적용 예시 (createService.ts / createLoader.tsx / profile/services.ts)',
        lang: 'ts',
        snippet: `// app/utils/createService.ts
export default function createService<ArgType extends Record<string, unknown>, ReturnType>(
  serviceCallback: (db: PrismaClient, args: ArgType) => Promise<ReturnType>
) {
  return (db: PrismaClient) => (args?: ArgType) => {
    return serviceCallback(db, args ?? ({} as ArgType));
  };
}

// app/utils/createLoader.tsx
export default function createLoader<LoaderReturnType>(
  loader: (args: LoaderFunctionArgs & { db: PrismaClient }) => LoaderReturnType
) {
  return (args: LoaderFunctionArgs) => {
    return loader({ ...args, db: prisma });
  };
}

// app/features/profile/services.ts
export const fetchUserMusicMemo = createService<
  { userId: number; sortOrder?: 'asc' | 'desc' },
  Prisma.UserMusicMemoGetPayload<{ include: { song: true } }>[]
>(async (db, { userId, sortOrder = 'desc' }) =>
  db.userMusicMemo.findMany({ where: { userId }, include: { song: true }, orderBy: { updatedAt: sortOrder } })
);`,
      },
    },
    {
      id: 'external-api-boundary',
      title: '외부 음악 검색 API 경계와 교체',
      paragraphs: [
        '외부 음악 검색 API의 응답 형식은 제공자마다 다르다. 검색 페이지나 서비스 코드가 특정 API 응답 스키마에 직접 의존하면, 제공자를 바꿀 때 호출부 전체를 수정해야 한다. 이를 막기 위해 `app/external/music/IMusicSearchAPI.ts`에 `SearchParams`와 `MusicInfo` 공통 타입을 두고, `app/external/music/SearchMusic.ts`의 `SearchMusic` 클래스가 `SearchParams`를 받아 `Promise<MusicInfo[]>`를 반환하는 래퍼 경계를 제공하도록 분리했다.',
        '초기 MusicBrainz API를 Spotify API로 전면 교체할 때(`PR #113`) 이 경계가 실제로 검증됐다. 기존 구현을 제거하고 새 클라이언트를 추가한 뒤 래퍼 계층만 3줄 수정해 전환을 마쳤고, 상위 UI와 페이지 라우트는 수정하지 않았다.',
        '교체 후 실제 코드에는 개선 여지도 남아 있다. `SearchMusic` 생성자가 추상 인터페이스 대신 구체 클래스 `SpotifyAPI`를 직접 받고(`constructor(private musicAPI: SpotifyAPI)`), `IMusicSearchAPI.ts`에도 `mbid?`처럼 MusicBrainz 시절 필드 흔적이 남아 있다. 1차 래퍼 경계로 UI 수정 파급은 막았지만, 구현체 의존성 역전(DIP)과 레거시 필드 정리는 후속 과제로 남겼다.',
      ],
      bullets: [
        '`app/external/music/musicBrainz.ts` 삭제 (-61줄)',
        '`app/external/music/SpotifyAPI.ts` 추가 (+106줄)',
        '`app/external/music/SearchMusic.ts` 3줄 수정 (+3 / -3줄) · UI 및 페이지 코드 무수정',
      ],
      links: [
        {
          label: 'PR #113 · MusicBrainz → Spotify API 교체',
          href: 'https://github.com/formalBridge/project_alpha/pull/113',
        },
      ],
    },
    {
      id: 'feature-cohesion',
      title: '얇은 라우트와 Feature 응집',
      paragraphs: [
        'Remix는 라우트 파일 하나에 `loader`, `action`, 화면 컴포넌트를 함께 둘 수 있어 초기 속도는 빠르다. 하지만 기능이 늘어나면 라우트 파일 안에 DB 쿼리, 입력 스키마, 상태 처리, UI 마크업이 한꺼번에 쌓인다. 4명이 동시에 작업할수록 파일 책임이 흐려지고 병합 충돌이 잦아졌다.',
        '라우트를 파일 기반 라우팅과 Feature 모듈을 잇는 얇은 어댑터로 제한하고, 실제 구현은 `app/features/{domain}` 아래 `loader.ts`, `action.ts`, `services.ts`, `schema.ts`, `pages/`, `components/`로 응집했다. `PR #109`에서 `app/routes/profile.$userId.tsx`를 +2 / -130줄로 정리해 기존 130줄짜리 라우트를 5줄짜리 진입점으로 축소했다.',
        '기술 레이어(`loaders/`, `services/`, `components/`) 기준이 아니라 Feature 단위로 묶은 이유는 변경 응집도 때문이다. 한 도메인의 요청 처리부터 UI까지 한 디렉터리에 모이면 4명이 도메인별로 병렬 개발할 때 탐색 비용과 충돌 범위가 줄어든다. 대신 여러 Feature가 공유하는 컴포넌트와 유틸의 배치 기준을 팀 규칙으로 꾸준히 맞춰야 하는 부담이 따른다.',
      ],
      links: [
        {
          label: 'PR #109 · Profile Page Feature 리팩터링',
          href: 'https://github.com/formalBridge/project_alpha/pull/109',
        },
      ],
      code: {
        caption: 'PR #109 리팩터링 이후 5줄 어댑터로 축소된 라우트 (app/routes/profile.$userId.tsx)',
        lang: 'ts',
        snippet: `import { profileLayoutLoader } from 'app/features/profile/loader';
import ProfilePage from 'app/features/profile/pages/profile';

export const loader = profileLayoutLoader;
export default ProfilePage;`,
      },
    },
    {
      id: 'team-dev-env',
      title: '로컬 환경 통일과 PR 검증',
      paragraphs: [
        '아키텍처와 타입 규칙을 정해도 팀원마다 로컬 Node 버전이나 PostgreSQL 환경이 다르면 개발 초입에서 시간이 새기 쉽다. `.nvmrc`와 `.tool-versions`로 런타임 버전을 맞추고, `docker-compose.yml`과 `pnpm docker:dev`(`docker-compose up --build -d`) 원커맨드로 앱과 PostgreSQL 로컬 환경을 통일했다.',
        '병합 단계의 품질 검증은 수동 리뷰에만 맡기지 않고 GitHub Actions로 자동화했다. PR마다 `.github/workflows/CodeCheck.yml`과 `BuildCheck.yml`이 실행되도록 구성해 코드 스타일·타입 오류·빌드 실패를 병합 전에 걸러냈다. 덕분에 리뷰어는 포맷이나 타입 에러 대신 도메인 로직과 계층 경계에 집중할 수 있었다.',
      ],
      bullets: [
        '런타임·DB 환경 통일: `.nvmrc`, `.tool-versions`, `docker-compose.yml`, `pnpm docker:dev` 원커맨드 실행',
        'PR 자동 검증: `.github/workflows/CodeCheck.yml`(ESLint·Prettier·TypeScript), `BuildCheck.yml`',
      ],
    },
  ],
  relatedPosts: ['functional_thinking', 'good_code'],
};
