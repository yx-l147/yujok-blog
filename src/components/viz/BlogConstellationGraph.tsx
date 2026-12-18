import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  forceCenter,
  forceCollide,
  forceLink,
  forceManyBody,
  forceSimulation,
  type SimulationNodeDatum,
} from 'd3-force';
import { select } from 'd3-selection';
import { zoom, zoomIdentity, zoomTransform, type ZoomBehavior } from 'd3-zoom';
import type { BlogGraphEdge, BlogGraphNode } from '../../types/blog';
import { chamberEngine } from '../../features/audio/chamberEngine';
import {
  computeInteriorPoincareSvgArc,
  computePoincareGeodesic,
  generateFareyChords,
  GOLDEN_PHI,
} from '../../features/math/fractalHarmonics';

interface SimNode extends BlogGraphNode, SimulationNodeDatum {
  x: number;
  y: number;
}

const KIND_COLOR: Record<BlogGraphNode['kind'], string> = {
  post: 'var(--accent-light)',
  thought: 'var(--signal)',
  review: 'var(--ochre)',
  book: 'var(--ink)',
  tag: 'var(--sage)',
};

const KIND_LABEL: Record<BlogGraphNode['kind'], string> = {
  post: '博文',
  thought: '偶得',
  review: '书评',
  book: '藏书',
  tag: '主题',
};

const DISK_CX = 460;
const DISK_CY = 290;
const DISK_R = 268;

export function BlogConstellationGraph({
  nodes,
  edges,
  initialFocusId,
}: {
  nodes: BlogGraphNode[];
  edges: BlogGraphEdge[];
  initialFocusId?: string | null;
}) {
  const [kindFilter, setKindFilter] = useState<'all' | BlogGraphNode['kind']>('all');
  const [projection, setProjection] = useState<'poincare' | 'force'>('poincare');
  const [selectedId, setSelectedId] = useState<string | null>(() =>
    initialFocusId && nodes.some((n) => n.id === initialFocusId)
      ? initialFocusId
      : nodes[0]?.id ?? null
  );
  const [simNodes, setSimNodes] = useState<SimNode[]>([]);

  const svgRef = useRef<SVGSVGElement | null>(null);
  const gRef = useRef<SVGGElement | null>(null);
  const zoomRef = useRef<ZoomBehavior<SVGSVGElement, unknown> | null>(null);
  const fareyGhost = useMemo(() => generateFareyChords(5), []);

  const visibleNodes = useMemo(
    () =>
      kindFilter === 'all'
        ? nodes
        : nodes.filter((n) => n.kind === kindFilter || n.kind === 'tag'),
    [nodes, kindFilter]
  );

  const visibleIds = useMemo(() => new Set(visibleNodes.map((n) => n.id)), [visibleNodes]);
  const visibleEdges = useMemo(
    () => edges.filter((e) => visibleIds.has(e.source) && visibleIds.has(e.target)),
    [edges, visibleIds]
  );

  useEffect(() => {
    if (projection === 'poincare') {
      // Exact Concentric Hyperbolic Shell Layout inside Poincaré Disk |z - z0| < R
      const groups: Record<BlogGraphNode['kind'], BlogGraphNode[]> = {
        post: [],
        review: [],
        thought: [],
        book: [],
        tag: [],
      };
      visibleNodes.forEach((n) => groups[n.kind].push(n));

      const placed: SimNode[] = [];
      const placeRing = (list: BlogGraphNode[], rBase: number, phaseOffset: number) => {
        const count = Math.max(1, list.length);
        list.forEach((n, idx) => {
          const theta = (idx / count) * Math.PI * 2 + phaseOffset;
          const jitterR = rBase + ((idx % 3) - 1) * 9;
          placed.push({
            ...n,
            x: DISK_CX + Math.cos(theta) * jitterR,
            y: DISK_CY + Math.sin(theta) * jitterR,
          });
        });
      };

      placeRing([...groups.post, ...groups.review], 74, -Math.PI / 2);
      placeRing(groups.thought, 126, 0.42);
      placeRing(groups.book, 186, 1 / GOLDEN_PHI);
      placeRing(groups.tag, 240, 0.18);

      setSimNodes(placed);
      return;
    }

    const cloned: SimNode[] = visibleNodes.map((n, idx) => {
      const a = idx * 2.39996;
      const r = 42 + Math.sqrt(idx + 1) * 28;
      return { ...n, x: DISK_CX + Math.cos(a) * r, y: DISK_CY + Math.sin(a) * r };
    });
    const linkCopy = visibleEdges.map((e) => ({ source: e.source, target: e.target }));

    const sim = forceSimulation<SimNode>(cloned)
      .force(
        'link',
        forceLink<SimNode, { source: string; target: string }>(linkCopy)
          .id((d) => d.id)
          .distance(80)
          .strength(0.36)
      )
      .force('charge', forceManyBody().strength(-150))
      .force('center', forceCenter(DISK_CX, DISK_CY))
      .force('collide', forceCollide<SimNode>().radius((d) => 15 + d.weight * 2.8))
      .stop();

    for (let i = 0; i < 180; i++) sim.tick();
    // Clamp inside Poincaré boundary
    cloned.forEach((n) => {
      const dx = n.x - DISK_CX;
      const dy = n.y - DISK_CY;
      const dist = Math.hypot(dx, dy);
      if (dist > DISK_R - 18) {
        const s = (DISK_R - 18) / dist;
        n.x = DISK_CX + dx * s;
        n.y = DISK_CY + dy * s;
      }
    });
    setSimNodes(cloned);
  }, [visibleNodes, visibleEdges, projection]);

  useEffect(() => {
    const svg = svgRef.current;
    const g = gRef.current;
    if (!svg || !g) return;

    const zb = zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.45, 3.6])
      .on('zoom', (ev) => {
        select(g).attr('transform', ev.transform.toString());
      });
    zoomRef.current = zb;
    select(svg).call(zb);
  }, []);

  const nodePosMap = useMemo(() => new Map(simNodes.map((n) => [n.id, n])), [simNodes]);

  const animateTransformTo = (tx: number, ty: number, scale: number, duration = 420) => {
    const svg = svgRef.current;
    const zb = zoomRef.current;
    if (!svg || !zb) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      select(svg).call(zb.transform, zoomIdentity.translate(tx, ty).scale(scale));
      return;
    }
    const startT = zoomTransform(svg);
    const t0 = performance.now();
    const step = (now: number) => {
      const raw = Math.min(1, (now - t0) / duration);
      const ease = 1 - Math.pow(1 - raw, 3);
      const curX = startT.x + (tx - startT.x) * ease;
      const curY = startT.y + (ty - startT.y) * ease;
      const curK = startT.k + (scale - startT.k) * ease;
      select(svg).call(zb.transform, zoomIdentity.translate(curX, curY).scale(curK));
      if (raw < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

  const focusCamera = (nodeId: string, scale = 1.65) => {
    const n = nodePosMap.get(nodeId);
    if (!n) return;
    animateTransformTo(DISK_CX - n.x * scale, DISK_CY - n.y * scale, scale, 420);
  };

  const resetCamera = () => {
    animateTransformTo(0, 0, 1, 380);
  };

  const selectedNode = nodes.find((n) => n.id === selectedId) ?? nodes[0] ?? null;
  const connectedEdges = useMemo(
    () =>
      selectedNode
        ? visibleEdges.filter((e) => e.source === selectedNode.id || e.target === selectedNode.id)
        : [],
    [visibleEdges, selectedNode]
  );

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 14, marginBottom: 18 }}>
        <div className="tab-bar">
          {(['all', 'post', 'thought', 'review', 'book', 'tag'] as const).map((k) => (
            <button
              key={k}
              type="button"
              className={`tab-item ${kindFilter === k ? 'active' : ''}`}
              onClick={() => setKindFilter(k)}
            >
              {k === 'all' ? `全部星辰 (${nodes.length})` : KIND_LABEL[k]}
            </button>
          ))}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <button
            type="button"
            className={`header-tool-btn ${projection === 'poincare' ? 'active' : ''}`}
            onClick={() => {
              setProjection('poincare');
              resetCamera();
            }}
          >
            庞加莱双曲圆盘
          </button>
          <button
            type="button"
            className={`header-tool-btn ${projection === 'force' ? 'active' : ''}`}
            onClick={() => {
              setProjection('force');
              resetCamera();
            }}
          >
            力导天球
          </button>
          <button type="button" className="ghost-link" style={{ fontSize: 12.5 }} onClick={resetCamera}>
            ↺ 归零 (1.0x)
          </button>
        </div>
      </div>

      <div className="atlas-layout">
        <div
          className="constellation-stage moonlit-panel"
          style={{
            position: 'relative',
            border: '1px solid var(--line-strong)',
            background: 'var(--bg-2)',
            borderRadius: 2,
            overflow: 'hidden',
          }}
        >
          <div
            className="mono-num"
            style={{
              position: 'absolute',
              left: 14,
              top: 12,
              zIndex: 2,
              fontSize: 10,
              color: 'var(--ink-3)',
              pointerEvents: 'none',
            }}
          >
            {projection === 'poincare'
              ? 'POINCARÉ HYPERBOLIC DISK · ds² = 4R²|dz|²/(R²-|z|²)² · γ ⊥ ∂D'
              : 'FORCE-EQUILIBRIUM PLANISPHERE · GEODESIC ARCS'}
          </div>

          <svg
            ref={svgRef}
            className="constellation-svg"
            viewBox="148 -22 624 624"
            style={{ position: 'relative', zIndex: 1, width: '100%', height: 'auto', display: 'block', cursor: 'grab' }}
            onClick={(e) => {
              if (e.target === e.currentTarget) resetCamera();
            }}
          >
            <g ref={gRef}>
              {/* Poincaré Horizon ∂D, Ghost Farey F_5 Tessellation & Degree Limb */}
              <g pointerEvents="none">
                {fareyGhost.edges.map(([i, j], eIdx) => {
                  const t1 = fareyGhost.nodes[i].value * Math.PI * 2;
                  const t2 = fareyGhost.nodes[j].value * Math.PI * 2;
                  const geo = computePoincareGeodesic(t1, t2, DISK_CX, DISK_CY, DISK_R);
                  return (
                    <path
                      key={`fg-${eIdx}`}
                      d={geo.svgPath}
                      fill="none"
                      stroke="var(--ochre)"
                      strokeOpacity={0.08}
                      strokeWidth={0.55}
                    />
                  );
                })}
                {[74, 126, 186, 240, DISK_R, DISK_R + 12].map((r, ri) => (
                  <circle
                    key={r}
                    cx={DISK_CX}
                    cy={DISK_CY}
                    r={r}
                    fill="none"
                    stroke="var(--ochre)"
                    strokeOpacity={ri >= 4 ? 0.45 : 0.16}
                    strokeWidth={ri === 4 ? 1.05 : 0.55}
                    strokeDasharray={ri < 4 ? '3 4' : undefined}
                  />
                ))}
                {Array.from({ length: 72 }, (_, i) => {
                  const a = (i / 72) * Math.PI * 2 - Math.PI / 2;
                  const r1 = i % 6 === 0 ? DISK_R - 9 : DISK_R - 4;
                  return (
                    <g key={i}>
                      <line
                        x1={DISK_CX + Math.cos(a) * r1}
                        y1={DISK_CY + Math.sin(a) * r1}
                        x2={DISK_CX + Math.cos(a) * DISK_R}
                        y2={DISK_CY + Math.sin(a) * DISK_R}
                        stroke="var(--ochre)"
                        strokeOpacity={i % 6 === 0 ? 0.6 : 0.22}
                        strokeWidth={i % 6 === 0 ? 0.9 : 0.45}
                      />
                      {i % 6 === 0 && (
                        <text
                          x={DISK_CX + Math.cos(a) * (DISK_R + 6)}
                          y={DISK_CY + Math.sin(a) * (DISK_R + 6)}
                          textAnchor="middle"
                          dominantBaseline="middle"
                          fill="var(--ochre)"
                          fillOpacity={0.62}
                          fontSize={7.5}
                          fontFamily="var(--font-mono)"
                        >
                          {i * 5}°
                        </text>
                      )}
                    </g>
                  );
                })}
                <line x1={DISK_CX - DISK_R} y1={DISK_CY} x2={DISK_CX + DISK_R} y2={DISK_CY} stroke="var(--line-strong)" strokeWidth={0.5} strokeDasharray="3 5" />
                <line x1={DISK_CX} y1={DISK_CY - DISK_R} x2={DISK_CX} y2={DISK_CY + DISK_R} stroke="var(--line-strong)" strokeWidth={0.5} strokeDasharray="3 5" />
              </g>

              {/* Exact Poincaré Hyperbolic Orthogonal Circular Geodesics */}
              {visibleEdges.map((e) => {
                const a = nodePosMap.get(e.source);
                const b = nodePosMap.get(e.target);
                if (!a || !b) return null;
                const active = selectedNode && (e.source === selectedNode.id || e.target === selectedNode.id);
                const dPath = computeInteriorPoincareSvgArc(
                  a.x,
                  a.y,
                  b.x,
                  b.y,
                  DISK_CX,
                  DISK_CY,
                  DISK_R
                );
                return (
                  <path
                    key={e.id}
                    d={dPath}
                    fill="none"
                    stroke={active ? 'var(--ochre)' : 'var(--accent-light)'}
                    strokeOpacity={active ? 0.84 : 0.2}
                    strokeWidth={active ? 1.35 : 0.72}
                  />
                );
              })}

              {simNodes.map((n) => {
                const isSel = selectedNode?.id === n.id;
                const isNeighbor = connectedEdges.some((e) => e.source === n.id || e.target === n.id);
                const c = KIND_COLOR[n.kind];
                return (
                  <g
                    key={n.id}
                    style={{ cursor: 'pointer' }}
                    onClick={(ev) => {
                      ev.stopPropagation();
                      setSelectedId(n.id);
                      focusCamera(n.id, 1.68);
                      const pq: [number, number] =
                        n.kind === 'post' ? [3, 2] : n.kind === 'thought' ? [5, 4] : n.kind === 'review' ? [4, 3] : [9, 8];
                      chamberEngine.playIntervalChime(pq[0], pq[1], 293.66);
                    }}
                  >
                    {isSel && (
                      <>
                        <circle cx={n.x} cy={n.y} r={14} fill="none" stroke="var(--ochre)" strokeWidth={0.9} />
                        <circle cx={n.x} cy={n.y} r={20} fill="none" stroke="var(--ochre)" strokeOpacity={0.4} strokeWidth={0.6} strokeDasharray="2 3" />
                      </>
                    )}
                    {n.kind === 'tag' ? (
                      <rect
                        x={n.x - 4.2}
                        y={n.y - 4.2}
                        width={8.4}
                        height={8.4}
                        transform={`rotate(45 ${n.x} ${n.y})`}
                        fill={isSel ? 'var(--ochre)' : c}
                        stroke="var(--bg)"
                        strokeWidth="1.1"
                      />
                    ) : (
                      <circle
                        cx={n.x}
                        cy={n.y}
                        r={isSel ? 6.5 : 3.2 + n.weight * 1.25}
                        fill={isSel ? 'var(--ochre)' : c}
                        fillOpacity={selectedNode && !isSel && !isNeighbor && kindFilter === 'all' ? 0.4 : 0.95}
                        stroke="var(--bg)"
                        strokeWidth="1.2"
                      />
                    )}
                    {(isSel || isNeighbor || n.kind !== 'book') && (
                      <text
                        x={n.x}
                        y={n.y - 10.5}
                        textAnchor="middle"
                        fill={isSel ? 'var(--ochre)' : 'var(--ink)'}
                        fontSize={isSel ? '12' : '10'}
                        fontFamily="var(--font-serif-cn)"
                      >
                        {n.label.slice(0, 14)}
                      </text>
                    )}
                  </g>
                );
              })}
            </g>
          </svg>
        </div>

        {/* Right Open Marginalia Inspector (Gwern Border-Left Architecture) */}
        {selectedNode && (
          <aside
            style={{
              borderLeft: '1px solid var(--line)',
              paddingLeft: 22,
            }}
          >
            <div className="eyebrow" style={{ color: KIND_COLOR[selectedNode.kind], fontSize: 13.5, marginBottom: 6 }}>
              {KIND_LABEL[selectedNode.kind]} · {selectedNode.meta}
            </div>
            <h3 className="serif-h3" style={{ marginBottom: 10 }}>
              {selectedNode.label}
            </h3>
            <p style={{ margin: '0 0 18px', fontSize: 13.5, color: 'var(--ink-2)', lineHeight: 1.7 }}>
              {selectedNode.subtitle}
            </p>
            <Link to={selectedNode.route} className="ghost-link" style={{ marginBottom: 24 }}>
              展卷阅读 →
            </Link>

            <div className="mono-num" style={{ marginBottom: 10, paddingTop: 18, borderTop: '1px solid var(--line)' }}>
              双曲测地关联节点 ({connectedEdges.length})
            </div>
            <div style={{ display: 'grid', gap: 6 }}>
              {connectedEdges.map((ce) => {
                const otherId = ce.source === selectedNode.id ? ce.target : ce.source;
                const other = nodes.find((x) => x.id === otherId);
                if (!other) return null;
                return (
                  <button
                    key={ce.id}
                    type="button"
                    className="writing-row"
                    style={{ width: '100%', padding: '9px 0', textAlign: 'left' }}
                    onClick={() => {
                      setSelectedId(other.id);
                      focusCamera(other.id, 1.68);
                    }}
                  >
                    <span style={{ fontSize: 13.5 }}>{other.label}</span>
                    <span className="mono-num" style={{ fontSize: 10.5 }}>{ce.relation}</span>
                  </button>
                );
              })}
            </div>
          </aside>
        )}
      </div>
    </div>
  );
}
