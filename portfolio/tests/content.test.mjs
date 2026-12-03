import { describe, expect, test } from 'bun:test';
import { cases, loadBlogPosts, profile } from '../content/index.mjs';
import { islandEntries } from '../islands/registry.mjs';

describe('portfolio content integrity', () => {
  test('모든 사례의 id는 고유하고 필수 필드를 포함한다', () => {
    const ids = new Set();
    for (const item of cases) {
      expect(ids.has(item.id)).toBe(false);
      ids.add(item.id);

      expect(item.title.length).toBeGreaterThan(0);
      expect(item.domain.length).toBeGreaterThan(0);
      expect(item.summary.length).toBeGreaterThan(0);
      expect(item.lead.length).toBeGreaterThan(0);
      expect(item.sections.length).toBeGreaterThan(0);

      const sectionIds = new Set();
      for (const section of item.sections) {
        expect(section.id.length).toBeGreaterThan(0);
        expect(sectionIds.has(section.id)).toBe(false);
        sectionIds.add(section.id);

        if (section.island) {
          expect(islandEntries[section.island.name]).toBeDefined();
        }
      }
    }
  });

  test('사례와 원칙이 참조하는 블로그 글 slug는 실제 blog/posts/*.mdx에 존재한다', async () => {
    const { posts, postsBySlug } = await loadBlogPosts();
    expect(posts.length).toBeGreaterThan(0);

    for (const item of cases) {
      for (const slug of item.relatedPosts ?? []) {
        expect(postsBySlug.has(slug)).toBe(true);
      }
    }

    for (const principle of profile.principles) {
      if (principle.relatedPost) {
        expect(postsBySlug.has(principle.relatedPost)).toBe(true);
      }
    }
  });
});
