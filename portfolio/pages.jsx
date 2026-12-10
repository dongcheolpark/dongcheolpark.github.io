import { highlightCodeLines, parseInlineCode } from './domain/highlight.mjs';

const speculationRules = JSON.stringify({
  prefetch: [
    {
      where: {
        and: [{ href_matches: '/*' }, { not: { href_matches: '/portfolio-assets/*' } }],
      },
      eagerness: 'moderate',
    },
  ],
});

function Arrow({ children = '↗' }) {
  return <span aria-hidden="true">{children}</span>;
}

function RichText({ text }) {
  const parts = parseInlineCode(text);
  return parts.map((part, idx) =>
    part.code ? (
      <code key={idx} className="inline-code">
        {part.value}
      </code>
    ) : (
      part.value
    )
  );
}

function DockIcon({ name }) {
  const props = {
    width: 18,
    height: 18,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.75,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    'aria-hidden': 'true',
  };
  switch (name) {
    case 'home':
      return (
        <svg {...props}>
          <path d="M3 10.5 12 3l9 7.5" />
          <path d="M5.5 9.5V20a1 1 0 0 0 1 1h11a1 1 0 0 0 1-1V9.5" />
        </svg>
      );
    case 'work':
      return (
        <svg {...props}>
          <rect x="3" y="4" width="18" height="16" rx="2" />
          <path d="M3 10h18" />
          <path d="M9 10v10" />
        </svg>
      );
    case 'blog':
      return (
        <svg {...props}>
          <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
          <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
        </svg>
      );
    case 'github':
      return (
        <svg {...props}>
          <path d="M9 19c-4.5 1.4-4.5-2.5-6-3m12 6v-3.5c0-1 .1-1.4-.5-2 2.8-.3 5.5-1.4 5.5-6a4.6 4.6 0 0 0-1.3-3.2 4.2 4.2 0 0 0-.1-3.2s-1.1-.3-3.5 1.3a12.3 12.3 0 0 0-6.2 0C6.5 2.8 5.4 3.1 5.4 3.1a4.2 4.2 0 0 0-.1 3.2A4.6 4.6 0 0 0 4 9.5c0 4.6 2.7 5.7 5.5 6-.6.6-.6 1.2-.5 2V21" />
        </svg>
      );
    case 'email':
      return (
        <svg {...props}>
          <rect x="3" y="5" width="18" height="14" rx="2" />
          <path d="m3 7 9 6 9-6" />
        </svg>
      );
    case 'linkedin':
      return (
        <svg {...props}>
          <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6z" />
          <rect x="2" y="9" width="4" height="12" />
          <circle cx="4" cy="4" r="2" />
        </svg>
      );
    default:
      return null;
  }
}

function FloatingDock({ profile, path, craftScript }) {
  const isHome = path === '/';
  const isWork = path.startsWith('/work/');

  return (
    <nav
      className="dock-wrap"
      aria-label="빠른 탐색"
      data-island="craft-motion"
      data-island-src={craftScript}
      data-island-state="idle"
    >
      <div className="dock" data-spring-dock="">
        <a
          className="dock-item"
          href="/"
          aria-label="홈"
          aria-current={isHome ? 'page' : undefined}
          data-tooltip="홈"
        >
          <DockIcon name="home" />
        </a>
        <a
          className="dock-item"
          href="/#work"
          aria-label="프로젝트"
          aria-current={isWork ? 'page' : undefined}
          data-tooltip="프로젝트"
        >
          <DockIcon name="work" />
        </a>
        <a className="dock-item" href="/blog/" aria-label="블로그" data-tooltip="블로그">
          <DockIcon name="blog" />
        </a>
        <span className="dock-sep" aria-hidden="true" />
        <a
          className="dock-item"
          href={profile.links.github}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="GitHub"
          data-tooltip="GitHub"
        >
          <DockIcon name="github" />
        </a>
        <a
          className="dock-item"
          href={profile.links.email}
          aria-label="이메일"
          data-tooltip="이메일"
        >
          <DockIcon name="email" />
        </a>
        <a
          className="dock-item"
          href={profile.links.linkedin}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="LinkedIn"
          data-tooltip="LinkedIn"
        >
          <DockIcon name="linkedin" />
        </a>
      </div>
    </nav>
  );
}

function Layout({
  profile,
  title,
  description,
  path,
  stylesheet,
  loaderScript = null,
  craftScript = null,
  children,
}) {
  return (
    <html lang="ko">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="description" content={description} />
        <meta name="theme-color" content="#ffffff" />
        <title>{title}</title>
        <link rel="canonical" href={profile.origin + path} />
        <link rel="preconnect" href="https://cdn.jsdelivr.net" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/static/pretendard-dynamic-subset.min.css"
        />
        <link rel="stylesheet" href={stylesheet} />
        <script
          type="speculationrules"
          dangerouslySetInnerHTML={{ __html: speculationRules }}
        />
      </head>
      <body>
        <a className="skip" href="#main">
          본문으로 건너뛰기
        </a>
        <div className="page-fade-top" aria-hidden="true" />
        <main id="main">{children}</main>
        <footer className="wrap footer">
          <span>{profile.name}</span>
          <div>
            <a href={profile.links.email}>이메일</a>
            <a href={profile.links.github} target="_blank" rel="noopener noreferrer">
              GitHub
            </a>
            <a href="/blog/">블로그</a>
          </div>
        </footer>
        {craftScript && <FloatingDock profile={profile} path={path} craftScript={craftScript} />}
        {loaderScript && <script type="module" src={loaderScript} />}
      </body>
    </html>
  );
}

function TickToc({ items }) {
  if (!items || items.length === 0) return null;
  const subTickCount = 3;

  return (
    <nav className="tick-toc" aria-label="페이지 목차" data-tick-toc="">
      <div className="tick-toc-list">
        {items.map((item, idx) => (
          <div key={item.id} className="tick-toc-group">
            <a
              className="tick-toc-item"
              href={`#${item.id}`}
              data-toc-target={item.id}
              aria-current={idx === 0 ? 'true' : undefined}
            >
              <span className="tick-toc-label">{item.label}</span>
              <span className="tick-toc-line is-major" data-toc-line="" aria-hidden="true" />
            </a>
            {idx < items.length - 1 &&
              Array.from({ length: subTickCount }, (_, subIdx) => (
                <span
                  key={subIdx}
                  className="tick-toc-sub"
                  aria-hidden="true"
                >
                  <span className="tick-toc-line" data-toc-line="" />
                </span>
              ))}
          </div>
        ))}
      </div>
    </nav>
  );
}

export function HomePage({ profile, cases, posts, stylesheet, loaderScript, islandScripts }) {
  const postsBySlug = new Map(posts.map((post) => [post.slug, post]));
  const craftScript = islandScripts?.['craft-motion'] ?? null;
  const tocItems = [
    { id: 'intro', label: '소개' },
    { id: 'work', label: '프로젝트' },
    { id: 'writing', label: '글' },
    { id: 'approach', label: '일하는 방식' },
    { id: 'stack', label: '기술 스택' },
  ];

  return (
    <Layout
      profile={profile}
      title={profile.title}
      description={profile.description}
      path="/"
      stylesheet={stylesheet}
      loaderScript={craftScript ? loaderScript : null}
      craftScript={craftScript}
    >
      <TickToc items={tocItems} />
      <div className="wrap home">
        <header id="intro" className="intro-block reveal" style={{ '--delay': '0ms' }}>
          <div className="identity">
            <h1>{profile.name}</h1>
            <p className="role">{profile.role}</p>
          </div>
          <p className="intro-text">{profile.intro}</p>
        </header>

        <section
          className="section reveal"
          style={{ '--delay': '90ms' }}
          id="work"
          aria-labelledby="work-title"
        >
          <div className="section-head">
            <h2 id="work-title">프로젝트</h2>
          </div>
          <div className="index-list" data-spring-list="">
            {cases.map((item) => (
              <a key={item.id} className="index-row" href={`/work/${item.id}/`}>
                <div className="index-main">
                  <span
                    className="index-title"
                    style={{ viewTransitionName: `case-title-${item.id}` }}
                  >
                    {item.title}
                  </span>
                  <span className="index-sub">{item.result}</span>
                </div>
                <span className="index-meta">
                  {item.kind === 'side' ? `사이드 · ${item.period}` : item.period}
                </span>
              </a>
            ))}
          </div>
        </section>

        <section
          className="section reveal"
          style={{ '--delay': '150ms' }}
          id="writing"
          aria-labelledby="writing-title"
        >
          <div className="section-head">
            <h2 id="writing-title">글</h2>
            <a className="section-link" href="/blog/">
              전체 글 <Arrow />
            </a>
          </div>
          {posts.length > 0 ? (
            <div className="index-list" data-spring-list="">
              {posts.slice(0, 5).map((post) => (
                <a key={post.slug} className="index-row compact" href={post.url}>
                  <span className="index-title">{post.title}</span>
                  <time className="index-meta" dateTime={post.date}>
                    {post.date}
                  </time>
                </a>
              ))}
            </div>
          ) : (
            <p className="muted-note">등록된 글이 없습니다.</p>
          )}
        </section>

        <section
          className="section deferred-section"
          id="approach"
          aria-labelledby="approach-title"
        >
          <div className="section-head">
            <h2 id="approach-title">일하는 방식</h2>
          </div>
          <ul className="plain-list">
            {profile.principles.map((principle) => {
              const linkedPost = principle.relatedPost
                ? postsBySlug.get(principle.relatedPost)
                : null;
              return (
                <li key={principle.title} className="plain-item">
                  <strong>{principle.title}</strong>
                  <p>
                    {principle.description}
                    {linkedPost && (
                      <>
                        {' '}
                        <a className="text-link" href={linkedPost.url}>
                          {linkedPost.title} <Arrow />
                        </a>
                      </>
                    )}
                  </p>
                </li>
              );
            })}
          </ul>
        </section>

        <section id="stack" className="section deferred-section" aria-labelledby="stack-title">
          <div className="section-head">
            <h2 id="stack-title">기술 스택</h2>
          </div>
          <dl className="stack-rows">
            {profile.stack.map((group) => (
              <div key={group.group} className="stack-row">
                <dt>{group.group}</dt>
                <dd>{group.items.join(' · ')}</dd>
              </div>
            ))}
          </dl>
        </section>
      </div>
    </Layout>
  );
}

function IslandSection({ island, script }) {
  const headingId = `island-${island.name}-${island.variant ?? 'default'}`;
  return (
    <section className="figure" aria-labelledby={headingId}>
      <div className="figure-title">
        <strong id={headingId}>{island.title}</strong>
        <span>{island.badge}</span>
      </div>
      <div
        className="island-host"
        data-island={island.name}
        data-island-src={script}
        data-variant={island.variant}
        data-island-state="idle"
      >
        <p className="demo island-placeholder">인터랙티브 피규어를 준비하고 있습니다…</p>
      </div>
      <noscript>
        <p className="demo">{island.fallback}</p>
      </noscript>
    </section>
  );
}

function TradeoffTable({ tradeoff }) {
  return (
    <figure className="figure">
      <div className="figure-title">
        <strong>{tradeoff.question}</strong>
        <span>대안 비교</span>
      </div>
      <div className="table-scroll">
        <table className="tradeoff-table">
          <thead>
            <tr>
              <th scope="col">선택지</th>
              <th scope="col">장점</th>
              <th scope="col">트레이드오프</th>
            </tr>
          </thead>
          <tbody>
            {tradeoff.options.map((option) => (
              <tr key={option.approach} className={option.selected ? 'is-selected' : undefined}>
                <th scope="row">
                  <RichText text={option.approach} />
                </th>
                <td>
                  <RichText text={option.pros} />
                </td>
                <td>
                  <RichText text={option.cons} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </figure>
  );
}

function CodeBlock({ code }) {
  const lines = highlightCodeLines(code.snippet, code.lang);
  const langLabel = String(code.lang || 'code').toUpperCase();

  return (
    <figure className="figure code-figure">
      <div className="figure-title">
        <strong>{code.caption}</strong>
        <div className="code-figure-meta">
          <span className="code-lang">{langLabel}</span>
          <button
            type="button"
            className="code-copy-btn"
            data-copy-code=""
            aria-label="코드 복사"
          >
            복사
          </button>
        </div>
      </div>
      <pre className="code-block">
        <code>
          {lines.map((tokens, lineIndex) => (
            <span key={lineIndex} className="code-line">
              <span className="code-ln" aria-hidden="true">
                {lineIndex + 1}
              </span>
              <span className="code-content">
                {tokens.length === 0
                  ? '\u200B'
                  : tokens.map((token, tokIndex) =>
                      token.type === 'plain' ? (
                        token.value
                      ) : (
                        <span key={tokIndex} className={`tok-${token.type}`}>
                          {token.value}
                        </span>
                      )
                    )}
              </span>
            </span>
          ))}
        </code>
      </pre>
    </figure>
  );
}

function CaseSection({ section, islandScripts }) {
  const islandScript = section.island ? islandScripts[section.island.name] : null;

  return (
    <section className="detail-section" id={section.id} aria-labelledby={`heading-${section.id}`}>
      <h2 id={`heading-${section.id}`}>{section.title}</h2>
      {section.paragraphs.map((paragraph) => (
        <p key={paragraph}>
          <RichText text={paragraph} />
        </p>
      ))}
      {section.bullets?.length > 0 && (
        <ul className="detail-bullets">
          {section.bullets.map((bullet) => (
            <li key={bullet}>
              <RichText text={bullet} />
            </li>
          ))}
        </ul>
      )}
      {section.links?.length > 0 && (
        <div className="detail-links">
          {section.links.map((link) => (
            <a
              key={link.href}
              className="section-link"
              href={link.href}
              target="_blank"
              rel="noopener noreferrer"
            >
              {link.label} <Arrow />
            </a>
          ))}
        </div>
      )}
      {section.tradeoff && <TradeoffTable tradeoff={section.tradeoff} />}
      {section.code && <CodeBlock code={section.code} />}
      {section.island && islandScript && (
        <IslandSection island={section.island} script={islandScript} />
      )}
      {section.metrics && (
        <dl className="detail-metrics">
          {section.metrics.map(([label, value]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      )}
    </section>
  );
}

export function CasePage({
  profile,
  item,
  prevCase,
  nextCase,
  relatedPosts,
  stylesheet,
  loaderScript,
  islandScripts,
}) {
  const craftScript = islandScripts?.['craft-motion'] ?? null;
  const hasIslands =
    Boolean(craftScript) || item.sections.some((section) => Boolean(section.island));
  const tocItems = [
    { id: 'overview', label: '개요' },
    ...item.sections.map((section) => ({ id: section.id, label: section.title })),
    ...(relatedPosts.length > 0 ? [{ id: 'related', label: '관련 글' }] : []),
  ];

  return (
    <Layout
      profile={profile}
      title={`${item.title} | ${profile.name}`}
      description={item.summary}
      path={'/work/' + item.id + '/'}
      stylesheet={stylesheet}
      loaderScript={hasIslands ? loaderScript : null}
      craftScript={craftScript}
    >
      <TickToc items={tocItems} />
      <article className="wrap detail">
        <a className="back reveal" style={{ '--delay': '0ms' }} href="/">
          <Arrow>←</Arrow> 돌아가기
        </a>

        <header id="overview" className="detail-header reveal" style={{ '--delay': '40ms' }}>
          <p className="detail-domain">{item.domain}</p>
          <h1 style={{ viewTransitionName: `case-title-${item.id}` }}>{item.title}</h1>
          <div className="article-meta">
            <span>{profile.name}</span>
            <span aria-hidden="true">·</span>
            <span>{item.period}</span>
            <span aria-hidden="true">·</span>
            <span>{item.tags.join(', ')}</span>
          </div>
          {item.repo && (
            <div className="detail-repo-row">
              <a
                className="section-link"
                href={item.repo}
                target="_blank"
                rel="noopener noreferrer"
              >
                GitHub · {item.repoLabel ?? '저장소'} <Arrow />
              </a>
            </div>
          )}
        </header>

        {item.metrics?.length > 0 && (
          <dl className="detail-specs reveal" style={{ '--delay': '90ms' }} aria-label="사례 요약">
            {item.metrics.map((metric) => (
              <div key={metric.label}>
                <dt>{metric.label}</dt>
                <dd>{metric.value}</dd>
              </div>
            ))}
          </dl>
        )}

        <div className="article-lead reveal" style={{ '--delay': '130ms' }}>
          {item.lead.map((paragraph) => (
            <p key={paragraph}>
              <RichText text={paragraph} />
            </p>
          ))}
        </div>

        {item.constraints?.length > 0 && (
          <section className="detail-constraints" aria-labelledby="constraints-title">
            <h2 id="constraints-title">고려해야 했던 제약</h2>
            <ul>
              {item.constraints.map((constraint) => (
                <li key={constraint}>
                  <RichText text={constraint} />
                </li>
              ))}
            </ul>
          </section>
        )}

        {item.sections.map((section) => (
          <CaseSection key={section.id} section={section} islandScripts={islandScripts} />
        ))}

        {relatedPosts.length > 0 && (
          <aside id="related" className="section deferred-section" aria-labelledby="related-posts-title">
            <div className="section-head">
              <h2 id="related-posts-title">관련 글</h2>
            </div>
            <div className="index-list" data-spring-list="">
              {relatedPosts.map((post) => (
                <a key={post.slug} className="index-row compact" href={post.url}>
                  <span className="index-title">{post.title}</span>
                  <Arrow />
                </a>
              ))}
            </div>
          </aside>
        )}

        <nav className="case-pagination" aria-label="다른 프로젝트">
          <a className="pagination-link" href={`/work/${prevCase.id}/`}>
            <span className="pagination-label">← 이전</span>
            <strong>{prevCase.title}</strong>
          </a>
          <a className="pagination-link next" href={`/work/${nextCase.id}/`}>
            <span className="pagination-label">다음 →</span>
            <strong>{nextCase.title}</strong>
          </a>
        </nav>
      </article>
    </Layout>
  );
}
