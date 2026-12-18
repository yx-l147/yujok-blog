import { Link } from '../components/layout/motion';

export function NotFoundPage() {
  return (
    <div style={{ padding: '72px 0', textAlign: 'center' }}>
      <div className="eyebrow" style={{ justifyContent: 'center', marginBottom: 12 }}>404 · Coordinate Not Found</div>
      <h1 className="display-title">此处尚无文字或藏书</h1>
      <p className="lead" style={{ margin: '0 auto 28px', fontFamily: 'var(--font-serif-cn)' }}>
        你可以返回首页原点，或按 Cmd/Ctrl + K 检索站内博文与藏书。
      </p>
      <Link to="/" className="ghost-link">返回首页 →</Link>
    </div>
  );
}
