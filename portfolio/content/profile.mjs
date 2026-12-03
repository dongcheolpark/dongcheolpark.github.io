export const profile = {
  origin: 'https://dongcheolpark.github.io',
  name: '박동철',
  role: '소프트웨어 엔지니어',
  title: '박동철 | 소프트웨어 엔지니어',
  description:
    'React와 Ruby on Rails로 에듀테크 서비스를 개발·운영한 소프트웨어 엔지니어 박동철의 포트폴리오입니다. 조회 성능·저장 비용, 인증 통합, 상태 모델링, 개발 환경 개선 사례를 소개합니다.',
  intro:
    'React와 Ruby on Rails로 에듀테크 서비스를 개발·운영했습니다. 사용자의 문제에서 출발해 웹앱·서버·인프라 경계를 넘어 단순하고 일관된 구조로 해결한 판단을 정리했습니다.',
  links: {
    email: 'mailto:dongcheolpark02@gmail.com',
    github: 'https://github.com/dongcheolpark',
    linkedin: 'https://www.linkedin.com/in/%EB%8F%99%EC%B2%A0-%EB%B0%95-51a99829a/',
  },
  highlights: [
    { label: '결제 내역 조회', value: '4초 → 0.1초' },
    { label: '개발 서버 시작', value: '60초 → 10초' },
    { label: '배포 빌드', value: '120초 → 30초' },
    { label: '월 저장 비용', value: '약 100만 원 절감' },
  ],
  principles: [
    {
      title: '현장의 제약부터 확인합니다',
      description: 'CS·교사·운영 현장의 실제 사용 흐름을 먼저 보고 요구사항을 정리합니다.',
      relatedPost: null,
    },
    {
      title: '책임이 드러나는 구조를 만듭니다',
      description: '화면 표시와 업무 규칙을 분리해 규칙이 바뀌어도 수정 범위를 좁힙니다.',
      relatedPost: 'functional_thinking',
    },
    {
      title: '병목이 있는 곳으로 들어갑니다',
      description: '빌드 환경, DB 쿼리, 저장 비용, 분산 인프라까지 제품에 영향을 주는 병목을 측정하고 개선합니다.',
      relatedPost: 'good_code',
    },
  ],
  stack: [
    {
      group: '백엔드 · 데이터',
      items: ['Ruby on Rails', 'TypeScript', 'Prisma', 'MySQL', 'PostgreSQL', 'RabbitMQ'],
    },
    {
      group: '프론트엔드',
      items: ['React', 'Remix', 'Redux', 'TanStack Query'],
    },
    {
      group: '인프라 · 빌드 · 테스트',
      items: ['Kubernetes', 'Docker', 'AWS S3', 'MinIO', 'Vite', 'Vitest', 'RSpec', 'GitHub Actions'],
    },
  ],
};
