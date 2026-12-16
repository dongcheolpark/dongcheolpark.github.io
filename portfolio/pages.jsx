import { SiteFrame, SiteFont, TickToc, PostRow } from '@site/design';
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
        <SiteFont />
        <link rel="stylesheet" href={stylesheet} />
        <script
          type="speculationrules"
          dangerouslySetInnerHTML={{ __html: speculationRules }}
        />
      </head>
      <body>
        <SiteFrame profile={profile} path={path} craftScript={craftScript}>
          {children}
        </SiteFrame>
        {loaderScript && <script type="module" src={loaderScript} />}
      </body>
    </html>
  );
}

function CaseList({ items }) {
  return (
    <div className="index-list" data-spring-list="">
      {items.map((item) => (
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
            {item.period}
          </span>
        </a>
      ))}
    </div>
  );
}

export function HomePage({ profile, cases, posts, stylesheet, loaderScript, islandScripts }) {
  const craftScript = islandScripts?.['craft-motion'] ?? null;
  const tocItems = [
    { id: 'intro', label: '자기소개' },
    { id: 'work', label: '경력' },
    { id: 'projects', label: '프로젝트' },
    { id: 'stack', label: '기술 스택' },
    { id: 'writing', label: '글' },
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
        <header id="intro" className="intro-block reveal">
          <div className="identity">
            <h1>{profile.name}</h1>
            <p className="role">{profile.role}</p>
          </div>
          <p className="intro-text">{profile.intro}</p>
        </header>

        <section className="section reveal" id="work" aria-labelledby="work-title">
          <div className="section-head">
            <h2 id="work-title">경력</h2>
          </div>
          <div className="career">
            <h3>{profile.career.company}</h3>
            <p>{profile.career.role} · {profile.career.period}</p>
            <p>{profile.career.summary}</p>
            <p className="intro-text">{profile.career.description}</p>
          </div>
          <CaseList items={cases.filter((item) => item.kind !== 'side')} />
        </section>

        <section className="section" id="projects" aria-labelledby="projects-title">
          <div className="section-head">
            <h2 id="projects-title">프로젝트</h2>
          </div>
          <CaseList items={cases.filter((item) => item.kind === 'side')} />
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
                <PostRow key={post.slug} post={post} compact />
              ))}
            </div>
          ) : (
            <p className="muted-note">등록된 글이 없습니다.</p>
          )}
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
        <a className="back reveal" href="/">
          <Arrow>←</Arrow> 돌아가기
        </a>

        <header id="overview" className="detail-header reveal">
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
          <dl className="detail-specs reveal" aria-label="사례 요약">
            {item.metrics.map((metric) => (
              <div key={metric.label}>
                <dt>{metric.label}</dt>
                <dd>{metric.value}</dd>
              </div>
            ))}
          </dl>
        )}

        <div className="article-lead reveal">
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
