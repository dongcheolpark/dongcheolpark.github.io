export const feedbackCase = {
  id: 'feedback',
  domain: '복잡한 요구사항을 간단한 구조로 설계',
  scope: 'TypeScript 상태 머신 설계 · Custom Hook 전이 경계',
  period: '2023.08',
  title: '수업 피드백 Form의 상태 머신 설계',
  summary:
    '복잡한 상태 전이 제약을 가진 수업 피드백 폼을 TypeScript 상태 머신으로 모델링하고, 상태 변경을 Custom Hook 내부의 전이 함수로 제한해 비즈니스 규칙과 UI 렌더링 로직을 분리했다.',
  result: 'TypeScript 상태 머신 설계 · Custom Hook 전이 경계 · 일괄 미작성 확장',
  tags: ['TypeScript', 'React', 'Custom Hook', '상태 머신'],
  metrics: [
    { label: '상태 모델', value: '4개 유한 상태 · 비가역 완료' },
    { label: '저장 조건', value: '최소 200자 · Create/Update 전환' },
    { label: '변경 경계', value: 'Custom Hook 전이 함수로 제한' },
  ],
  lead: [
    '교사는 수업을 마친 뒤 각 학생에게 개별 피드백을 작성했다. 피드백을 남기지 않을 때도 입력란을 비워 두고 넘어가는 대신 `피드백 작성 안 함`을 명시적으로 선택해야 했고, 시스템과 UI 모두에서 아직 처리하지 않은 상태와 의도적으로 작성하지 않기로 선택한 상태를 구분해야 했다.',
    '한 수업의 여러 학생 Form을 동시에 펼치고 편집하면서도 각 학생의 상태는 독립적으로 유지되어야 했다. 요구사항 분석 단계에서 상태에 따라 달라지는 화면·저장 규칙의 조합이 복잡해질 것으로 판단해, 구현 전에 TypeScript 상태 머신으로 모델을 잡고 Custom Hook 내부의 전이 함수로 상태 변경을 제한했다.',
  ],
  constraints: [
    '초기 상태에서는 `피드백 작성`과 `피드백 작성 안 함` 두 버튼을 노출해 미처리 상태와 의도적 미작성을 구분한다',
    '최초 작성과 완료 후 수정 모두 최소 200자 이상 입력해야 저장할 수 있다',
    '작성 완료 이후에는 초기 두 버튼 대신 `작성완료` 버튼을 노출하고, 이후 저장은 Create가 아니라 Update 흐름으로 전환한다',
    '미작성 선택 상태에서는 다시 작성으로 전환할 수 있지만, 작성 완료 상태에서는 작성 전이나 미작성 선택으로 되돌릴 수 없다',
    '이미 완료된 피드백의 Form을 열어 내용을 지워도 서버에는 반영되지 않고 기존 저장 상태를 유지한다',
  ],
  sections: [
    {
      id: 'state-modeling',
      title: '상태 모델과 전이 제약',
      paragraphs: [
        '요구사항을 분해해 보니 학생 한 명의 상태에 따라 화면과 동작에서 동시에 달라지는 요소가 다섯 가지였다. 노출되는 버튼, Form 펼침·접힘, 입력 가능 여부, 저장 시 Create와 Update의 선택, 그리고 현재 위치에서 이동할 수 있는 다음 상태가 모두 하나의 상태에 맞물려 있었다.',
        '이 조건을 `isOpen`, `isEditing`, `isSkipped`, `isCompleted` 같은 개별 Boolean state로 나누면 모순된 조합이 생기기 쉽고 버튼 핸들러마다 중복 분기가 흩어진다. 구현에 들어가기 전에 학생별 피드백 생명주기를 `작성 전`, `작성 중`, `미작성 선택`, `작성 완료` 네 개의 유한 상태로 모델링했다.',
      ],
      bullets: [
        '`작성 전 → 작성 중`: `피드백 작성` 버튼으로 해당 학생의 Form을 열고 입력을 시작한다',
        '`작성 전 → 미작성 선택`: `피드백 작성 안 함` 버튼으로 의도적 미작성을 기록한다',
        '`미작성 선택 → 작성 중`: 미작성 선택은 최종 잠금이 아니므로 교사가 다시 피드백 작성으로 전환할 수 있다',
        '`작성 중 → 작성 완료`: 최소 200자 이상 입력해 최초 저장(Create)을 마치면 완료 상태로 진입한다',
        '`작성 완료 → 작성 완료`: 초기 버튼 두 개가 사라지고 `작성완료` 버튼으로 Form을 다시 열어 수정(Update)한다',
        '`작성 완료 → 작성 전 / 미작성 선택 (차단)`: 한 번 완료된 피드백은 이전 단계로 되돌릴 수 없다',
      ],
    },
    {
      id: 'hook-boundary',
      title: 'Custom Hook과 전이 함수 경계',
      paragraphs: [
        '상태 머신을 도입할 때 외부 라이브러리 사용과 직접 구현을 함께 검토했다. 상태가 네 개로 고정되어 있고 중첩 상태나 비동기 워크플로 오케스트레이션보다 전이 제약과 타입 안전성이 핵심이었기 때문에, 별도 라이브러리 의존성과 팀 학습 비용을 늘리는 대신 필요한 범위의 TypeScript 상태 머신을 직접 설계했다.',
        '상태와 전이 규칙은 Custom Hook 내부에 캡슐화하고, UI 컴포넌트에는 현재 상태와 허용된 전이 함수만 노출했다. 버튼 이벤트 핸들러가 상태를 직접 덮어쓰지 못하고 `작성 시작`, `미작성 선택`, `저장` 같은 의도 기반 전이 함수만 호출하도록 경계를 나눴다.',
        '현재 상태에서 허용되지 않은 전이 요청이 들어오면 그대로 수행하지 않도록 방어 로직으로 차단했다. 규칙 변경은 Hook 내부 상태 머신에서, 표현 변경은 UI 컴포넌트에서 각각 확인하는 구조가 잡혔다. 다만 상태 수나 비동기 전이가 크게 늘어나는 도메인이라면 직접 유지할 코드가 커지므로 전용 라이브러리 도입을 다시 검토해야 한다.',
      ],
      tradeoff: {
        question: '피드백 상태 전이를 어떤 구조로 관리할 것인가',
        options: [
          {
            approach: '개별 Boolean state + 컴포넌트 조건 분기',
            pros: '초기 작성 속도가 빠르고 별도 상태 모델이나 추상화 설계 비용이 들지 않는다',
            cons: '불가능한 상태 조합을 타입 차원에서 막지 못하고, 조작 경로가 늘수록 분기 조건이 흩어진다',
          },
          {
            approach: '외부 상태 머신 라이브러리 (`XState` 등)',
            pros: '시각화, 계층적 중첩 상태, 비동기 액터 등 복잡한 워크플로를 표준 규격으로 다룰 수 있다',
            cons: '4개 상태 규모의 단일 폼에는 API 학습 비용과 번들·설정 부담이 과하다',
          },
          {
            approach: 'TypeScript 상태 머신 직접 구현 + Custom Hook 캡슐화 (채택)',
            pros: '익숙한 TypeScript와 React Hook만으로 전이 제약과 UI 경계를 강제하고 외부 의존성을 늘리지 않는다',
            cons: '초기 상태 모델 설계가 필요하고, 상태·비동기 전이가 크게 늘어날 경우 직접 유지할 보일러플레이트가 커진다',
            selected: true,
          },
        ],
      },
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
      title: '일괄 미작성 확장과 운영 엣지 케이스',
      paragraphs: [
        '교사는 다른 학생에게 작성한 내용을 참고하면서 피드백을 써야 했기 때문에, 여러 학생의 Form을 동시에 펼치거나 접을 수 있고 각 학생의 상태는 서로 독립적으로 동작하도록 구성했다. 최초 저장으로 `작성 완료` 상태에 들어가면 초기 버튼 두 개가 사라지고 `작성완료` 버튼으로 Form을 다시 열어 Create가 아닌 Update 동작을 수행한다.',
        '이미 작성 완료된 피드백의 Form을 다시 열어 기존 입력 내용을 지우더라도 삭제된 내용은 서버에 반영되지 않고 기존 저장 상태를 유지한다. Form을 접거나 페이지를 새로고침하면 기존에 저장된 피드백 내용이 다시 표시된다.',
        '이후 학생 수가 많은 수업에서 학생마다 `피드백 작성 안 함` 버튼을 누르는 번거로움을 줄이기 위해 일괄 미작성 기능을 추가했다. 이미 작성 완료된 피드백은 덮어쓰면 안 되었는데, 상태 전이 규칙이 전이 함수에 모여 있었기 때문에 학생 목록을 순회하며 단건과 동일한 미작성 전이 함수를 호출하는 것만으로 완료 항목을 보호했다. 일괄 버튼 핸들러에 완료 여부를 걸러내는 조건을 중복 작성할 필요가 없었다.',
        '아래 데모에서 학생 A의 피드백을 200자 이상 입력해 완료한 뒤 `전체 미작성`을 누르면, A는 완료 상태를 유지하고 B만 미작성으로 전환되는 동작을 확인할 수 있다.',
      ],
      island: {
        name: 'feedback-lab',
        title: '상태 전이 데모',
        badge: '가상 수업',
        fallback: '상태 전이 데모는 JavaScript 환경에서 동작한다.',
      },
    },
  ],
  relatedPosts: ['functional_thinking'],
};
