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
      data-island={craftScript ? 'craft-motion' : undefined}
      data-island-src={craftScript}
      data-island-state={craftScript ? 'idle' : undefined}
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
          aria-label="경력과 프로젝트"
          aria-current={isWork ? 'page' : undefined}
          data-tooltip="경력과 프로젝트"
        >
          <DockIcon name="work" />
        </a>
        <a
          className="dock-item"
          href="/blog/"
          aria-current={path === '/blog/' ? 'page' : undefined}
          aria-label="블로그"
          data-tooltip="블로그"
        >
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

export function TickToc({ items }) {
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
              <span
                className="tick-toc-line is-major"
                data-toc-line=""
                aria-hidden="true"
              />
            </a>
            {idx < items.length - 1 &&
              Array.from({ length: subTickCount }, (_, subIdx) => (
                <span key={subIdx} className="tick-toc-sub" aria-hidden="true">
                  <span className="tick-toc-line" data-toc-line="" />
                </span>
              ))}
          </div>
        ))}
      </div>
    </nav>
  );
}

export function SiteFont() {
  return (
    <>
      <link
        rel="preconnect"
        href="https://cdn.jsdelivr.net"
        crossOrigin="anonymous"
      />
      <link
        rel="stylesheet"
        href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/static/pretendard-dynamic-subset.min.css"
      />
    </>
  );
}

export function SiteFrame({
  profile,
  path,
  craftScript = undefined,
  children,
}) {
  return (
    <>
      <a className="skip" href="#main">
        본문으로 건너뛰기
      </a>
      <div className="page-fade-top" aria-hidden="true" />
      <main id="main">{children}</main>
      <footer className="wrap footer">
        <span>{profile.name}</span>
        <div>
          <a href={profile.links.email}>이메일</a>
          <a
            href={profile.links.github}
            target="_blank"
            rel="noopener noreferrer"
          >
            GitHub
          </a>
          <a href="/blog/">블로그</a>
        </div>
      </footer>
      <FloatingDock profile={profile} path={path} craftScript={craftScript} />
    </>
  );
}

export function PostRow({ post, compact = false }) {
  return (
    <a className={compact ? 'index-row compact' : 'index-row'} href={post.url}>
      <span className="index-main">
        <span
          className="index-title"
          style={{ viewTransitionName: `post-title-${post.slug}` }}
        >
          {post.title}
        </span>
        {!compact && <span className="index-sub">{post.description}</span>}
      </span>
      <time className="index-meta" dateTime={post.date}>
        {post.date.slice(0, 10)}
      </time>
    </a>
  );
}
