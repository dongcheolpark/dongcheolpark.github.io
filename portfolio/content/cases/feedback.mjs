export const feedbackCase = {
  id: 'feedback',
  domain: '주식회사 프라이빗노트 · 개발팀 8명',
  period: '2023.08',
  title: '여러 학생의 피드백 작성과 수정 규칙을 네 가지 상태로 관리',
  summary: '학생별 피드백을 React 커스텀 훅의 상태 머신으로 관리하고 일괄 미작성에 같은 전이 규칙을 적용했습니다.',
  result: '15명 이상 수업에 일괄 미작성을 추가하면서 기존 전이 규칙으로 완료된 피드백을 보호했습니다.',
  tags: ['React', 'TypeScript'],
  metrics: [
    { label: '수업 규모', value: '하루 약 40~50개 · 반당 5~8명' },
    { label: '저장 조건', value: '최초 작성과 수정 모두 200자 이상' },
    { label: '담당', value: '상태 모델과 커스텀 훅 설계·구현' },
  ],
  lead: [
    '교사는 수업을 마치면 학부모에게 보낼 피드백을 학생별로 작성했습니다. 다른 학생에게 쓴 내용을 참고할 수 있도록 여러 입력란을 동시에 열어 두고 작업했습니다.',
    '입력란이 비어 있으면 피드백을 쓰지 않겠다는 뜻일까요? 아직 작성하지 않은 학생도 있고, 교사가 의도적으로 작성을 건너뛴 학생도 있었습니다. 두 경우를 구분하려면 입력값과 별도로 교사의 선택을 기록해야 했습니다.',
  ],
  sections: [
    {
      id: 'state-modeling',
      title: '작성 완료와 미작성이 동시에 참이 될 수 없도록',
      paragraphs: [
        '작성 여부와 완료 여부를 각각 Boolean으로 두면 `isSkipped`와 `isCompleted`가 모두 참인 조합도 표현할 수 있습니다. 버튼이 늘어날 때마다 다른 값을 함께 초기화해야 하므로 학생 한 명의 진행 단계를 하나의 상태로 표현했습니다.',
      ],
      bullets: [
        '작성 전에는 작성을 시작하거나 미작성을 선택할 수 있습니다.',
        '작성 중에는 200자 이상 입력하고 최초 저장하면 작성 완료로 넘어갑니다.',
        '미작성을 선택해도 다시 작성을 시작할 수 있습니다.',
        '작성 완료 후에는 기존 내용을 수정할 수 있지만 작성 전이나 미작성으로 돌아갈 수 없습니다.',
      ],
    },
    {
      id: 'hook-boundary',
      title: '완료된 피드백을 수정할 때는 왜 작성 중으로 돌아가지 않을까',
      paragraphs: [
        '최초 작성과 수정은 모두 입력란을 열지만 저장할 때의 동작이 다릅니다. 처음에는 피드백을 생성하고, 수정할 때는 이미 저장한 피드백을 갱신합니다. 입력란을 열었다는 이유로 작성 중으로 되돌리면 기존 기록이 있다는 정보가 사라집니다.',
        '그래서 완료 상태를 유지한 채 수정할 수 있도록 했습니다. 수정하던 내용을 모두 지워도 저장 조건을 충족하지 않으므로 서버의 기존 내용은 그대로 남습니다. 다시 열면 저장된 내용을 확인할 수 있습니다.',
        '상태가 네 가지이고 허용할 동작이 명확해 TypeScript 유니온 타입과 전이 함수로 구현했습니다. 커스텀 훅은 상태를 직접 바꾸는 함수를 감추고 화면에 작성 시작, 미작성 선택, 저장 동작만 제공했습니다. 아래 예시는 서버 통신을 생략하고 상태 전이만 보여줍니다.',
      ],
      code: {
        caption: '설계 원리를 단순화한 TypeScript 상태 머신과 Custom Hook 경계 예시',
        lang: 'ts',
        snippet: `type FeedbackState =
  | { stage: 'pending' }
  | { stage: 'draft'; text: string }
  | { stage: 'skipped' }
  | { stage: 'complete'; text: string };

type FeedbackAction =
  | { type: 'START_WRITE' }
  | { type: 'SELECT_SKIP' }
  | { type: 'SAVE'; text: string };

const MIN_LENGTH = 200;

function transition(state: FeedbackState, action: FeedbackAction): FeedbackState {
  switch (action.type) {
    case 'START_WRITE':
      if (state.stage === 'complete') return state;
      return { stage: 'draft', text: state.stage === 'draft' ? state.text : '' };
    case 'SELECT_SKIP':
      if (state.stage === 'complete') return state;
      return { stage: 'skipped' };
    case 'SAVE': {
      const trimmed = action.text.trim();
      if ((state.stage !== 'draft' && state.stage !== 'complete') || trimmed.length < MIN_LENGTH) {
        return state;
      }
      return { stage: 'complete', text: trimmed };
    }
  }
}

function useFeedbackState(initial: FeedbackState) {
  const [state, setState] = useState<FeedbackState>(initial);
  const dispatch = (action: FeedbackAction) =>
    setState((prev) => transition(prev, action));

  return {
    state,
    startWrite: () => dispatch({ type: 'START_WRITE' }),
    selectSkip: () => dispatch({ type: 'SELECT_SKIP' }),
    save: (text: string) => dispatch({ type: 'SAVE', text }),
  };
}`,
      },
    },
    {
      id: 'bulk-extension',
      title: '15명 이상 수업에 일괄 미작성을 추가했을 때',
      paragraphs: [
        '학생이 많은 수업에서 미작성 버튼을 한 명씩 누르기 번거롭다는 교사 의견이 있었습니다. 15명 이상 수업에 일괄 미작성을 추가하면서 각 학생에게 단건 처리와 동일한 미작성 함수를 호출했습니다.',
        '완료된 학생은 전이 함수가 기존 상태를 그대로 반환합니다. 일괄 처리 코드에서 완료 여부를 다시 검사할 필요가 없었습니다. 아래 데모는 학생 수를 두 명으로 줄였습니다. 학생 A를 저장하고 전체 미작성을 선택하면 학생 B만 미작성으로 바뀝니다.',
      ],
      island: {
        name: 'feedback-lab', title: '완료된 피드백과 일괄 미작성', badge: '가상 수업',
        fallback: '일괄 미작성을 선택해도 이미 저장한 피드백은 완료 상태를 유지합니다.',
      },
    },
  ],
  relatedPosts: ['functional_thinking'],
};
