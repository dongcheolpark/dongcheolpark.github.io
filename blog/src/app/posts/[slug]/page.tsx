import './page.scss';
import { allPosts } from 'contentlayer/generated';
import { getMDXComponent } from 'next-contentlayer/hooks';
import readingTime from 'reading-time';
import Comment from './Comment';

export const generateStaticParams = async () =>
  allPosts.map((post) => ({ slug: post._raw.flattenedPath }));

export const generateMetadata = ({ params }: { params: { slug: string } }) => {
  const post = allPosts.find((post) => post._raw.flattenedPath === params.slug);
  return { title: post?.title };
};

const PostLayout = ({ params }: { params: { slug: string } }) => {
  const post = allPosts.find((post) => post._raw.flattenedPath === params.slug);
  if (!post) {
    return null;
  }

  const Content = getMDXComponent(post.body.code);

  return (
    <article className="wrap detail">
      <a className="back reveal" href="/blog/">
        ← 전체 글
      </a>
      <header className="detail-header reveal">
        <p className="detail-domain">블로그</p>
        <h1
          style={
            {
              viewTransitionName: `post-title-${params.slug}`,
            } as React.CSSProperties
          }
        >
          {post.title}
        </h1>
        <div className="article-meta">
          <span>박동철</span>
          <span aria-hidden="true">·</span>
          <time dateTime={post.date}>{post.date.slice(0, 10)}</time>
          <span aria-hidden="true">·</span>
          <span>
            읽는 시간 {readingTime(post.body.raw).minutes.toFixed(1)}분
          </span>
        </div>
      </header>
      <div className="post-body article-lead reveal">
        <Content />
      </div>
      <div className="section">
        <Comment />
      </div>
    </article>
  );
};

export default PostLayout;
