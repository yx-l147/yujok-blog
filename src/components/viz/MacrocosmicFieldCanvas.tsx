import { useEffect, useRef } from 'react';
import { chamberEngine } from '../../features/audio/chamberEngine';
import { hamiltonianFlowVelocity } from '../../features/math/fractalHarmonics';

interface StreamSeed {
  x0: number;
  y0: number;
  hue: 0 | 1 | 2;
  len: number;
}

/**
 * Full-Viewport Architectural Celestial Graticule & Divergence-Free Hamiltonian Phase Field:
 *   - Marginal astronomical declination ticks (00°..90°) & polar almucantar horizon arcs
 *   - 130 symplectic curl-streamlines integrated via Ψ(x,y,t) Weierstrass Hamiltonian (∇·v = 0)
 *   - Zero blur slop: razor-sharp 0.5px–0.8px copperplate hairlines adapting to Night & Day
 */
export function MacrocosmicFieldCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const seeds: StreamSeed[] = Array.from({ length: 132 }, (_, i) => {
      // Golden Halton/Fibonacci distribution biased slightly toward outer architectural wings
      const u = ((i * 0.6180339887) % 1);
      const v = ((i * 0.3819660113 + 0.17) % 1);
      return {
        x0: u,
        y0: v,
        hue: (i % 3) as 0 | 1 | 2,
        len: 14 + (i % 10),
      };
    });

    let width = window.innerWidth;
    let height = window.innerHeight;
    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    let raf = 0;
    let t = 0;

    const render = () => {
      const bins = chamberEngine.sampleFftBins();
      const energy = bins.reduce((a, b) => a + b, 0) / Math.max(1, bins.length);
      t += 0.008 + energy * 0.018;

      const isDay = document.documentElement.dataset.theme === 'day';
      ctx.clearRect(0, 0, width, height);

      const ochre = (a: number) =>
        isDay ? `rgba(135,100,55,${a})` : `rgba(212,184,134,${a})`;
      const cobalt = (a: number) =>
        isDay ? `rgba(41,67,207,${a})` : `rgba(155,178,255,${a})`;
      const jade = (a: number) =>
        isDay ? `rgba(27,127,85,${a})` : `rgba(114,207,165,${a})`;

      // 1. Sweeping Polar Almucantar & Ecliptic Horizon Circles across the Canopy
      const poleX = width * 0.74;
      const poleY = height * 0.28;
      [280, 440, 640, 880, 1180].forEach((r, idx) => {
        ctx.beginPath();
        ctx.arc(poleX, poleY, r, 0, Math.PI * 2);
        ctx.strokeStyle = idx % 2 === 0 ? ochre(0.055) : cobalt(0.045);
        ctx.lineWidth = idx === 1 ? 0.75 : 0.5;
        if (idx % 2 === 1) ctx.setLineDash([3, 6]);
        else ctx.setLineDash([]);
        ctx.stroke();
      });
      ctx.setLineDash([]);

      // Radial Celestial Azimuth Rays from Astrolabe Pole
      for (let i = 0; i < 12; i++) {
        const ang = (i / 12) * Math.PI * 2 + t * 0.015;
        ctx.beginPath();
        ctx.moveTo(poleX + Math.cos(ang) * 230, poleY + Math.sin(ang) * 230);
        ctx.lineTo(poleX + Math.cos(ang) * 1260, poleY + Math.sin(ang) * 1260);
        ctx.strokeStyle = ochre(0.036);
        ctx.lineWidth = 0.45;
        ctx.stroke();
      }

      // 2. Marginal Astronomical Declination & Right-Ascension Rulers (Desktop Wings >= 1260px)
      if (width >= 1260) {
        const leftRail = 22;
        const rightRail = width - 22;
        ctx.beginPath();
        ctx.moveTo(leftRail, 76);
        ctx.lineTo(leftRail, height - 36);
        ctx.moveTo(rightRail, 76);
        ctx.lineTo(rightRail, height - 36);
        ctx.strokeStyle = ochre(0.12);
        ctx.lineWidth = 0.6;
        ctx.stroke();

        ctx.font = '8.5px "JetBrains Mono", monospace';
        ctx.fillStyle = ochre(0.28);
        const tickCount = 36;
        for (let i = 0; i <= tickCount; i++) {
          const y = 84 + ((height - 128) * i) / tickCount;
          const maj = i % 6 === 0;
          const len = maj ? 8 : 4;
          ctx.beginPath();
          ctx.moveTo(leftRail, y);
          ctx.lineTo(leftRail + len, y);
          ctx.moveTo(rightRail, y);
          ctx.lineTo(rightRail - len, y);
          ctx.strokeStyle = maj ? ochre(0.24) : ochre(0.11);
          ctx.lineWidth = maj ? 0.75 : 0.45;
          ctx.stroke();

          if (maj) {
            const deg = 90 - i * 5;
            const label = `${deg >= 0 ? '+' : ''}${String(deg).padStart(2, '0')}°`;
            ctx.textAlign = 'left';
            ctx.fillText(label, leftRail + 11, y + 3);
            ctx.textAlign = 'right';
            ctx.fillText(`RA ${String(i / 2).padStart(2, '0')}h`, rightRail - 11, y + 3);
          }
        }
      }

      // 3. Symplectic Divergence-Free Weierstrass Hamiltonian Streamlines (∇·v === 0)
      for (let s = 0; s < seeds.length; s++) {
        const seed = seeds[s];
        let nx = ((seed.x0 + t * 0.006 * (s % 2 === 0 ? 1 : -1)) % 1 + 1) % 1;
        let ny = seed.y0;

        // Attenuate alpha slightly over central reading column so prose stays pristine
        const centerDist = Math.abs(nx - 0.46);
        const wingFactor = centerDist < 0.26 ? 0.42 : 1.0;
        const baseAlpha = (0.085 + energy * 0.08) * wingFactor;

        ctx.beginPath();
        for (let step = 0; step < seed.len; step++) {
          const px = nx * width;
          const py = ny * height;
          if (step === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);

          const [u, v] = hamiltonianFlowVelocity(nx * 3.2, ny * 2.4, t);
          nx += u * 0.011;
          ny += v * 0.011;
        }
        ctx.strokeStyle =
          seed.hue === 0 ? ochre(baseAlpha * 1.15) : seed.hue === 1 ? cobalt(baseAlpha) : jade(baseAlpha);
        ctx.lineWidth = 0.65;
        ctx.stroke();

        // Delicate 6-fold geometric snow-crystal (致敬「雪花飘散」) on every 8th streamline
        if (s % 8 === 0 && wingFactor > 0.6) {
          const sx = nx * width;
          const sy = ((ny + t * 0.012) % 1) * height;
          const rad = 2.8 + (s % 3) * 0.9;
          ctx.beginPath();
          for (let arm = 0; arm < 3; arm++) {
            const a = (arm * Math.PI) / 3 + t * 0.18;
            ctx.moveTo(sx - Math.cos(a) * rad, sy - Math.sin(a) * rad);
            ctx.lineTo(sx + Math.cos(a) * rad, sy + Math.sin(a) * rad);
          }
          ctx.strokeStyle = ochre(baseAlpha * 1.95);
          ctx.lineWidth = 0.55;
          ctx.stroke();
        } else if (s % 2 === 0) {
          ctx.beginPath();
          ctx.arc(nx * width, ny * height, 1.15, 0, Math.PI * 2);
          ctx.fillStyle = seed.hue === 0 ? ochre(baseAlpha * 2.1) : jade(baseAlpha * 2.0);
          ctx.fill();
        }
      }

      raf = requestAnimationFrame(render);
    };

    raf = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{
        position: 'fixed',
        inset: 0,
        width: '100vw',
        height: '100vh',
        pointerEvents: 'none',
        zIndex: 0,
      }}
    />
  );
}
