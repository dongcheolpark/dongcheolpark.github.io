import { watch } from 'node:fs';
import { stat } from 'node:fs/promises';
import { join, normalize, resolve } from 'node:path';

const rootDir = resolve(import.meta.dir, '..');
const portfolioDir = join(rootDir, 'portfolio');
const portfolioOutDir = join(portfolioDir, 'out');
const blogDir = join(rootDir, 'blog');
const blogPostsDir = join(blogDir, 'posts');

const portfolioOnly = process.argv.includes('--portfolio-only');
const port = Number(process.env.PORT ?? 3000);
const blogPort = Number(process.env.BLOG_PORT ?? port + 1);
const blogOrigin = `http://127.0.0.1:${blogPort}`;

const liveReloadSnippet = `<script>(() => {
  const es = new EventSource('/__portfolio_hmr');
  es.onmessage = (e) => { if (e.data === 'reload') location.reload(); };
})();</script>`;

const sseClients = new Set();
let activeBuild = null;
let rebuildQueued = false;
let debounceTimer = null;

function broadcastReload() {
  const payload = new TextEncoder().encode('data: reload\n\n');
  for (const controller of sseClients) {
    try {
      controller.enqueue(payload);
    } catch {
      sseClients.delete(controller);
    }
  }
}

async function runPortfolioBuild(reason) {
  if (activeBuild) {
    rebuildQueued = true;
    return activeBuild;
  }

  activeBuild = (async () => {
    const start = performance.now();
    const proc = Bun.spawn(['bun', 'build.jsx'], {
      cwd: portfolioDir,
      stdout: 'pipe',
      stderr: 'pipe',
    });
    const [stdout, stderr, exitCode] = await Promise.all([
      new Response(proc.stdout).text(),
      new Response(proc.stderr).text(),
      proc.exited,
    ]);

    if (exitCode === 0) {
      const elapsed = Math.round(performance.now() - start);
      const summary = stdout.trim() || '[portfolio] rebuilt';
      console.log(`${summary} (${reason}, ${elapsed}ms)`);
      if (reason !== 'initial') {
        broadcastReload();
      }
    } else {
      console.error(`[portfolio] build failed (${reason}):\n${stderr || stdout}`);
    }
  })().finally(() => {
    activeBuild = null;
    if (rebuildQueued) {
      rebuildQueued = false;
      runPortfolioBuild('queued change');
    }
  });

  return activeBuild;
}

function scheduleRebuild(label) {
  if (debounceTimer) clearTimeout(debounceTimer);
  debounceTimer = setTimeout(() => {
    debounceTimer = null;
    runPortfolioBuild(label);
  }, 120);
}

function isPortfolioPath(pathname) {
  return (
    pathname === '/' ||
    pathname === '/index.html' ||
    pathname === '/work' ||
    pathname.startsWith('/work/') ||
    pathname.startsWith('/portfolio-assets/')
  );
}

async function resolveStaticFile(pathname) {
  const normalized = normalize(decodeURIComponent(pathname)).replace(/^(\.\.(\/|\\|$))+/, '');
  const candidate = join(portfolioOutDir, normalized);
  if (!candidate.startsWith(portfolioOutDir)) return null;

  try {
    const info = await stat(candidate);
    if (info.isFile()) return candidate;
    if (info.isDirectory()) {
      const indexFile = join(candidate, 'index.html');
      const indexInfo = await stat(indexFile);
      if (indexInfo.isFile()) return indexFile;
    }
  } catch {
    return null;
  }
  return null;
}

async function servePortfolio(pathname) {
  if (activeBuild) await activeBuild;

  const filePath = await resolveStaticFile(pathname);
  if (!filePath) {
    return new Response('Not Found', { status: 404 });
  }

  const file = Bun.file(filePath);
  if (filePath.endsWith('.html')) {
    const html = await file.text();
    const injected = html.includes('</body>')
      ? html.replace('</body>', `${liveReloadSnippet}</body>`)
      : html + liveReloadSnippet;
    return new Response(injected, {
      headers: {
        'content-type': 'text/html; charset=utf-8',
        'cache-control': 'no-store',
      },
    });
  }

  return new Response(file, {
    headers: {
      'cache-control': 'no-store',
    },
  });
}

async function proxyToBlog(request, url) {
  const target = new URL(url.pathname + url.search, blogOrigin);
  const headers = new Headers(request.headers);
  headers.set('host', `127.0.0.1:${blogPort}`);
  headers.delete('accept-encoding');

  try {
    const upstream = await fetch(target, {
      method: request.method,
      headers,
      body:
        request.method === 'GET' || request.method === 'HEAD'
          ? undefined
          : request.body,
      redirect: 'manual',
    });

    const responseHeaders = new Headers(upstream.headers);
    responseHeaders.delete('content-encoding');
    responseHeaders.delete('content-length');

    return new Response(upstream.body, {
      status: upstream.status,
      statusText: upstream.statusText,
      headers: responseHeaders,
    });
  } catch {
    return new Response('Blog dev server is starting… please reload in a moment.', {
      status: 503,
      headers: {
        'content-type': 'text/plain; charset=utf-8',
        'retry-after': '1',
      },
    });
  }
}

await runPortfolioBuild('initial');

let blogProc = null;
if (!portfolioOnly) {
  blogProc = Bun.spawn(['bun', 'run', 'dev', '--', '-p', String(blogPort)], {
    cwd: blogDir,
    stdout: 'inherit',
    stderr: 'inherit',
    env: { ...process.env, PORT: String(blogPort) },
  });
}

const watchers = [];
try {
  watchers.push(
    watch(portfolioDir, { recursive: true }, (_event, filename) => {
      if (!filename) return;
      const normalized = filename.replace(/\\/g, '/');
      if (
        normalized === 'out' ||
        normalized.startsWith('out/') ||
        normalized.startsWith('node_modules/')
      ) {
        return;
      }
      scheduleRebuild(`portfolio/${normalized}`);
    })
  );
  watchers.push(
    watch(join(rootDir, 'packages/design'), { recursive: true }, (_, filename) => {
      if (filename && !filename.startsWith('node_modules/')) scheduleRebuild('design/' + filename);
    })
  );
  watchers.push(
    watch(blogPostsDir, { recursive: true }, (_event, filename) => {
      if (!filename || !filename.endsWith('.mdx')) return;
      scheduleRebuild(`blog/posts/${filename}`);
    })
  );
} catch (error) {
  console.warn('[dev] file watch unavailable:', error.message);
}

const server = Bun.serve({
  port,
  async fetch(request, srv) {
    const url = new URL(request.url);

    if (url.pathname === '/__portfolio_hmr') {
      let streamController;
      const stream = new ReadableStream({
        start(controller) {
          streamController = controller;
          sseClients.add(controller);
          controller.enqueue(new TextEncoder().encode(': connected\n\n'));
        },
        cancel() {
          sseClients.delete(streamController);
        },
      });
      return new Response(stream, {
        headers: {
          'content-type': 'text/event-stream',
          'cache-control': 'no-cache',
          connection: 'keep-alive',
        },
      });
    }

    if (
      !portfolioOnly &&
      request.headers.get('upgrade')?.toLowerCase() === 'websocket'
    ) {
      const upgraded = srv.upgrade(request, {
        data: { targetUrl: `ws://127.0.0.1:${blogPort}${url.pathname}${url.search}` },
      });
      if (upgraded) return undefined;
      return new Response('WebSocket upgrade failed', { status: 400 });
    }

    if (isPortfolioPath(url.pathname)) {
      return servePortfolio(url.pathname);
    }

    if (portfolioOnly) {
      return new Response(
        'Portfolio-only mode. Run `bun run dev` at the repository root to include /blog.',
        { status: 404, headers: { 'content-type': 'text/plain; charset=utf-8' } }
      );
    }

    return proxyToBlog(request, url);
  },
  websocket: {
    open(ws) {
      const pending = [];
      const upstream = new WebSocket(ws.data.targetUrl);
      ws.data.upstream = upstream;
      ws.data.pending = pending;

      upstream.addEventListener('open', () => {
        for (const message of pending) {
          upstream.send(message);
        }
        pending.length = 0;
      });
      upstream.addEventListener('message', (event) => {
        try {
          ws.send(event.data);
        } catch {}
      });
      upstream.addEventListener('close', () => {
        try {
          ws.close();
        } catch {}
      });
      upstream.addEventListener('error', () => {
        try {
          ws.close();
        } catch {}
      });
    },
    message(ws, message) {
      const upstream = ws.data.upstream;
      if (!upstream) return;
      if (upstream.readyState === WebSocket.OPEN) {
        upstream.send(message);
      } else {
        ws.data.pending.push(message);
      }
    },
    close(ws) {
      try {
        ws.data.upstream?.close();
      } catch {}
    },
  },
});

console.log(
  portfolioOnly
    ? `[dev] Portfolio ready at http://localhost:${server.port}/`
    : `[dev] Monorepo ready at http://localhost:${server.port}/ (Portfolio: /, Blog: /blog/, Next upstream: :${blogPort})`
);

function shutdown() {
  for (const watcher of watchers) {
    watcher.close();
  }
  server.stop(true);
  if (blogProc) {
    blogProc.kill();
  }
  process.exit(0);
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
