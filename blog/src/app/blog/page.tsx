import { PostRow } from '@site/design';
import { allPosts } from 'contentlayer/generated';

export default function Home() {
  const posts = [...allPosts].sort((a, b) => b.date.localeCompare(a.date));

  return (
    <div className="wrap home">
      <header className="intro-block reveal">
        <div className="identity">
          <h1>박동철의 블로그</h1>
          <a className="section-link" href="/">
            포트폴리오 ↗
          </a>
        </div>
        <p className="intro-text">고민했던 내용들을 적습니다.</p>
      </header>
      <section className="section reveal">
        <div className="section-head">
          <h2>전체 글 {posts.length}</h2>
        </div>
        <div className="index-list" data-spring-list="">
          {posts.map(({ _raw, title, description, date, url }) => (
            <PostRow
              key={url}
              post={{ slug: _raw.flattenedPath, title, description, date, url }}
            />
          ))}
        </div>
      </section>
    </div>
  );
}
