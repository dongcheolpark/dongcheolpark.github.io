export const testingCase = {
  id: 'testing',
  domain: '주식회사 프라이빗노트 · 개발팀 8명',
  period: '2024.01–03',
  title: '프론트엔드 테스트 기준 수립과 PR 자동 검증 도입',
  summary: '핵심 사용자 동작과 순수 함수를 테스트하는 기준을 정하고 강의 검색 결과 가공 함수를 회귀 테스트로 보호했습니다.',
  result: '강의 검색의 기존 출력부터 검증하고 테스트가 실패한 PR은 병합을 막았습니다.',
  tags: ['Vitest', 'React Testing Library', 'GitHub Actions'],
  metrics: [
    { label: '팀 배포 빈도', value: '하루 약 6회' },
    { label: '자동 검증 대상', value: '모든 PR' },
    { label: '실패 시', value: '병합 차단' },
  ],
  lead: [
    '백엔드에는 테스트가 있었지만 프론트엔드에서는 코드를 수정할 때마다 직접 화면을 열어 기존 기능을 확인했습니다. 개발팀 8명이 하루 약 6회 배포하는 환경에서 같은 동작을 매번 수동으로 확인하는 일이 반복됐습니다.',
    '프론트엔드 테스트 도입을 제안해 승인을 받고 Vitest와 React Testing Library로 실행 환경을 구축했습니다. 다음 문제는 팀에서 어떤 코드에 테스트를 작성할지 정하는 일이었습니다.',
  ],
  sections: [
    {
      id: 'criteria',
      title: '화면에서 확인할 동작과 함수에서 확인할 계산',
      paragraphs: [
        '폼 제출처럼 여러 요소가 함께 동작해야 하는 기능은 사용자가 값을 입력하고 제출했을 때 기대한 결과가 나오는지 확인했습니다. 버튼을 감싸는 태그가 달라져도 동작이 같다면 테스트를 고칠 이유가 없습니다.',
        '반대로 서버 응답을 화면에 표시할 값으로 가공하는 로직은 입력과 출력만으로 검증할 수 있습니다. 계산 조건마다 화면 전체를 렌더링하면 실패했을 때 원인을 찾기 어려워집니다. 이런 로직은 순수 함수 단위로 검증하도록 작성 기준을 문서화해 팀에 공유했습니다.',
      ],
    },
    {
      id: 'search',
      title: '강의 검색 함수를 나누기 전에 확인한 것',
      paragraphs: [
        '강의 검색 결과 한 줄을 그리려면 백엔드에서 받은 데이터를 조합해 여러 표시 값을 계산해야 했습니다. 기존 함수는 중간 변수가 많아 어떤 조건이 어느 필드에 영향을 주는지 따라가기 어려웠습니다.',
        '먼저 기존 함수에 입력을 넣었을 때 나오는 결과를 회귀 테스트의 기대값으로 작성했습니다. 이후 필드별 계산을 순수 함수로 분리했습니다. 외부에서 호출하는 가공 함수의 출력이 같아야 했기 때문에 내부 구현을 바꾸는 동안에도 같은 테스트를 사용할 수 있었습니다.',
      ],
      code: {
        caption: '표시 필드 두 개를 가정한 회귀 테스트 예시',
        lang: 'ts',
        snippet: `const course = { name: '수학', lessons: [10, 20] };

it('강의 목록에 표시할 값을 계산한다', () => {
  expect(toSearchItem(course)).toMatchObject({
    title: '수학',
    duration: '30분',
  });
});

// 테스트를 작성한 뒤 필드별 계산을 분리
const totalMinutes = (lessons: number[]) =>
  lessons.reduce((sum, minutes) => sum + minutes, 0);

function toSearchItem(input: typeof course) {
  return {
    title: input.name,
    duration: totalMinutes(input.lessons) + '분',
  };
}`,
      },
    },
    {
      id: 'vitest-ci',
      title: '테스트가 실패하면 병합을 막은 이유',
      paragraphs: [
        '테스트를 작성해도 개발자가 로컬에서 실행하지 않으면 변경의 영향을 놓칠 수 있습니다. GitHub Actions에서 모든 PR의 테스트를 실행하고 실패하면 병합할 수 없도록 했습니다. 실제로 로컬 테스트를 생략한 PR에서 오류를 여러 차례 발견했습니다.',
        '이후 강의 검색 결과에 표시 항목이 추가됐을 때도 기존 필드의 계산 결과를 계속 검증했습니다. 다만 기존 출력을 고정한 테스트는 기존 동작이 달라졌다는 사실까지만 알려줍니다. 계산 정책 자체가 바뀌었다면 기대값도 새 정책에 맞춰 검토해야 합니다.',
      ],
    },
  ],
  relatedPosts: ['good_code'],
};
