import { readdir, readFile } from 'node:fs/promises';
import { basename, join } from 'node:path';
import { authCase } from './cases/auth.mjs';
import { feedbackCase } from './cases/feedback.mjs';
import { frontendCase } from './cases/frontend.mjs';
import { mypageCase } from './cases/mypage.mjs';
import { testingCase } from './cases/testing.mjs';
import { operationsCase } from './cases/operations.mjs';
import { sonnetCase } from './cases/sonnet.mjs';
import { profile } from './profile.mjs';

export { profile };

export const cases = [mypageCase, feedbackCase, authCase, testingCase, frontendCase, operationsCase, sonnetCase];

function parseFrontmatter(source) {
  const match = source.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!match) return {};
  const data = {};
  for (const line of match[1].split(/\r?\n/)) {
    const colonIndex = line.indexOf(':');
    if (colonIndex === -1) continue;
    const key = line.slice(0, colonIndex).trim();
    const rawValue = line.slice(colonIndex + 1).trim();
    const value = rawValue.replace(/^['"]|['"]$/g, '');
    if (key) data[key] = value;
  }
  return data;
}

export async function loadBlogPosts(postsDir = join(import.meta.dir, '../../blog/posts')) {
  let entries = [];
  try {
    entries = await readdir(postsDir);
  } catch {
    return { posts: [], postsBySlug: new Map() };
  }

  const mdxFiles = entries.filter((name) => name.endsWith('.mdx'));
  const posts = await Promise.all(
    mdxFiles.map(async (fileName) => {
      const slug = basename(fileName, '.mdx');
      const raw = await readFile(join(postsDir, fileName), 'utf8');
      const meta = parseFrontmatter(raw);
      return {
        slug,
        title: meta.title ?? slug,
        date: meta.date ?? '',
        description: meta.description ?? '',
        url: `/posts/${slug}`,
      };
    })
  );

  posts.sort((a, b) => b.date.localeCompare(a.date));
  const postsBySlug = new Map(posts.map((post) => [post.slug, post]));
  return { posts, postsBySlug };
}
