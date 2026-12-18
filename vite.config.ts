import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

const PROJECT_ROOT = path.dirname(fileURLToPath(import.meta.url));

function parseSimpleFrontmatter(raw: string): { data: Record<string, string>; body: string } {
  const m = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!m) return { data: {}, body: raw };
  const data: Record<string, string> = {};
  for (const line of m[1].split(/\r?\n/)) {
    const idx = line.indexOf(':');
    if (idx > 0 && !/^\s+-/.test(line)) {
      const k = line.slice(0, idx).trim();
      const v = line.slice(idx + 1).trim().replace(/^['"]|['"]$/g, '');
      data[k] = v;
    }
  }
  return { data, body: m[2] };
}

// Keep the authored shelf intact. Only readers of the library or search need the notes.
function shelfCatalog(): Plugin {
  let production = false;
  let devUrl = '';
  let devNotes = '';
  return {
    name: 'yujok-shelf-catalog',
    enforce: 'pre',
    configResolved(config) { production = config.command === 'build'; },
    load(id) {
      if (!id.endsWith('/weread/shelf.json?catalog')) return;
      const file = id.split('?')[0];
      this.addWatchFile(file);
      const { notes = [], ...catalog } = JSON.parse(fs.readFileSync(file, 'utf8'));
      const source = JSON.stringify(notes);
      const hash = createHash('sha256').update(source).digest('hex').slice(0, 12);
      const fileName = `assets/highlights-${hash}.json`;
      if (production) this.emitFile({ type: 'asset', fileName, source });
      else { devUrl = `/${fileName}`; devNotes = source; }
      return JSON.stringify({ ...catalog, notesUrl: `/${fileName}`, publishedNoteCount: notes.length });
    },
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        if (!devUrl || req.url !== devUrl) return next();
        res.setHeader('Content-Type', 'application/json; charset=utf-8');
        res.end(devNotes);
      });
    },
  };
}

function blogFeedsAndBangumiPlugin(): Plugin {
  const middleware = async (req: IncomingMessage, res: ServerResponse, next: () => void) => {
    if (req.url === '/__bgm_live' && req.method === 'GET') {
      try {
        const items: unknown[] = [];
        for (const subjectType of [2, 4]) {
          const r = await fetch(
            `https://api.bgm.tv/v0/users/yujok/collections?subject_type=${subjectType}&limit=50&offset=0`,
            { headers: { 'User-Agent': 'yujok-blog/2.0 (https://www.yujok.com)' } }
          );
          if (r.ok) {
            const j = (await r.json()) as { data?: unknown[] };
            if (Array.isArray(j.data)) items.push(...j.data);
          }
        }
        res.statusCode = 200;
        res.setHeader('Content-Type', 'application/json; charset=utf-8');
        res.end(JSON.stringify({ updatedAt: new Date().toISOString(), items }));
      } catch (err) {
        res.statusCode = 502;
        res.setHeader('Content-Type', 'application/json; charset=utf-8');
        res.end(JSON.stringify({ error: err instanceof Error ? err.message : 'Bangumi fetch error' }));
      }
      return;
    }
    next();
  };

  return {
    name: 'yujok-blog-feeds',
    configureServer(server) {
      server.middlewares.use(middleware);
    },
    configurePreviewServer(server) {
      server.middlewares.use(middleware);
    },
    closeBundle() {
      const distDir = path.join(PROJECT_ROOT, 'dist');
      if (!fs.existsSync(distDir)) return;

      const postDir = path.join(PROJECT_ROOT, 'src/content/posts');
      const thoughtDir = path.join(PROJECT_ROOT, 'src/content/thoughts');
      const items: { title: string; link: string; date: string; desc: string; kind: string }[] = [];

      const scanDir = (dir: string, prefix: string, kind: string) => {
        if (!fs.existsSync(dir)) return;
        for (const f of fs.readdirSync(dir)) {
          if (!f.endsWith('.md')) continue;
          const raw = fs.readFileSync(path.join(dir, f), 'utf8');
          const { data, body } = parseSimpleFrontmatter(raw);
          if (data.draft === 'true') continue;
          const slug = f.replace(/\.md$/i, '');
          items.push({
            title: data.title || slug,
            link: `https://www.yujok.com/${prefix}/${slug}`,
            date: data.published || '2026-06-01',
            desc: data.description || body.replace(/\s+/g, ' ').trim().slice(0, 140),
            kind,
          });
        }
      };

      scanDir(postDir, 'posts', 'post');
      scanDir(thoughtDir, 'thoughts', 'thought');
      items.sort((a, b) => b.date.localeCompare(a.date));

      const rss = `<?xml version="1.0" encoding="UTF-8" ?>
<rss version="2.0">
<channel>
  <title>yujok</title>
  <link>https://www.yujok.com/</link>
  <description>yujok 的数字花园：技术随笔、偶得与读书档案</description>
  ${items
    .map(
      (it) => `<item>
    <title><![CDATA[${it.title}]]></title>
    <link>${it.link}</link>
    <pubDate>${new Date(it.date).toUTCString()}</pubDate>
    <description><![CDATA[${it.desc}]]></description>
  </item>`
    )
    .join('\n  ')}
</channel>
</rss>`;

      fs.writeFileSync(path.join(distDir, 'rss.xml'), rss, 'utf8');
      fs.writeFileSync(
        path.join(distDir, 'robots.txt'),
        'User-agent: *\nAllow: /\nSitemap: https://www.yujok.com/rss.xml\n',
        'utf8'
      );
      fs.writeFileSync(path.join(distDir, 'search-index.json'), JSON.stringify(items, null, 2), 'utf8');
    },
  };
}

export default defineConfig({
  root: PROJECT_ROOT,
  base: '/',
  plugins: [react(), shelfCatalog(), blogFeedsAndBangumiPlugin()],
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('/node_modules/katex/')) return 'katex';
          if (/\/node_modules\/(react|react-dom|react-router|scheduler)\//.test(id)) return 'react';
          if (id.includes('/weread/shelf.json?catalog')) return 'shelf';
        },
      },
    },
  },
});
