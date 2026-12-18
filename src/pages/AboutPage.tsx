import { siteConfig } from '../config';
import { aboutDoc, publishedNoteCount, bookReviews, books, posts, thoughts, totalWrittenWords } from '../data/contentIndex';
import { WalineSection } from '../components/ui/WalineSection';

export function AboutPage() {
  return (
    <div style={{ maxWidth: 740, margin: '0 auto' }}>
      <header className="editorial-head" style={{ alignItems: 'center' }}>
        <div style={{ display: 'flex', gap: 22, alignItems: 'center', flexWrap: 'wrap' }}>
          <img
            src={siteConfig.author.avatar}
            alt={siteConfig.author.name}
            style={{ width: 84, height: 84, objectFit: 'cover', border: '1px solid var(--line-strong)', borderRadius: 2 }}
          />
          <div>
            <h1 className="display-title" style={{ marginBottom: 6 }}>{siteConfig.author.name}</h1>
            <p className="lead" style={{ fontFamily: 'var(--font-serif-cn)' }}>{siteConfig.author.bio} · {siteConfig.author.role}</p>
          </div>
        </div>
      </header>

      <article
        className="prose-body prose-literary"
        style={{ fontFamily: 'var(--font-serif-cn)', fontSize: 16.5, lineHeight: 1.98 }}
        dangerouslySetInnerHTML={{ __html: aboutDoc.html }}
      />

      <div className="editorial-divider">· · ·</div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: 32,
          paddingBottom: 24,
        }}
      >
        <div>
          <div className="eyebrow" style={{ fontSize: 13.5, marginBottom: 10 }}>站内坐标</div>
          <div style={{ fontSize: 14, color: 'var(--ink-2)', lineHeight: 1.9 }}>
            博文 {posts.length} 篇 · 偶得 {thoughts.length} 篇 · 总计 {totalWrittenWords.toLocaleString()} 字
            <br />
            书评 {bookReviews.length} 篇 · 藏书 {books.length} 册 · 划线 {publishedNoteCount.toLocaleString()} 条
          </div>
        </div>

        <div>
          <div className="eyebrow" style={{ fontSize: 13.5, marginBottom: 10 }}>外部联络与订阅</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 7, fontSize: 14 }}>
            {siteConfig.links.map((lk) => (
              <a key={lk.label} href={lk.url} target="_blank" rel="noreferrer" style={{ color: 'var(--ink)' }}>
                {lk.label} <span className="mono-num" style={{ color: 'var(--ink-3)', marginLeft: 6 }}>{lk.handle ?? ''} ↗</span>
              </a>
            ))}
            <a href="/rss.xml" style={{ color: 'var(--ochre)' }}>RSS Feed ↗</a>
          </div>
        </div>
      </div>

      <WalineSection
        threadPath="/about/"
        title="留言簿"
        subtitle="路过此地、同行交流，或留下一句话。"
      />
    </div>
  );
}
