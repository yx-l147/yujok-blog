import { marked } from 'marked';
import katex from 'katex';

export interface ParsedMarkdownDoc {
  data: Record<string, unknown>;
  body: string;
  html: string;
  excerpt: string;
  wordCount: number;
  readMinutes: number;
  toc: { id: string; text: string; depth: number }[];
}

function parseScalar(raw: string): unknown {
  const v = raw.trim();
  if (!v || v === "''" || v === '""') return '';
  if (v === 'true') return true;
  if (v === 'false') return false;
  if (/^-?\d+(\.\d+)?$/.test(v)) return Number(v);
  if (v.startsWith('[') && v.endsWith(']')) {
    const inner = v.slice(1, -1).trim();
    if (!inner) return [];
    return inner
      .split(',')
      .map((item) => item.trim().replace(/^['"]|['"]$/g, ''))
      .filter(Boolean);
  }
  return v.replace(/^['"]|['"]$/g, '');
}

/** Lightweight YAML frontmatter parser supporting scalars, arrays, and nested quote lists */
export function parseFrontmatter(raw: string): { data: Record<string, unknown>; body: string } {
  const m = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!m) return { data: {}, body: raw };

  const lines = m[1].split(/\r?\n/);
  const data: Record<string, unknown> = {};
  let currentListKey: string | null = null;
  let currentObj: Record<string, unknown> | null = null;

  for (const line of lines) {
    if (!line.trim() || line.trim().startsWith('#')) continue;

    // Nested object list item: `  - text: "..."` or `  - "item"`
    const listMatch = line.match(/^\s*-\s+(.*)$/);
    if (listMatch && currentListKey) {
      const rest = listMatch[1].trim();
      const kv = rest.match(/^([A-Za-z0-9_]+)\s*:\s*(.*)$/);
      const arr = Array.isArray(data[currentListKey]) ? (data[currentListKey] as unknown[]) : [];
      if (kv) {
        currentObj = { [kv[1]]: parseScalar(kv[2]) };
        arr.push(currentObj);
      } else {
        currentObj = null;
        arr.push(parseScalar(rest));
      }
      data[currentListKey] = arr;
      continue;
    }

    // Nested object continuation: `    chapter: "..."`
    const subKv = line.match(/^\s{2,}([A-Za-z0-9_]+)\s*:\s*(.*)$/);
    if (subKv && currentObj && currentListKey) {
      currentObj[subKv[1]] = parseScalar(subKv[2]);
      continue;
    }

    // Top-level key: value
    const topKv = line.match(/^([A-Za-z0-9_-]+)\s*:\s*(.*)$/);
    if (topKv) {
      currentObj = null;
      const key = topKv[1];
      const val = topKv[2].trim();
      if (!val) {
        currentListKey = key;
        data[key] = [];
      } else {
        currentListKey = null;
        data[key] = parseScalar(val);
      }
    }
  }

  return { data, body: m[2].trim() };
}

function renderLatexExpressions(markdown: string): string {
  // Display math $$...$$
  let out = markdown.replace(/\$\$([\s\S]+?)\$\$/g, (_, tex: string) => {
    try {
      return `\n<div class="math-block">${katex.renderToString(tex.trim(), {
        displayMode: true,
        throwOnError: false,
      })}</div>\n`;
    } catch {
      return `$$${tex}$$`;
    }
  });
  // Inline math $...$ (avoid currency like $10)
  out = out.replace(/(?<!\\)\$([^\n$]+?)\$/g, (full, tex: string) => {
    if (/^\d/.test(tex.trim()) && !/[=\\^_{}+*/]/.test(tex)) return full;
    try {
      return katex.renderToString(tex.trim(), {
        displayMode: false,
        throwOnError: false,
      });
    } catch {
      return full;
    }
  });
  return out;
}

export function renderMarkdownDocument(raw: string): ParsedMarkdownDoc {
  const { data, body } = parseFrontmatter(raw);
  const toc: { id: string; text: string; depth: number }[] = [];

  const withMath = renderLatexExpressions(body);
  const renderer = new marked.Renderer();
  let headingCounter = 0;

  renderer.heading = ({ tokens, depth }) => {
    const text = renderer.parser.parseInline(tokens);
    const plain = text.replace(/<[^>]+>/g, '').trim();
    const id = `h-${++headingCounter}-${plain.toLowerCase().replace(/[^\w\u4e00-\u9fff]+/g, '-').replace(/^-|-$/g, '')}`;
    if (depth <= 3) toc.push({ id, text: plain, depth });
    return `<h${depth} id="${id}">${text}</h${depth}>`;
  };

  const html = marked.parse(withMath, { renderer, async: false, gfm: true, breaks: true }) as string;
  const plainText = body
    .replace(/```[\s\S]*?```/g, '')
    .replace(/[#>*`[\]()!]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  const cjkChars = (plainText.match(/[\u4e00-\u9fff]/g) ?? []).length;
  const latinWords = plainText.replace(/[\u4e00-\u9fff]/g, ' ').trim().split(/\s+/).filter(Boolean).length;
  const wordCount = cjkChars + latinWords;
  const readMinutes = Math.max(1, Math.ceil(wordCount / 360));

  return {
    data,
    body,
    html,
    excerpt: plainText.slice(0, 150) + (plainText.length > 150 ? '…' : ''),
    wordCount,
    readMinutes,
    toc,
  };
}
