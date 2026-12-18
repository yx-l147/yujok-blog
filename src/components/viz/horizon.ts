import { GOLDEN_PHI, createSeededRng, weierstrassMandelbrot } from '../../features/math/fractalHarmonics';
import { partialWeights, type FractalTimbreDim } from '../../features/audio/chamberEngine';
import type { octave } from '../../features/audio/octave';

const TAU = 2 * Math.PI;
const unit = (x: number) => Math.min(1, Math.max(0, x));
const smooth = (x: number) => x * x * (3 - 2 * x);
type RGB = [number, number, number];

// Interpolated value noise for the fine displacement of the snow gullies.
function texture() {
  const random = createSeededRng(0x749b);
  const values = Float32Array.from({ length: 65536 }, () => random() - 0.5);
  return (x: number, y: number) => {
    const i = Math.floor(x),
      j = Math.floor(y);
    const u = smooth(x - i),
      v = smooth(y - j);
    const a = (j & 255) << 8,
      b = ((j + 1) & 255) << 8;
    const l = i & 255,
      r = (i + 1) & 255;
    return (
      (1 - v) * (values[a + l] * (1 - u) + values[a + r] * u) +
      v * (values[b + l] * (1 - u) + values[b + r] * u)
    );
  };
}

const noise = texture();

function glow(ctx: CanvasRenderingContext2D, x: number, y: number, radius: number, color: string) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, radius);
  for (const f of [0, 0.08, 0.2, 0.38, 0.65, 1])
    g.addColorStop(f, 'rgba(' + color + ',' + (1 - f) ** 3 + ')');
  ctx.fillStyle = g;
  ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
}

function disc(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, color: string) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  ctx.fill();
}

function heavens(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  day: boolean,
  dim: FractalTimbreDim
) {
  const random = createSeededRng(0x4a9e2b);
  const gradient = ctx.createLinearGradient(0, 0, 0, h);
  const tones = day
    ? ['#f5f3ec', '#f1efe6', '#dfE6e4', '#f4e7d2', '#ffe3bd']
    : ['#060911', '#0b1426', '#1b344f', '#4f6480', '#c68c7f'];
  tones.forEach((color, i) => gradient.addColorStop([0, 0.21, 0.44, 0.61, 0.74][i], color));
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, w, h);

  const compact = w < 680;
  const x = w * (compact ? 0.29 : 0.347),
    y = h * (day ? 0.415 : 0.265);
  const radius = h * (day ? 0.033 : 0.026);
  ctx.save();
  ctx.translate(x, 0.705 * h);
  ctx.scale((w / h) * 1.3, 1);
  ctx.globalAlpha = day ? 0.82 : 0.73;
  glow(ctx, 0, 0, 0.46 * h, day ? '255,242,205' : '255,169,129');
  ctx.restore();

  if (!day) {
    // The six bands share their populations with the strings' six partials.
    const weights = partialWeights(dim);
    const n = Math.min(16200, w * h * 0.023);
    weights.forEach((weight, k) => {
      for (let i = 0; i < n * weight; i++) {
        const u = random();
        const axis = 0.92 - 1.06 * u + 0.085 * weierstrassMandelbrot(u * 1.25, dim, GOLDEN_PHI, 6, 4);
        const v = axis + (random() - random()) * (0.44 - 0.055 * k);
        if (v < 0 || v > 0.68) continue;
        const grain = 0.58 + noise(u * 19, v * 9) + 0.68 * noise(u * 57, v * 24);
        ctx.globalAlpha =
          unit(v * 5) * unit((0.68 - v) * 5) * unit(grain) * (0.06 + 0.39 * random() ** 3);
        ctx.fillStyle = k < 4 ? '#adcef9' : '#ffe3b5';
        const r = 0.32 + random() * 0.65;
        ctx.fillRect(u * w, v * h, r, r);
      }
    });
    for (let i = 0; i < (w * h) / 540; i++) {
      const u = random(),
        v = random() * 0.68;
      const flux = random() ** 6;
      const color = random() < 0.29 ? '253,217,164' : '210,232,255';
      ctx.globalAlpha = (0.22 + flux * 0.76) * unit(v * 7) * unit((0.7 - v) * 4);
      if (flux > 0.91) glow(ctx, u * w, v * h, 5, color);
      disc(ctx, u * w, v * h, 0.29 + 0.61 * flux, 'rgb(' + color + ')');
    }
  }
  ctx.globalAlpha = day ? 0.65 : 0.18;
  glow(ctx, x, y, radius * 6, day ? '255,231,178' : '255,222,163');
  ctx.globalAlpha = 1;
  if (day) {
    const sun = ctx.createLinearGradient(x, y - radius, x, y + radius);
    sun.addColorStop(0, '#cc7959');
    sun.addColorStop(1, '#f3b38c');
    ctx.fillStyle = sun;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, TAU);
    ctx.fill();
  } else {
    // Two intersecting discs give a fine, tilted crescent.
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(-0.68);
    // The dark limb remains transparent to preserve the sky gradient.
    const a = Math.acos(0.16);
    ctx.beginPath();
    ctx.arc(0, 0, radius, a, TAU - a);
    ctx.arc(0.32 * radius, 0, radius, Math.PI + a, Math.PI - a, true);
    ctx.fillStyle = '#ffe6b9';
    ctx.fill();
    ctx.restore();
  }
}

// Five height profiles. The dominant crest and the low pass sit at different
// depths. Near foothills obscure the lower slopes of the more distant ranges.
function pigments(day: boolean) {
  const dark: RGB[] = day
    ? [
        [168, 181, 181],
        [110, 141, 151],
        [54, 93, 114],
        [44, 81, 96],
        [22, 53, 67],
      ]
    : [
        [92, 106, 137],
        [57, 77, 110],
        [22, 44, 78],
        [13, 29, 50],
        [6, 15, 29],
      ];
  const snow: RGB[] = day
    ? [
        [255, 251, 238],
        [255, 250, 231],
        [255, 250, 234],
        [182, 203, 206],
        [95, 143, 158],
      ]
    : [
        [243, 186, 158],
        [252, 201, 167],
        [231, 220, 211],
        [127, 161, 184],
        [66, 98, 134],
      ];
  const haze: RGB = day ? [245, 243, 236] : [89, 108, 132];
  return { dark, snow, haze };
}

function mountains(w: number, h: number, dim: FractalTimbreDim) {
  const random = createSeededRng(0x29dd76);

  const aspect = Math.min(w / h, 2.68);
  const rim = new Float32Array(w);
  rim.fill(h);
  const scale = 0.79 + 0.21 * smooth(unit((w / h - 1.25) / 0.98));
  const base = (h * 0.24) | 0;
  const plate = (day: boolean) => ({
    ...pigments(day),
    far: new ImageData(w, h - base),
    near: new ImageData(w, h - base),
  });
  const sun = plate(true),
    moon = plate(false);
  const seed = [1, 13, 20, 8, 32];
  // Traverse front to back so every visible pixel is shaded only once.
  const stop = new Int32Array(w).fill(h);
  for (let k = 4; k >= 0; k--) {
    const surface = k > 2 ? 'near' : 'far';
    const pale = sun[surface].data,
      blue = moon[surface].data;
    const profile = new Float32Array(w);
    const peak = (x: number, c: number, width: number) => Math.max(0, 1 - Math.abs(x - c) / width);
    for (let i = 0; i < w; i++) {
      const u = i / w;
      const rock = weierstrassMandelbrot(u * aspect * (0.93 + 0.13 * k), dim, GOLDEN_PHI, 13, seed[k]);
      let mass = 0;
      if (k === 0) mass = 0.057 + 0.06 * peak(u, 0.497, 0.18) + 0.018 * peak(u, 0.32, 0.12);
      if (k === 1)
        mass =
          0.053 +
          0.118 * peak(u, 0.155, 0.2) +
          0.11 * peak(u, 0.558, 0.185) +
          0.11 * peak(u, 0.033, 0.24);
      if (k === 2)
        mass =
          0.049 +
          Math.max(
            0.392 * peak(u, 0.737, 0.235),
            0.253 * peak(u, 0.878, 0.215),
            0.233 * peak(u, 0.644, 0.182),
            0.23 * peak(u, 0.003, 0.29),
            0.091 * peak(u, 0.178, 0.185)
          );
      if (k === 3) mass = 0.06 + 0.222 * Math.abs(2 * u - 0.91) ** 1.5 + 0.041 * peak(u, 0.205, 0.19);
      if (k === 4) mass = 0.065 + 0.216 * Math.abs(2 * u - 1.05) ** 1.6 + 0.038 * peak(u, 0.915, 0.24);
      const height = (0.783 + k * 0.041 - scale * (mass + rock * (0.049 + 0.18 * mass))) * h;
      profile[i] = Math.max(base, height);
      rim[i] = Math.min(rim[i], profile[i]);
    }
    const morningRock = sun.dark[k],
      morningSnow = sun.snow[k];
    const nightRock = moon.dark[k],
      nightSnow = moon.snow[k];
    const principal = k === 2;
    const top = [0.67, 0.595, 0.445, 0.66, 0.74][k] + (1 - scale) * 0.29;
    for (let i = 0; i < w; i++) {
      const start = Math.floor(profile[i]);
      const u = i / h;
      const drift = i / w < 0.38 ? 0.68 : -0.78 + 0.29 * noise(u * 6, k);
      const end = stop[i];
      stop[i] = Math.min(end, start);
      for (let j = start; j < end; j++) {
        const idx = ((j - base) * w + i) * 4;
        const v = j / h;
        const depth = (j - start) / h;
        const fog = smooth(unit((v - top) / (principal ? 0.44 : 0.29)));
        let light = 0;
        if (fog < 1 && depth < 0.34) {
          const shift =
            noise(u * 24, v * 17) * 0.03 +
            noise(u * 90, v * 70) * 0.009 +
            noise(u * 280, v * 212) * 0.004 +
            noise(u * 8, v * 11) * 0.046 * unit(depth * 10);
          const a = i - (depth * drift + shift * unit(depth * 85)) * h;
          const m = Math.max(1, Math.min(w - 2, Math.floor(a)));
          const span = Math.max(2, Math.round(h * 0.017));
          const slope =
            (profile[Math.min(w - 1, m + span)] - profile[Math.max(0, m - span)]) / (2 * span);
          const face = (profile[m + 1] - profile[m - 1]) * 0.5;
          const fleck = noise(u * 151, v * 94) + random() * 0.44;
          const tone = unit(0.31 - slope * 0.92 - face * 0.23 + fleck * 0.33);
          const cap = unit((top + 0.185 - v - 0.48 * depth + shift * 2 + fleck * 0.038) * 13);
          light = (tone * 0.31 + cap * (0.16 + 0.48 * tone)) * (principal ? 1 : k < 2 ? 0.51 : 0.25);
          if (j === start) light = Math.max(light, 0.52);
        }
        const vapour = smooth(
          unit(
            (v - 0.622 - 0.036 * k + 0.03 * noise(3 * u, 42 * v) + 0.013 * noise(11 * u, 95 * v)) / 0.145
          )
        );
        const morningMist = k === 4 ? fog * 0.18 : Math.max(fog * 0.82, vapour * 0.93);
        const nightMist = k === 4 ? fog * 0.18 : Math.max(fog * 0.82, vapour * 0.64);
        const grain = (random() - 0.5) * (principal ? 10 : 5);
        for (let c = 0; c < 3; c++) {
          const face = morningRock[c] + (morningSnow[c] - morningRock[c]) * light;
          const shadow = nightRock[c] + (nightSnow[c] - nightRock[c]) * light;
          pale[idx + c] = face + (sun.haze[c] - face) * morningMist + grain;
          blue[idx + c] = shadow + (moon.haze[c] - shadow) * nightMist + grain;
        }
        pale[idx + 3] = blue[idx + 3] = 255;
      }
    }
  }
  return { rim, sun, moon, base };
}

// A single field of low stratus, advected without repainting the ridges.
function mistPlate(canvas: HTMLCanvasElement) {
  const w = (canvas.width = Math.min(1024, Math.round(canvas.clientWidth * 0.75)));
  const h = (canvas.height = 128);
  const ctx = canvas.getContext('2d')!;
  const sun = ctx.createImageData(w, h),
    moon = ctx.createImageData(w, h);
  for (let i = 0; i < w; i++) {
    const x = i / w;
    const band = 0.52 + noise(x * 6, 0) * 0.29;
    for (let j = 0; j < h; j++) {
      const y = j / h;
      const vapour = noise(x * 8, y * 6) + 0.53 * noise(x * 19, y * 16) + 0.21 * noise(x * 57, y * 36);
      const depth = unit(0.3 + vapour) * Math.exp(-((y - band) ** 2) * 22);
      const k = (j * w + i) * 4;
      sun.data[k] = 255;
      sun.data[k + 1] = 251;
      sun.data[k + 2] = 237;
      sun.data[k + 3] = 131 * depth;
      moon.data[k] = 186;
      moon.data[k + 1] = 200;
      moon.data[k + 2] = 221;
      moon.data[k + 3] = 77 * depth;
    }
  }
  return (day: boolean) => ctx.putImageData(day ? sun : moon, 0, 0);
}

export function paintHorizon(
  sky: HTMLCanvasElement,
  peaks: HTMLCanvasElement,
  front: HTMLCanvasElement,
  mist: HTMLCanvasElement,
  dim: FractalTimbreDim
) {
  const dpr = Math.min(2, devicePixelRatio, Math.sqrt(1400000 / (sky.clientWidth * sky.clientHeight)));
  const w = (sky.width = peaks.width = front.width = Math.max(1, Math.round(sky.clientWidth * dpr)));
  const h = (sky.height = peaks.height = front.height = Math.max(1, Math.round(sky.clientHeight * dpr)));
  const ctx = sky.getContext('2d', { alpha: false })!;
  const { rim, sun, moon, base } = mountains(w, h, dim);
  const showMist = mistPlate(mist);
  const nightSky = document.createElement('canvas');
  nightSky.width = w;
  nightSky.height = h;
  const stars = nightSky.getContext('2d', { alpha: false })!;
  stars.scale(dpr, dpr);
  heavens(stars, w / dpr, h / dpr, false, dim);
  const show = (day: boolean) => {
    ctx.save();
    if (day) {
      ctx.scale(dpr, dpr);
      heavens(ctx, w / dpr, h / dpr, true, dim);
    } else ctx.drawImage(nightSky, 0, 0);
    ctx.restore();
    const plate = day ? sun : moon;
    peaks.getContext('2d')!.putImageData(plate.far, 0, base);
    front.getContext('2d')!.putImageData(plate.near, 0, base);
    showMist(day);
  };
  return { rim, dpr, show };
}

export function playLight(
  canvas: HTMLCanvasElement,
  scene: ReturnType<typeof paintHorizon>,
  note: (typeof octave)[number],
  day: boolean
) {
  const { rim, dpr } = scene;
  const ctx = canvas.getContext('2d')!;
  const w = rim.length;
  const h = Math.round(canvas.clientHeight * dpr);
  if (canvas.width !== w || canvas.height !== h) {
    canvas.width = w;
    canvas.height = h;
  } else ctx.clearRect(0, 0, w, h);
  ctx.globalAlpha = 1;
  const center = 0.04 + 0.92 * note.pitch;
  const y = h * (0.38 - 0.19 * note.pitch + 0.07 * Math.sin(TAU * note.pitch * GOLDEN_PHI));
  const color = day ? '189,94,46' : '255,227,176';
  if (!day) {
    glow(ctx, w * center, y, 14 * dpr, color);
    disc(ctx, w * center, y, 1.65 * dpr, '#fff9d6');
  }
  ctx.fillStyle = 'rgb(' + color + ')';
  for (let i = 0; i < w; i++) {
    const s = i / w;
    const wave = Math.sin(note.p * Math.PI * s) ** 2 + Math.sin(note.q * Math.PI * s) ** 2;
    ctx.globalAlpha = (0.35 + 0.325 * wave) * Math.exp(-(((s - center) * 6) ** 2));
    const ledge = Math.max(rim[i], rim[Math.max(0, i - 1)]);
    const top = Math.min(rim[i], rim[Math.max(0, i - 1)]);
    ctx.fillRect(i, top, 1, ledge - top + 1.2 * dpr);
  }
  ctx.globalAlpha = day ? 0.21 : 0.4;
  glow(ctx, w * center, rim[Math.min(w - 1, Math.round(center * w))], h * 0.32, color);
}
