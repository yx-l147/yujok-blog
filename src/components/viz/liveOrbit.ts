import { GOLDEN_PHI, createSeededRng } from '../../features/math/fractalHarmonics';
import { chamberEngine, partialWeights, type FractalTimbreDim } from '../../features/audio/chamberEngine';
import type { FieldPointer } from './Overture';

// A stable bank of samples gives the folds a continuous trajectory even
// when neighbouring orbits diverge. Each vertex is one Clifford iterate.
const orbitVertex = `#version 300 es
precision highp float;
layout(location=0) in vec3 samplePoint;
layout(location=1) in vec2 scatter;
uniform vec4 coefficients;
uniform vec2 projection;
uniform float radius;
out float pigment;
void main() {
  vec2 z = samplePoint.xy;
  float k = samplePoint.z;
  vec2 ab = vec2(-1.4, 1.6) + k * vec2(.012, -.009);
  float depth = 0.;
  for (int j=1; j<=4; j++) {
    vec4 delta = coefficients * (float(j)*float(j)/16.);
    vec2 f = ab + delta.xy;
    if (j==4) {
      depth = z.x - .33;
      pigment = .5+.5*sin(dot(z,vec2(1.42,-1.68))+1.7*k);
    }
    z = sin(f*z.yx) + (vec2(1.,.7)+delta.zw)*cos(f*z);
  }
  float x = (z.x-.33)*cos(projection.y) + depth*sin(projection.y)*.82;
  vec2 uv = vec2(.52,.49) + mat2(.221,-.063,.046,.222) * vec2(x,z.y);
  uv += projection.x * vec2(.047*z.y,-.057*x);
  // Smooth shoulders keep the moving caustic within the same print margins.
  vec2 edge = max(abs(uv-.5)-.36,0.);
  uv -= sign(uv-.5)*(edge-.106*tanh(edge/.106));
  uv += scatter;
  gl_Position = vec4(2.*uv.x-1.,1.-2.*uv.y,0.,1.);
  gl_PointSize = 2.*radius;

}`;

const orbitFragment = `#version 300 es
precision highp float;
in float pigment;
out vec4 result;
void main() {
  vec2 d = 1.-abs(2.*gl_PointCoord-1.);
  result = vec4(1.,pigment,0.,0.)*d.x*d.y;
}`;

const plateVertex = `#version 300 es
out vec2 uv;
void main(){
  uv = vec2(gl_VertexID == 1 ? 2. : 0., gl_VertexID == 2 ? 2. : 0.);
  gl_Position = vec4(2.*uv-1.,0.,1.);
}`;

const plateFragment = `#version 300 es
precision highp float;
in vec2 uv;
uniform highp sampler2D plate;
uniform bool day;
uniform float gain;
out vec4 result;
void main() {
  vec2 ink = texture(plate,uv).rg;
  if(ink.x<.001){result=vec4(0.);return;}
  float f = ink.y/ink.x;
  float brightness = log(1.+gain*ink.x);
  float core = min(1.,brightness/3.);
  vec3 cold = day ? vec3(7.,75.,116.) : vec3(87.,159.,232.);
  vec3 warm = day ? vec3(140.,80.,33.) : vec3(259.,214.,117.);
  vec3 rgb = mix(cold,warm,f) + (day ? vec3(0.) : core*vec3(80.,54.,74.));
  float alpha = 1.-exp(-brightness*(day ? .60 : .71));
  result = vec4(min(rgb/255.,vec3(1.))*alpha,alpha);
}`;

function seeds(count: number, dim: FractalTimbreDim) {
  const data = new Float32Array(count * 5);
  const random = createSeededRng(0x4a9e2b);
  const weights = partialWeights(dim);
  let x = .12, y = -.17, start = 0;
  weights.forEach((weight,k) => {
    const end = k === weights.length-1 ? count : start + Math.round(count*weight);
    const a = -1.4 + .012*k, b = 1.6 - .009*k;
    for (let i = start; i < end; i++) {
      const u = Math.sin(a*y) + Math.cos(a*x);
      const v = Math.sin(b*x) + .7*Math.cos(b*y);
      const j = i*5;
      data[j] = x; data[j+1] = y; data[j+2] = k;
      const dust = random()**8;
      data[j+3] = .087*dust*(random()-.5);
      data[j+4] = .19*dust*(random()-.5);
      x = u; y = v;
    }
    start = end;
  });
  return data;
}

function contain(u: number) {
  const edge = Math.max(0,Math.abs(u-.5)-.36);
  return u - Math.sign(u-.5)*(edge-.106*Math.tanh(edge/.106));
}

// Same four iterates without a GPU. Keep the working buffers between frames.
export function softwarePlate(canvas: HTMLCanvasElement, dim: FractalTimbreDim, still = false) {
  const ctx = canvas.getContext('2d')!;
  let w: number, h: number, samples: number, data: Float32Array;
  let density: Float32Array, warmth: Float32Array, image: ImageData;
  const resize = () => {
    const area = Math.max(1,canvas.clientWidth*canvas.clientHeight);
    const scale = still ? Math.min(devicePixelRatio,1.5) : Math.min(1,Math.sqrt(135000/area));
    w = canvas.width = Math.max(1,Math.round(canvas.clientWidth*scale));
    h = canvas.height = Math.max(1,Math.round(canvas.clientHeight*scale));
    samples = still ? Math.min(1250000,Math.round(w*h*2.75)) : 58000;
    data = seeds(samples,dim);
    density = new Float32Array(w*h);
    warmth = new Float32Array(w*h);
    image = ctx.createImageData(w,h);
  };
  resize();
  const draw = (a:number,b:number,c:number,d:number,angle:number,yaw:number) => {
    density.fill(0);
    warmth.fill(0);
    const day = document.documentElement.dataset.theme === 'day';
    const pixels = image.data;
    const ca = Math.cos(yaw), sa = Math.sin(yaw);
    for (let i=0; i<data.length; i+=5) {
      let x=data[i], y=data[i+1], depth=0, heat=0;
      const k=data[i+2];
      for (let j=1; j<=4; j++) {
        const s = j*j/16;
        const u = -1.4+.012*k + a*s, v = 1.6-.009*k + b*s;
        if (j===4) {
          depth=x-.33;
          heat=(1+Math.sin(x*1.42-y*1.68+k*1.7))*.5;
        }
        const next = Math.sin(u*y) + (1+c*s)*Math.cos(u*x);
        y = Math.sin(v*x)+(.7+d*s)*Math.cos(v*y);
        x = next;
      }
      const projected = (x-.33)*ca + depth*sa*.82;
      const px=w*(contain(.52+.221*projected+(.046+.047*angle)*y)+data[i+3]);
      const py=h*(contain(.49+.222*y-(.063+.057*angle)*projected)+data[i+4]);
      const ix = Math.floor(px), iy = Math.floor(py);
      if (ix < 0 || ix >= w-1 || iy < 0 || iy >= h-1) continue;
      // Deposit each sample across its four neighbours to keep fine folds on high-DPI screens.
      for (let j=0; j<2; j++) {
        const i0 = (iy+j)*w+ix;
        const weight = j ? py-iy : 1-(py-iy);
        const left = weight * (1-(px-ix)), right = weight-left;
        density[i0] += left;
        density[i0+1] += right;
        warmth[i0] += left*heat;
        warmth[i0+1] += right*heat;
      }
    }
    for (let i=0; i<density.length; i++) {
      const count = density[i];
      if (!count) { pixels[i*4+3] = 0; continue; }
      const f = warmth[i]/count;
      const brightness = Math.log1p(count * w * h / samples * .76);
      const core = Math.min(1, brightness/3);
      pixels[i*4] = day ? 7+133*f : 87+172*f+core*80;
      pixels[i*4+1] = day ? 75+5*f : 159+55*f+core*54;
      pixels[i*4+2] = day ? 116-83*f : 232-115*f+core*74;
      pixels[i*4+3] = 255 * (1 - Math.exp(-brightness*(day ? .60 : .71)));
    }
    ctx.putImageData(image,0,0);
  };
  return { draw, resize, release: () => {}, surface: canvas };
}

function program(gl: WebGL2RenderingContext, vertex: string, fragment: string) {
  const linked = gl.createProgram()!;
  for (const [type, code] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, code);
    gl.compileShader(shader);
    gl.attachShader(linked, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(linked);
  if (!gl.getProgramParameter(linked, gl.LINK_STATUS)) {
    const message = gl.getProgramInfoLog(linked);
    gl.deleteProgram(linked);
    throw new Error(message ?? 'Cannot link orbit shaders');
  }
  return linked;
}

// Render to a floating-point optical-density plate, then apply the same
// logarithmic pigment curve as the CPU print. No per-frame pixel readback.
function createPlate(canvas: HTMLCanvasElement, dim: FractalTimbreDim) {
  const surface = document.createElement('canvas');
  const gl = surface.getContext('webgl2', {antialias:false, depth:false, failIfMajorPerformanceCaveat:true});
  if (!gl) return;
  const release = () => gl.getExtension('WEBGL_lose_context')?.loseContext();
  try {
    if (!gl.getExtension('EXT_color_buffer_float')) { release(); return; }
    const orbit = program(gl,orbitVertex,orbitFragment);
    const plate = program(gl,plateVertex,plateFragment);
    const geometry = gl.createBuffer();
    const pixels = gl.createTexture();
    const target = gl.createFramebuffer();
    const coeff = gl.getUniformLocation(orbit,'coefficients');
    const projection = gl.getUniformLocation(orbit,'projection');
    const radius = gl.getUniformLocation(orbit,'radius');
    const day = gl.getUniformLocation(plate,'day');
    const gain = gl.getUniformLocation(plate,'gain');
    const ctx = canvas.getContext('2d')!;
    let total = 0;
    const resize = () => {
      const scale = Math.min(devicePixelRatio,1.65,Math.sqrt(760000/(canvas.clientWidth*canvas.clientHeight)));
      const w = Math.max(1,Math.round(canvas.clientWidth*scale));
      const h = Math.max(1,Math.round(canvas.clientHeight*scale));
      if (total && w===surface.width && h===surface.height) return;
      surface.width = canvas.width = w;
      surface.height = canvas.height = h;
      const count = w*h < 230000 ? 230000 : 520000;
      gl.viewport(0,0,w,h);
      gl.bindTexture(gl.TEXTURE_2D,pixels);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RG16F,w,h,0,gl.RG,gl.HALF_FLOAT,null);
      gl.bindFramebuffer(gl.FRAMEBUFFER,target);
      gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,pixels,0);
      if (gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE) throw new Error('No density buffer');
      if (count!==total) {
        gl.bindBuffer(gl.ARRAY_BUFFER,geometry);
        gl.bufferData(gl.ARRAY_BUFFER,seeds(count,dim),gl.STATIC_DRAW);
        gl.enableVertexAttribArray(0);
        gl.vertexAttribPointer(0,3,gl.FLOAT,false,20,0);
        gl.enableVertexAttribArray(1);
        gl.vertexAttribPointer(1,2,gl.FLOAT,false,20,12);
        total=count;
      }
      const r = Math.max(1,Math.sqrt(w*h/total*2.15));
      gl.useProgram(orbit);
      gl.uniform1f(radius,r);
      gl.useProgram(plate);
      gl.uniform1f(gain,.76*w*h/(total*r*r));
    };
    resize();
    const draw = (a:number,b:number,c:number,d:number,angle:number,yaw:number) => {
      gl.bindFramebuffer(gl.FRAMEBUFFER,target);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE,gl.ONE);
      gl.useProgram(orbit);
      gl.uniform4f(coeff,a,b,c,d);
      gl.uniform2f(projection,angle,yaw);
      gl.drawArrays(gl.POINTS,0,total);
      gl.bindFramebuffer(gl.FRAMEBUFFER,null);
      gl.disable(gl.BLEND);
      gl.useProgram(plate);
      gl.uniform1i(day,document.documentElement.dataset.theme==='day'?1:0);
      gl.drawArrays(gl.TRIANGLES,0,3);
      ctx.globalCompositeOperation='copy';
      ctx.drawImage(surface,0,0);
    };
    return { draw, resize, release, surface };
  } catch (error) {
    console.warn('Using the software Clifford renderer',error);
    release();
  }
}

export function liveOrbit(canvas: HTMLCanvasElement, dim: FractalTimbreDim, pointer: FieldPointer,
                          fallback: () => void, onFrame: () => void) {
  const gpu = createPlate(canvas,dim);
  const plate = gpu ?? softwarePlate(canvas,dim);
  const frameTime = 1000/(gpu ? 60 : 24);
  let frame = 0, last = 0, elapsed = 0, visible = true, paused = false;
  let x = 0, y = 0, bend = 0, voice = 0, pitch = 1, age = 10;
  let note = chamberEngine.getState().attackId;
  const unsubscribe = chamberEngine.subscribe(state => {
    if (state.attackId === note) return;
    note = state.attackId;
    const [p,q] = state.activeRatioLabel.split(':').map(Number);
    pitch = p/q;
    age = 0;
  });
  const draw = () => {
    const t = elapsed*.39 + bend*1.6;
    const phi = GOLDEN_PHI;
    plate.draw(
      -.074*Math.sin(t) + .10*x,
      .082*Math.sin(t/phi) - .10*y,
      .102*Math.sin(t*phi) - .10*x + .06*voice,
      .104*Math.sin(t/phi+.35*Math.sin(t)) + .11*y - .075*voice,
      Math.sin(t*.74)*.65 + .56*x - bend,
      .84*Math.sin(t*.82)*Math.sin(t*.61) + .46*x + .72*bend + .15*voice
    );
    onFrame();
  };
  const tick = (now: number) => {
    frame = 0;
    if (!visible || paused || document.hidden) return;
    frame = requestAnimationFrame(tick);
    if (last && now-last < frameTime-1) return;
    const dt = last ? Math.min(.064,(now-last)/1000) : 0;
    last = now;
    elapsed += dt;
    age += dt;
    const follow = 1 - Math.exp(-dt/.23);
    x += ((pointer.active ? pointer.x : 0)-x)*follow;
    y += ((pointer.active ? pointer.y : 0)-y)*follow;
    bend += (Math.min(1,window.scrollY/Math.max(canvas.clientHeight,1))-bend)*follow;
    voice = Math.exp(-age/.51)*Math.sin(2*Math.PI*pitch*age);
    draw();
  };
  const sync = () => {
    cancelAnimationFrame(frame);
    last = 0;
    if (!document.hidden && visible && !paused) frame = requestAnimationFrame(tick);
  };
  const observer = new IntersectionObserver(([entry]) => {visible=entry.isIntersecting;sync();});
  const lost = (event: Event) => {event.preventDefault();fallback();};
  observer.observe(canvas);
  plate.surface.addEventListener('webglcontextlost',lost);
  document.addEventListener('visibilitychange',sync);
  sync();
  return {
    draw,
    resize: () => {plate.resize();draw();},
    pause: (value:boolean) => {paused=value;sync();},
    dispose() {
      observer.disconnect();
      document.removeEventListener('visibilitychange',sync);
      plate.surface.removeEventListener('webglcontextlost',lost);
      unsubscribe();
      cancelAnimationFrame(frame);
      plate.release();
    },
  };
}
