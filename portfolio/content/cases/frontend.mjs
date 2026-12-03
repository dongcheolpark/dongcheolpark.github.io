export const frontendCase = {
  id: 'frontend',
  domain: '개발 생산성',
  period: '2024.01–03',
  title: '프론트엔드 빌드·테스트·상태 관리 개선',
  summary:
    'Vite 전환 효과를 확인하고 적용했습니다. 영향이 큰 기능부터 PR 테스트를 자동화하고, 서버 데이터의 책임을 Redux에서 분리했습니다.',
  result: '개발 서버 60초 → 10초 · 배포 빌드 120초 → 30초',
  tags: ['Vite', 'Vitest', 'TanStack Query'],
  lead: [
    'Webpack 개발 서버를 시작하는 데 약 1분이 걸렸습니다. 코드를 수정하면 페이지 전체가 새로고침됐고, 주요 기능이 여전히 동작하는지도 직접 확인해야 했습니다.',
    '개발 중 기다리는 시간, 변경한 기능을 확인하는 일, 서버 데이터를 연결할 때 쓰는 반복 코드에 각각 손을 댔습니다.',
  ],
  sections: [
    {
      id: 'vite-migration',
      title: '저장하고 결과를 확인하기까지 걸리는 시간',
      paragraphs: [
        '이미 쓰고 있던 Vitest를 계기로 Vite 전환을 시험했습니다. 개발 서버 시작과 배포 빌드가 빨라지는지 확인한 뒤 실제 프로젝트에 적용했고, 저장한 변경이 전체 새로고침 없이 반영되도록 HMR을 구성했습니다.',
        '개발 서버 시작은 약 60초에서 10초로, 배포 빌드는 약 120초에서 30초로 줄었습니다.',
      ],
      island: {
        name: 'frontend-lab',
        variant: 'build',
        title: 'Webpack · Vite 속도 비교',
        badge: '83% · 75% 단축',
        fallback: '개발 서버 시작은 60초에서 10초로, 배포 빌드는 120초에서 30초로 단축되었습니다.',
      },
      metrics: [
        ['개발 서버 시작', '60초 → 10초'],
        ['배포 빌드', '120초 → 30초'],
      ],
    },
    {
      id: 'pr-testing',
      title: '회귀했을 때 영향이 큰 동작부터 테스트했습니다',
      paragraphs: [
        '폼 제출처럼 동작이 깨졌을 때 영향이 큰 흐름은 Vitest와 React Testing Library로 확인했습니다. UI를 통하지 않고 검증할 수 있는 순수 함수에도 테스트를 붙였습니다.',
        '이 테스트를 GitHub Actions에 연결해 PR마다 실행했습니다. 주요 흐름은 변경을 올릴 때마다 같은 조건으로 확인할 수 있게 됐습니다.',
      ],
    },
    {
      id: 'server-state',
      title: 'API를 붙일 때 반복되던 상태 코드를 줄였습니다',
      paragraphs: [
        '서버에서 가져오는 데이터를 관리할 때마다 Redux action과 reducer를 작성해야 했습니다. 로딩, 실패, 캐시처럼 여러 API에서 반복되는 문제는 TanStack Query에 맡기고 클라이언트 상태는 Redux에 남겼습니다.',
        '새로 작성하는 코드와 자주 수정하는 기능부터 옮겼습니다. 전환 범위를 한 번에 넓히지 않으면서 새 API를 연결할 때 작성해야 하는 상태 관리 코드를 줄였습니다.',
      ],
      island: {
        name: 'frontend-lab',
        variant: 'state',
        title: '서버·클라이언트 상태 분리',
        badge: '구조 비교',
        fallback: '서버 데이터는 TanStack Query에 맡기고 클라이언트 상태는 Redux에 남겼습니다.',
      },
    },
  ],
  relatedPosts: ['good_code'],
};
