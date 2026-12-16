export const sonnetCase = {
  id: 'sonnet',
  kind: 'side',
  domain: '사이드 프로젝트 · 4인 팀 대표',
  period: '2025.01–11',
  title: 'Sonnets 음악 감상 기록·공유 서비스 초기 아키텍처 설계',
  summary: 'Prisma 조회 결과부터 React 컴포넌트까지 타입 추론을 연결하고 음악 검색 API를 교체하면서 검색 함수의 입력과 반환 타입을 유지했습니다.',
  result: 'Prisma 조회 결과를 React까지 연결하고 음악 검색 API를 MusicBrainz에서 Spotify로 전환했습니다.',
  repo: 'https://github.com/formalBridge/project_alpha',
  repoLabel: 'formalBridge/project_alpha',
  tags: ['TypeScript', 'Remix', 'Prisma', 'PostgreSQL'],
  lead: [
    'Sonnets는 들은 음악에 감상을 남기고 다른 사람과 공유하는 서비스입니다. 4인 팀 대표로 초기 아키텍처를 설계했습니다.',
    '실무에서 두 서비스의 인증을 통합할 때 화면과 API 통신 계층을 분리해 인증 정책을 한 곳에서 관리했습니다. Sonnets에서도 화면에 필요한 데이터와 데이터를 가져오는 방법을 구분했습니다. 특히 DB 조회 결과가 바뀔 때와 외부 음악 검색 제공자가 바뀔 때는 화면이 알아야 할 정보가 달랐습니다.',
  ],
  sections: [
    {
      id: 'e2e-type-layer',
      title: 'DB 조회에 곡 정보를 추가하면 화면의 타입은 어떻게 달라질까',
      paragraphs: [
        '감상 기록만 조회할 때와 연결된 곡까지 함께 조회할 때는 반환 타입이 다릅니다. 화면에서 조회 결과를 별도 인터페이스로 선언하면 쿼리를 바꿀 때마다 같은 변경을 화면 타입에도 반영해야 합니다.',
        '프로필 서비스에서는 `Prisma.UserMusicMemoGetPayload`에 `include: { song: true }`를 지정해 곡이 포함된 결과 타입을 얻었습니다. `createService`는 먼저 DB 클라이언트를 받고 그다음 조회 인자를 받는 함수를 반환합니다. 이때 제네릭으로 원래 함수의 반환 타입을 유지했습니다.',
        '`createLoader`는 Prisma 클라이언트를 주입하면서 로더의 반환 타입을 보존합니다. 화면은 `useLoaderData<typeof loader>()`로 로더에서 내려오는 값의 타입을 얻습니다. 데이터를 변경하는 요청에도 같은 방식으로 `createAction`을 적용했습니다.',
      ],
      links: ['createService.ts', 'createLoader.tsx', 'createAction.tsx'].map((file) => ({
        label: file,
        href: `https://github.com/formalBridge/project_alpha/blob/main/app/utils/${file}`,
      })),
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
      id: 'type-limits',
      title: '제네릭으로 보장하지 못한 부분',
      paragraphs: [
        '반환 타입을 유지해도 인자의 안전성까지 보장되지는 않습니다. 예시의 `args?: ArgType`은 호출자가 인자를 생략할 수 있게 합니다. 이때 빈 객체를 `ArgType`으로 단언하면 `userId`가 필수인 함수에도 빈 객체를 전달할 수 있습니다. 다시 설계한다면 필수 인자가 있는 함수와 인자가 없는 함수의 호출 타입을 구분하겠습니다.',
        '또한 서비스 반환 타입이 Prisma 조회 구조를 따르므로 DB 모델의 변경이 화면까지 전달됩니다. 화면에 노출할 필드를 별도로 관리해야 한다면 로더에서 필요한 값만 명시적으로 골라 반환하는 편이 적합합니다.',
      ],
    },
    {
      id: 'external-api-boundary',
      title: 'MusicBrainz에서 Spotify로 바꾸면서 유지한 것',
      paragraphs: [
        'DB 조회와 달리 검색 제공자의 응답 구조는 화면이 알 필요가 없습니다. 검색 화면은 곡 정보를 요청하고 결과 목록을 표시하면 됩니다. 그래서 `searchSong`은 `SearchParams`를 받아 `Promise<MusicInfo[]>`를 반환하도록 정하고 제공자별 응답을 이 형식으로 변환했습니다.',
        'MusicBrainz를 Spotify로 교체한 PR에는 검색 기능 개선을 위한 컴포넌트와 로더 변경도 포함됐습니다. 이때 유지한 것은 `searchSong`의 입력과 반환 타입입니다. 검색 화면과 로더에서 Spotify 응답을 직접 해석할 필요가 없었습니다.',
        '다만 `SearchMusic` 생성자는 구체 클래스인 `SpotifyAPI`를 받습니다. 다른 제공자를 다시 추가한다면 검색에 필요한 메서드만 인터페이스로 정의하고, 공통 타입에 남아 있는 MusicBrainz 전용 필드 `mbid`도 정리할 수 있습니다.',
      ],
      links: [{ label: 'PR #113 · 검색 제공자 전환 변경 내역', href: 'https://github.com/formalBridge/project_alpha/pull/113/files' }],
    },
  ],
};
