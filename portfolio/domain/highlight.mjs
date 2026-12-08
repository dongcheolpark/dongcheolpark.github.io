const JS_TS_KEYWORDS = new Set([
  'as',
  'async',
  'await',
  'break',
  'case',
  'catch',
  'class',
  'const',
  'continue',
  'default',
  'delete',
  'do',
  'else',
  'enum',
  'export',
  'extends',
  'false',
  'finally',
  'for',
  'from',
  'function',
  'if',
  'implements',
  'import',
  'in',
  'infer',
  'instanceof',
  'interface',
  'keyof',
  'let',
  'new',
  'null',
  'of',
  'private',
  'protected',
  'public',
  'readonly',
  'return',
  'static',
  'super',
  'switch',
  'this',
  'throw',
  'true',
  'try',
  'type',
  'typeof',
  'undefined',
  'var',
  'void',
  'while',
]);

const PRISMA_KEYWORDS = new Set([
  'datasource',
  'enum',
  'generator',
  'model',
  'type',
  'true',
  'false',
]);

const PRIMITIVE_TYPES = new Set([
  'any',
  'bigint',
  'boolean',
  'never',
  'number',
  'object',
  'string',
  'symbol',
  'unknown',
  'void',
  'Int',
  'String',
  'Boolean',
  'DateTime',
  'Float',
  'Json',
  'BigInt',
]);

// Single-pass lexer so keywords inside strings or comments are never misclassified.
const TOKEN_REGEX =
  /(\/\/[^\n]*|\/\*[\s\S]*?\*\/)|(`(?:\\[\s\S]|[^`\\])*`|'(?:\\.|[^'\\\n])*'|"(?:\\.|[^"\\\n])*")|(@@?[A-Za-z_]\w*)|(\b\d+(?:\.\d+)?\b)|(\b[A-Za-z_$][\w$]*\b)|(=>|===|!==|==|!=|<=|>=|\.\.\.|&&|\|\||[{}()[\].,:;?+/*=<>!&|-])/g;

function classifyIdentifier(word, nextChar, lang) {
  const keywords = lang === 'prisma' ? PRISMA_KEYWORDS : JS_TS_KEYWORDS;
  if (keywords.has(word)) return 'keyword';
  if (PRIMITIVE_TYPES.has(word)) return 'type';
  if (/^[A-Z][A-Za-z0-9_]*$/.test(word)) return 'type';
  if (nextChar === '(') return 'func';
  return 'plain';
}

export function tokenizeCode(source, lang = 'ts') {
  const normalizedLang = String(lang || 'ts').toLowerCase();
  const tokens = [];
  let cursor = 0;

  TOKEN_REGEX.lastIndex = 0;
  let match;
  while ((match = TOKEN_REGEX.exec(source)) !== null) {
    if (match.index > cursor) {
      tokens.push({ type: 'plain', value: source.slice(cursor, match.index) });
    }

    const [full, comment, str, attr, num, ident, punct] = match;
    if (comment) {
      tokens.push({ type: 'comment', value: full });
    } else if (str) {
      tokens.push({ type: 'string', value: full });
    } else if (attr) {
      tokens.push({ type: 'attr', value: full });
    } else if (num) {
      tokens.push({ type: 'number', value: full });
    } else if (ident) {
      const rest = source.slice(match.index + full.length);
      const nextNonSpace = rest.match(/^\s*([(<])/)?.[1] ?? '';
      const type = classifyIdentifier(ident, nextNonSpace === '(' ? '(' : '', normalizedLang);
      tokens.push({ type, value: full });
    } else if (punct) {
      tokens.push({ type: 'punct', value: full });
    } else {
      tokens.push({ type: 'plain', value: full });
    }

    cursor = match.index + full.length;
  }

  if (cursor < source.length) {
    tokens.push({ type: 'plain', value: source.slice(cursor) });
  }

  return tokens;
}

/**
 * Splits flat tokens into per-line token arrays for line-numbered rendering.
 */
export function highlightCodeLines(source, lang = 'ts') {
  const tokens = tokenizeCode(source, lang);
  const lines = [[]];

  for (const token of tokens) {
    if (!token.value.includes('\n')) {
      lines[lines.length - 1].push(token);
      continue;
    }

    const parts = token.value.split('\n');
    for (let i = 0; i < parts.length; i += 1) {
      if (i > 0) lines.push([]);
      if (parts[i].length > 0) {
        lines[lines.length - 1].push({ type: token.type, value: parts[i] });
      }
    }
  }

  return lines;
}

/**
 * Parses inline `code` segments in prose paragraphs.
 */
export function parseInlineCode(text) {
  if (typeof text !== 'string' || !text.includes('`')) {
    return [{ code: false, value: text ?? '' }];
  }

  const parts = [];
  const regex = /`([^`\n]+)`/g;
  let lastIndex = 0;
  let match;

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push({ code: false, value: text.slice(lastIndex, match.index) });
    }
    parts.push({ code: true, value: match[1] });
    lastIndex = match.index + match[0].length;
  }

  if (lastIndex < text.length) {
    parts.push({ code: false, value: text.slice(lastIndex) });
  }

  return parts;
}
