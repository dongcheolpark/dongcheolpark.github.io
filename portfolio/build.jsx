import { createHash } from 'node:crypto';
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { basename, join, resolve } from 'node:path';
import { gzipSync } from 'node:zlib';
import { renderToStaticMarkup } from 'react-dom/server';
import { cases, loadBlogPosts, profile } from './content/index.mjs';
import { islandEntries, islandLoaderEntry } from './islands/registry.mjs';
import { CasePage, HomePage } from './pages.jsx';

const BUDGETS_GZIP_BYTES = {
  css: 12 * 1024,
  loader: 1.5 * 1024,
  vanillaIsland: 4 * 1024,
};

const destination = process.argv[2] ?? 'out';
const output = resolve(destination);
const assets = join(output, 'portfolio-assets');

await rm(output, { recursive: true, force: true });
await mkdir(assets, { recursive: true });

// 1. 해시된 CSS 출력 (장기 캐싱)
const cssSource = Buffer.concat(await Promise.all([
  readFile(import.meta.resolveSync('@site/design/site.css')),
  readFile(new URL('./assets/site.css', import.meta.url)),
]));
const cssHash = createHash('sha256').update(cssSource).digest('hex').slice(0, 8);
const cssFileName = `site-${cssHash}.css`;
await writeFile(join(assets, cssFileName), cssSource);
const stylesheet = `/portfolio-assets/${cssFileName}`;
const cssGzip = gzipSync(cssSource).length;

// 2. Islands 및 Lazy Loader 번들링 (코드 스플리팅으로 공유 청크 재사용)
const loaderBuild = await Bun.build({
  entrypoints: [islandLoaderEntry],
  outdir: assets,
  target: 'browser',
  format: 'esm',
  minify: true,
  naming: 'island-loader-[hash].js',
  throw: true,
});
const loaderOutput = loaderBuild.outputs.find((item) => item.kind === 'entry-point');
const loaderScript = `/portfolio-assets/${basename(loaderOutput.path)}`;
const loaderGzip = gzipSync(await readFile(loaderOutput.path)).length;

const islandNames = Object.keys(islandEntries);
const islandScripts = {};
const islandSizes = {};

if (islandNames.length > 0) {
  const islandBuild = await Bun.build({
    entrypoints: islandNames.map((name) => islandEntries[name]),
    outdir: assets,
    target: 'browser',
    format: 'esm',
    splitting: true,
    minify: true,
    define: { 'process.env.NODE_ENV': '"production"' },
    naming: {
      entry: '[name]-[hash].js',
      chunk: 'chunk-[hash].js',
    },
    throw: true,
  });

  const entryOutputs = islandBuild.outputs.filter((item) => item.kind === 'entry-point');
  for (const name of islandNames) {
    const matched = entryOutputs.find((item) => basename(item.path).startsWith(`${name}-`));
    if (!matched) {
      throw new Error(`Island entry output not found: ${name}`);
    }
    islandScripts[name] = `/portfolio-assets/${basename(matched.path)}`;
    islandSizes[name] = gzipSync(await readFile(matched.path)).length;
  }
}

// 3. 블로그 메타데이터 로드 및 페이지 정적 생성
const { posts, postsBySlug } = await loadBlogPosts();

async function writePage(directory, page) {
  await mkdir(directory, { recursive: true });
  const html = '<!doctype html>\n' + renderToStaticMarkup(page);
  await writeFile(join(directory, 'index.html'), html);
  return html;
}

const homeHtml = await writePage(
  output,
  <HomePage
    profile={profile}
    cases={cases}
    posts={posts}
    stylesheet={stylesheet}
    loaderScript={loaderScript}
    islandScripts={islandScripts}
  />
);

for (let index = 0; index < cases.length; index += 1) {
  const item = cases[index];
  const prevCase = cases[(index - 1 + cases.length) % cases.length];
  const nextCase = cases[(index + 1) % cases.length];
  const relatedPosts = (item.relatedPosts ?? [])
    .map((slug) => postsBySlug.get(slug))
    .filter(Boolean);

  await writePage(
    join(output, 'work', item.id),
    <CasePage
      profile={profile}
      item={item}
      prevCase={prevCase}
      nextCase={nextCase}
      relatedPosts={relatedPosts}
      stylesheet={stylesheet}
      loaderScript={loaderScript}
      islandScripts={islandScripts}
    />
  );
}

// 4. 성능 예산 검증
const vanillaIslands = [
  'craft-motion',
  'auth-lab',
  'operations-lab',
  'frontend-lab',
];
for (const name of vanillaIslands) {
  const size = islandSizes[name] ?? 0;
  if (size > BUDGETS_GZIP_BYTES.vanillaIsland) {
    throw new Error(
      `Performance budget violation: ${name} gzip ${size}B > ${BUDGETS_GZIP_BYTES.vanillaIsland}B`
    );
  }
}
if (!homeHtml.includes('data-island="craft-motion"')) {
  throw new Error('HomePage missing craft-motion island mount point.');
}
if (cssGzip > BUDGETS_GZIP_BYTES.css) {
  throw new Error(
    `Performance budget violation: CSS gzip ${cssGzip}B > ${BUDGETS_GZIP_BYTES.css}B`
  );
}
if (loaderGzip > BUDGETS_GZIP_BYTES.loader) {
  throw new Error(
    `Performance budget violation: Island loader gzip ${loaderGzip}B > ${BUDGETS_GZIP_BYTES.loader}B`
  );
}

const craftGzip = islandSizes['craft-motion'] ?? 0;
console.log(
  `[portfolio] Built ${cases.length + 1} pages | CSS ${(cssGzip / 1024).toFixed(2)}KB gz | Loader ${loaderGzip}B gz | Craft ${(craftGzip / 1024).toFixed(2)}KB gz`
);
