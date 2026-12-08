import { describe, expect, test } from 'bun:test';
import { highlightCodeLines, parseInlineCode, tokenizeCode } from '../domain/highlight.mjs';

describe('syntax highlighter', () => {
  test('토큰을 재조립하면 원본 코드와 1바이트도 다르지 않다', () => {
    const sample = `// comment with export const
export default function createService<ArgType>(db: PrismaClient) {
  const msg = 'return function 123';
  return db.findMany({ take: 1000 });
}`;
    const lines = highlightCodeLines(sample, 'ts');
    const reconstructed = lines.map((line) => line.map((t) => t.value).join('')).join('\n');
    expect(reconstructed).toBe(sample);
    expect(lines.length).toBe(5);
  });

  test('문자열과 주석 내부의 키워드는 키워드로 오분류하지 않는다', () => {
    const tokens = tokenizeCode(`// export const\nconst label = 'return async';`, 'ts');
    expect(tokens.find((t) => t.value === '// export const')?.type).toBe('comment');
    expect(tokens.find((t) => t.value === "'return async'")?.type).toBe('string');
    expect(tokens.find((t) => t.value === 'const')?.type).toBe('keyword');
  });

  test('TS/JS 타입·함수 호출·숫자 및 Prisma 어트리뷰트를 정확히 분류한다', () => {
    const tsTokens = tokenizeCode(`const n: Promise<number> = fetchUser(100);`, 'ts');
    expect(tsTokens.find((t) => t.value === 'Promise')?.type).toBe('type');
    expect(tsTokens.find((t) => t.value === 'number')?.type).toBe('type');
    expect(tsTokens.find((t) => t.value === 'fetchUser')?.type).toBe('func');
    expect(tsTokens.find((t) => t.value === '100')?.type).toBe('number');

    const prismaTokens = tokenizeCode(`model User {\n  id Int @id\n  @@unique([id])\n}`, 'prisma');
    expect(prismaTokens.find((t) => t.value === 'model')?.type).toBe('keyword');
    expect(prismaTokens.find((t) => t.value === '@id')?.type).toBe('attr');
    expect(prismaTokens.find((t) => t.value === '@@unique')?.type).toBe('attr');
  });

  test('본문 내 백틱 인라인 코드를 정확히 분리한다', () => {
    const parts = parseInlineCode('웹 서버는 `feed.create` 큐에 `persistent: true`로 발행합니다.');
    expect(parts).toEqual([
      { code: false, value: '웹 서버는 ' },
      { code: true, value: 'feed.create' },
      { code: false, value: ' 큐에 ' },
      { code: true, value: 'persistent: true' },
      { code: false, value: '로 발행합니다.' },
    ]);
  });
});
