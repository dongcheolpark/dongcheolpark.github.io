export const profile = {
  origin: 'https://dongcheolpark.github.io',
  name: '박동철',
  role: '소프트웨어 엔지니어',
  title: '박동철 | 소프트웨어 엔지니어',
  description:
    '에듀테크 서비스에서 TypeScript·React와 Ruby on Rails로 제품을 개발·운영한 소프트웨어 엔지니어 박동철의 포트폴리오. 상태 모델링, 인증·라우팅 통합, DB·스토리지 병목 개선, 개발 환경 구축 사례를 정리했다.',
  intro:
    '약 2년간 8인 개발팀에서 유료 고객이 400명에서 1,100명으로 성장한 온라인 교육 서비스를 TypeScript·React와 Ruby on Rails로 개발·운영했다. 2년차부터 요청 부서와 직접 소통하며 요구사항을 구체화하고 설계·구현·배포·후속 개선까지 독립적으로 수행했다. 이력서에 압축한 의사결정의 배경, 검토한 대안, 구현 경계를 사례별로 정리했다.',
  links: {
    email: 'mailto:dongcheolpark02@gmail.com',
    github: 'https://github.com/dongcheolpark',
    linkedin: 'https://www.linkedin.com/in/%EB%8F%99%EC%B2%A0-%EB%B0%95-51a99829a/',
  },
  principles: [
    {
      title: '복잡한 요구사항을 간단한 구조로 설계',
      description:
        '표면적인 요청보다 목적과 현장의 운영 흐름을 먼저 확인하고, 비즈니스 규칙과 UI 렌더링 책임을 분리해 변경 범위를 좁힌다.',
      relatedPost: 'functional_thinking',
    },
    {
      title: '서비스의 기술적 병목과 비효율 해소',
      description:
        '역할에 경계를 두지 않고 필요한 문제라면 백엔드·DB·스토리지까지 직접 파고들어 정합성과 복구 경로를 지키며 해결한다.',
      relatedPost: 'good_code',
    },
    {
      title: '팀이 더 빠르고 안전하게 개발할 수 있는 환경 구축',
      description:
        '운영 중인 코드베이스의 빌드 피드백 루프를 단축하고, 회귀 영향도가 높은 핵심 로직에 검증을 집중해 변경 비용을 낮춘다.',
      relatedPost: 'procedural_programming',
    },
  ],
  stack: [
    {
      group: '프론트엔드',
      items: ['TypeScript', 'React', 'Redux', 'TanStack Query'],
    },
    {
      group: '백엔드 · 데이터',
      items: ['Ruby', 'Ruby on Rails', 'MySQL'],
    },
    {
      group: '빌드 · CI/CD · 테스트',
      items: ['Webpack', 'Vite', 'GitHub Actions', 'RSpec', 'Vitest'],
    },
  ],
};
