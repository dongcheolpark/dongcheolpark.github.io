import { describe, expect, test } from 'bun:test';
import { minimumLength, transition } from '../domain/feedback-state.mjs';

const validText = '가'.repeat(minimumLength);
const shortText = '가'.repeat(minimumLength - 1);

describe('feedback-state transition', () => {
  test('선택 전(pending)에서 start 호출 시 작성 중(draft)으로 전이한다', () => {
    const next = transition({ stage: 'pending', text: '' }, 'start');
    expect(next).toEqual({ stage: 'draft', text: '' });
  });

  test('200자 미만이면 save를 거부하고 기존 상태를 그대로 반환한다', () => {
    const current = { stage: 'draft', text: '' };
    const next = transition(current, 'save', shortText);
    expect(next).toBe(current);
  });

  test('앞뒤 공백 제거 후 200자 미만이면 save를 거부한다', () => {
    const current = { stage: 'draft', text: '' };
    const next = transition(current, 'save', `   ${shortText}   `);
    expect(next).toBe(current);
  });

  test('200자 이상이면 draft에서 complete로 전이하고 trim된 텍스트를 저장한다', () => {
    const next = transition({ stage: 'draft', text: '' }, 'save', `  ${validText}  `);
    expect(next).toEqual({ stage: 'complete', text: validText });
  });

  test('완료(complete) 상태는 skip이나 start로 되돌릴 수 없다', () => {
    const completed = { stage: 'complete', text: validText };
    expect(transition(completed, 'skip')).toBe(completed);
    expect(transition(completed, 'start')).toBe(completed);
  });

  test('완료(complete) 상태에서도 200자 이상으로 수정 저장하면 complete를 유지한다', () => {
    const updatedText = '나'.repeat(minimumLength + 10);
    const completed = { stage: 'complete', text: validText };
    const next = transition(completed, 'save', updatedText);
    expect(next).toEqual({ stage: 'complete', text: updatedText });
  });

  test('일괄 미작성 시 완료된 학생은 유지되고 미완료 학생만 skipped로 전이한다', () => {
    const students = [
      { stage: 'complete', text: validText },
      { stage: 'pending', text: '' },
      { stage: 'draft', text: '임시 입력' },
    ];
    const next = students.map((state) => transition(state, 'skip'));
    expect(next[0]).toBe(students[0]);
    expect(next[1]).toEqual({ stage: 'skipped', text: '' });
    expect(next[2]).toEqual({ stage: 'skipped', text: '' });
  });
});
