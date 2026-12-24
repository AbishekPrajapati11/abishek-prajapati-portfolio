// Hero: steam over the tea poster, cards you can throw around, rotating role, scrolling strip.
import { still, whileVisible, follow, clamp } from '../motion.js?v=44';

const FRAG = `
precision mediump float;
uniform vec2 res; uniform float t; uniform float wind;
float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
  return mix(mix(hash(i), hash(i+vec2(1,0)), f.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), f.x), f.y); }
float fbm(vec2 p){ float v = 0., a = .5; for(int i=0;i<4;i++){ v += a*noise(p); p = p*2.03 + 7.1; a *= .5; } return v; }
void main(){
  vec2 uv = gl_FragCoord.xy / res;
  float h = (uv.y - .40) / .60;            // 0 at the tea, 1 at the top edge
  if (h < 0.) { gl_FragColor = vec4(0.); return; }
  float x = uv.x - .49 - wind * h * h * .45 - sin(t*.5 + h*4.) * .035 * h;
  vec2 q = vec2(x * 5.5, h * 2.6 - t * .32);
  float warp = fbm(q + vec2(0., t * .1));
  float n = fbm(q + vec2(warp * 1.8, warp * .9));
  float width = mix(.15, .24, h);
  float mask = exp(-pow(x / width, 2.) * 1.6) * smoothstep(0., .12, h) * (1. - smoothstep(.45, 1., h));
  float a = smoothstep(.36, .78, n) * mask * .8;
  gl_FragColor = vec4(vec3(1., .965, .92) * a, a);
}`;

// Steam rising from the tea. Moving the pointer blows it sideways.
function initSteam() {
  const canvas = document.getElementById('steam');
  if (still || !canvas) { canvas?.remove(); return; }
  const gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false });
  if (!gl) { canvas.remove(); return; }

  const compile = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
  const prog = gl.createProgram();
  gl.attachShader(prog, compile(gl.VERTEX_SHADER, 'attribute vec2 p; void main(){ gl_Position = vec4(p, 0., 1.); }'));
  gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FRAG));
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { canvas.remove(); return; }
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.bindAttribLocation(prog, 0, 'p');
  gl.vertexAttribPointer(gl.getAttribLocation(prog, 'p'), 2, gl.FLOAT, false, 0, 0);
  const u = (n) => gl.getUniformLocation(prog, n);
  const uT = u('t'), uWind = u('wind');

  // Steam is soft, so a small canvas scaled up looks the same and costs little.
  canvas.width = 404; canvas.height = 316;
  gl.viewport(0, 0, canvas.width, canvas.height);
  gl.uniform2f(u('res'), canvas.width, canvas.height);

  let gust = 0, wind = 0, lastX = null;
  addEventListener('pointermove', (e) => {
    if (lastX !== null) gust = clamp(gust + (e.clientX - lastX) / 260, -1, 1);
    lastX = e.clientX;
  }, { passive: true });

  whileVisible(canvas.parentElement, (now, dt) => {
    if (!canvas.isConnected) return;
    gust = follow(gust, 0, 1.4, dt);
    wind = follow(wind, gust, 3, dt);
    gl.uniform1f(uT, now % 1000);
    gl.uniform1f(uWind, wind);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  });
}

// Cards and chips fan out on load, float, follow the pointer, and can be dragged and let go.
function initStage() {
  const stage = document.getElementById('heroStage');
  const items = [...stage.querySelectorAll('[data-depth]')].map((el, i) => ({
    el, i, card: el.classList.contains('hero__float-card'), depth: Number(el.dataset.depth),
    tilt: [-1, -5, 4, 0, 0, 0, 0][i] || 0, x: 0, y: 0, vx: 0, vy: 0, held: false,
  }));
  const mid = () => [stage.clientWidth / 2, stage.clientHeight / 2];
  let home = [];
  const measure = () => {
    const [cx, cy] = mid();
    home = items.map(({ el }) => [cx - (el.offsetLeft + el.offsetWidth / 2), cy - (el.offsetTop + el.offsetHeight / 2)]);
  };
  measure();
  addEventListener('resize', measure);

  let px = 0, py = 0, sx = 0, sy = 0;
  addEventListener('pointermove', (e) => { px = e.clientX / innerWidth - 0.5; py = e.clientY / innerHeight - 0.5; }, { passive: true });

  items.filter((it) => it.card).forEach((it) => {
    let ox, oy;
    it.el.addEventListener('pointerdown', (e) => {
      if (e.pointerType !== 'mouse' || e.button) return;
      it.held = true; ox = e.clientX - it.x; oy = e.clientY - it.y;
      it.el.setPointerCapture(e.pointerId);
      it.el.classList.add('is-held');
    });
    it.el.addEventListener('pointermove', (e) => { if (it.held) { it.x = e.clientX - ox; it.y = e.clientY - oy; } });
    const drop = () => { it.held = false; it.el.classList.remove('is-held'); };
    it.el.addEventListener('pointerup', drop);
    it.el.addEventListener('pointercancel', drop);
  });

  const stamp = stage.querySelector('.hero__stamp svg');
  let angle = 0, lastY = scrollY, start = null;
  whileVisible(stage, (now, dt) => {
    start ??= now;
    const age = now - start;
    const box = stage.getBoundingClientRect();
    const off = clamp(box.top + box.height / 2 - innerHeight / 2, -700, 700);
    sx = follow(sx, px, 5, dt); sy = follow(sy, py, 5, dt);
    items.forEach((it) => {
      if (!it.held) {
        // Spring back home after being thrown.
        it.vx += (-it.x * 70 - it.vx * 9) * dt; it.vy += (-it.y * 70 - it.vy * 9) * dt;
        it.x += it.vx * dt; it.y += it.vy * dt;
      } else { it.vx = 0; it.vy = 0; }
      const k = clamp((age - 0.15 - it.i * 0.07) / 0.95);
      const open = 1 - (1 - k) ** 4;
      const [hx, hy] = home[it.i];
      const x = hx * (1 - open) - sx * it.depth * 420 + it.x;
      const y = hy * (1 - open) - sy * it.depth * 420 + it.y + Math.sin(now * 0.9 + it.i * 1.7) * 7 + off * it.depth * (it.card ? 1.2 : 1.8);
      const r = it.tilt + (1 - open) * (it.i % 2 ? 26 : -26) + Math.sin(now * 0.7 + it.i) * 1.2 + clamp(it.x * 0.04, -12, 12);
      it.el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${r.toFixed(2)}deg) scale(${(0.5 + open * 0.5).toFixed(3)})`;
      it.el.style.opacity = Math.min(1, k * 4);
    });
    angle += dt * 22 + (scrollY - lastY) * 0.35;
    lastY = scrollY;
    stamp.style.transform = `rotate(${angle}deg)`;
  });
}

function initRoles() {
  const roles = [...document.querySelectorAll('#roleRotator span')];
  let at = 0;
  setInterval(() => {
    if (document.hidden) return;
    const prev = roles[at];
    at = (at + 1) % roles.length;
    prev.className = 'is-exit';
    roles[at].className = 'is-active';
    setTimeout(() => { if (prev.className === 'is-exit') prev.className = ''; }, 650);
  }, 2400);
}

// The strip runs with the scroll: faster when you scroll fast, backwards when you go up.
function initMarquee() {
  const track = document.querySelector('.marquee__track');
  const set = track.firstElementChild;
  while (track.children.length < 5) track.append(set.cloneNode(true));
  let x = 0, v = 70, lastY = scrollY, dir = 1;
  whileVisible(track.parentElement, (_, dt) => {
    const d = scrollY - lastY;
    lastY = scrollY;
    if (Math.abs(d) > 1) dir = Math.sign(d);
    v = follow(v, dir * 70 + clamp(d * 28, -1400, 1400), 6, dt);
    const w = set.offsetWidth;
    x = (((x + v * dt) % w) + w) % w;
    track.style.transform = `translateX(${-x}px) skewX(${clamp(-v * 0.012, -10, 10)}deg)`;
  });
}

export function initHero() {
  initSteam();
  if (still) return;
  initStage();
  initRoles();
  initMarquee();
}
