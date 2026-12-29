/* One 3D shoe that travels down the page.
   Each "stop" ties the shoe to an element on the page and gives it a pose.
   Scrolling moves the shoe from stop to stop. World units are CSS pixels. */
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

type Way = 'forest' | 'cream' | 'orange';
type Spot = { x: number; y: number; size: number; stand?: number };
type Stop = {
  box: () => Spot; // where the shoe is, on screen, right now
  at: () => number; // scroll position at which it rests here
  rot: [number, number, number];
  way: Way | (() => Way);
  hop?: number; // height of the jump that arrives here
};

const $ = (s: string) => document.querySelector<HTMLElement>(s)!;
const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const ease = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);

/** Runs until the signal aborts. Rejects if WebGL or the model is unavailable. */
export async function startShoe(canvas: HTMLCanvasElement, signal: AbortSignal) {
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const phone = matchMedia('(max-width: 760px)');

  // ---------- Stops ----------
  const checked = $('#checked'), reserve = $('#reserve');
  const finds = $('#finds');
  const items = [...document.querySelectorAll<HTMLElement>('.checked li')];
  const steps = [...document.querySelectorAll<HTMLElement>('.stairs li')];
  const docTop = (el: HTMLElement) => el.getBoundingClientRect().top + scrollY;
  const barH = () => $('header').offsetHeight;

  // Centre of an element, shoe sized to fit it
  const inBox = (el: HTMLElement, k = 1) => (): Spot => {
    const r = el.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2, size: Math.min(r.width * .92, r.height * 1.5) * k };
  };
  // Standing on the top edge of an element
  const onTop = (el: HTMLElement, at: () => number, size: (r: DOMRect) => number, dip = 0) => (): Spot => {
    const r = el.getBoundingClientRect(), s = size(r);
    return { x: r.left + r.width * at(), y: r.top + r.height * dip, size: s, stand: 1 };
  };
  // Scroll position that brings an element to the middle of the screen
  const middle = (el: HTMLElement) => () => docTop(el) + el.offsetHeight / 2 - (innerHeight + barH()) / 2;
  const pinned = (sec: HTMLElement, f: number) => () => docTop(sec) - barH() + (sec.offsetHeight - innerHeight + barH()) * f;
  const landing = (i: number) => () => phone.matches ? docTop(steps[i]) - innerHeight * .5 : pinned(reserve, [.12, .5, .86][i])();

  const heroStage = $('#hero .stage'), meanStage = $('#meaning .stage'), checkStage = $('#checked .stage'), findStage = $('#finds .stage');
  const stairSize = (r: DOMRect) => phone.matches ? innerWidth * .42 : Math.min(r.width * .74, innerHeight * .44);
  const word = $('.word');

  // rot = [pitch, yaw, roll] in radians
  const stops: Stop[] = [
    { box: inBox(heroStage), at: () => 0, rot: [.3, -.55, .2], way: 'orange' },
    { box: inBox(meanStage, .98), at: middle(meanStage), rot: [.2, .5, -.08], way: 'forest' },
    { box: inBox(checkStage, .98), at: pinned(checked, .06), rot: [-1.25, -.5, .35], way: 'cream' },
    { box: inBox(checkStage, .98), at: pinned(checked, .48), rot: [1.0, -.7, .12], way: 'cream' },
    { box: inBox(checkStage, 1.04), at: pinned(checked, .9), rot: [.12, -.35, .1], way: 'cream' },
    { box: inBox(findStage, 1.1), at: middle(finds), rot: [.18, -.42, .06], way: () => finds.dataset.way as Way },
    { box: onTop(steps[0], () => phone.matches ? .28 : .55, stairSize), at: landing(0), rot: [.1, .28, 0], way: 'orange' },
    { box: onTop(steps[1], () => phone.matches ? .5 : .5, stairSize), at: landing(1), rot: [.1, .28, 0], way: 'cream', hop: .55 },
    { box: onTop(steps[2], () => phone.matches ? .72 : .5, stairSize), at: landing(2), rot: [.1, .28, 0], way: 'orange', hop: .55 },
    { box: onTop(word, () => phone.matches ? .27 : .83, () => innerWidth * (phone.matches ? .42 : .25), .215), at: () => Math.min(middle(word)(), document.documentElement.scrollHeight - innerHeight), rot: [.12, .35, 0], way: 'forest', hop: 1.2 },
  ];
  let marks: number[] = [];
  const measure = () => {
    marks = [];
    for (const s of stops) marks.push(Math.max(s.at(), marks.length ? marks[marks.length - 1] + 1 : 0));
  };
  const progress = () => {
    const y = scrollY;
    for (let i = 1; i < marks.length; i++)
      if (y < marks[i]) return i - 1 + clamp((y - marks[i - 1]) / (marks[i] - marks[i - 1]));
    return marks.length - 1;
  };
  const markList = (p: number) => {
    const n = clamp(Math.round(p) - 2, 0, 2);
    items.forEach((li, i) => li.classList.toggle('on', i === n));
  };

  let wake = () => {};
  measure();
  markList(progress());
  addEventListener('scroll', () => { markList(progress()); wake(); }, { passive: true, signal });

  // ---------- 3D ----------
  const gl = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  gl.toneMapping = THREE.NeutralToneMapping;
  gl.toneMappingExposure = 1;

  const scene = new THREE.Scene();
  const FOV = 22;
  const cam = new THREE.PerspectiveCamera(FOV, 1, 10, 20000);
  const pm = new THREE.PMREMGenerator(gl);
  scene.environment = pm.fromScene(new RoomEnvironment(), .04).texture;
  scene.environmentIntensity = .75;
  const key = new THREE.DirectionalLight('#fff4e2', 2.4); key.position.set(-.6, 1.2, 1);
  const rim = new THREE.DirectionalLight('#ffd2b4', 1.3); rim.position.set(1, .5, -.8);
  scene.add(key, rim);

  const shoe = new THREE.Group(); // length 1, centred
  scene.add(shoe);

  // Soft shadow under the shoe when it stands on something
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const g = c.getContext('2d')!, grad = g.createRadialGradient(64, 64, 4, 64, 64, 64);
  grad.addColorStop(0, 'rgba(8,26,18,.75)'); grad.addColorStop(.45, 'rgba(8,26,18,.36)'); grad.addColorStop(1, 'rgba(8,26,18,0)');
  g.fillStyle = grad; g.fillRect(0, 0, 128, 128);
  const shade = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, toneMapped: false }));
  shade.renderOrder = -1;
  scene.add(shade);

  let W = 0, H = 0;
  const resize = () => {
    const el = gl.domElement, w = el.clientWidth, h = el.clientHeight;
    measure();
    if (w !== W || h !== H) {
      W = w; H = h;
      gl.setPixelRatio(Math.min(devicePixelRatio, phone.matches ? 1.75 : 2));
      gl.setSize(W, H, false);
      cam.aspect = W / H;
      cam.position.z = H / 2 / Math.tan(FOV / 2 * Math.PI / 180);
      cam.updateProjectionMatrix();
    }
    wake();
  };

  const wipe = { uOld: { value: null as THREE.Texture | null }, uWipe: { value: 1 } };
  const maps = {} as Record<Way, THREE.Texture>;
  let mat: THREE.MeshStandardMaterial, current: Way = 'orange', ready = false;

  const texture = (name: string, colour = false) => new Promise<THREE.Texture>((ok, no) => {
    const im = new Image();
    im.onload = () => {
      const t = new THREE.Texture(im);
      t.flipY = false; t.wrapS = t.wrapT = THREE.RepeatWrapping;
      t.anisotropy = 8; if (colour) t.colorSpace = THREE.SRGBColorSpace;
      t.needsUpdate = true; ok(t);
    };
    im.onerror = no; im.src = `/shoe/${name}.webp`;
  });

  const load = async () => {
    const [gltf, normal, orm, forest, cream, orange] = await Promise.all([
      new GLTFLoader().loadAsync('/shoe/shoe.glb'),
      texture('normal'), texture('orm'), texture('forest', true), texture('cream', true), texture('orange', true),
    ]);
    Object.assign(maps, { forest, cream, orange });
    mat = new THREE.MeshStandardMaterial({ map: orange, normalMap: normal, roughnessMap: orm, aoMap: orm, metalness: 0, roughness: 1 });
    wipe.uOld.value = orange;
    // New colours sweep along the shoe from heel to toe
    mat.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, wipe);
      s.vertexShader = s.vertexShader.replace('void main() {', 'varying float vAlong;\nvoid main() {\n')
        .replace('#include <project_vertex>', '#include <project_vertex>\nvAlong = position.x;');
      s.fragmentShader = s.fragmentShader.replace('void main() {', 'varying float vAlong; uniform sampler2D uOld; uniform float uWipe;\nvoid main() {')
        .replace('#include <map_fragment>', `
          vec4 newC = texture2D(map, vMapUv), oldC = texture2D(uOld, vMapUv);
          float edge = mix(-1.15, 1.15, uWipe);
          diffuseColor *= mix(newC, oldC, smoothstep(edge - .06, edge + .06, vAlong));`);
    };
    const body = gltf.scene;
    body.traverse((o) => { if (o instanceof THREE.Mesh) o.material = mat; });
    const box = new THREE.Box3().setFromObject(body), size = box.getSize(new THREE.Vector3()), mid = box.getCenter(new THREE.Vector3());
    const k = 1 / size.x;
    body.scale.setScalar(k);
    body.position.copy(mid).multiplyScalar(-k);
    shoe.add(body);
    for (const t of [forest, cream, orange]) gl.initTexture(t);
    ready = true;
  };

  // Drag to turn, with a little throw
  let yaw = 0, pitch = 0, vYaw = 0, held: { x: number; y: number } | null = null;
  for (const el of document.querySelectorAll<HTMLElement>('[data-drag]')) {
    el.addEventListener('pointerdown', (e) => { held = { x: e.clientX, y: e.clientY }; vYaw = 0; try { el.setPointerCapture(e.pointerId); } catch {} wake(); }, { signal });
    el.addEventListener('pointermove', (e) => {
      if (!held) return;
      vYaw = (e.clientX - held.x) * .009; yaw += vYaw;
      pitch = clamp(pitch + (e.clientY - held.y) * .005, -.7, .7);
      held = { x: e.clientX, y: e.clientY }; wake();
    }, { signal });
    const drop = () => { held = null; wake(); };
    el.addEventListener('pointerup', drop, { signal }); el.addEventListener('pointercancel', drop, { signal });
  }
  let mx = 0, my = 0, lx = 0, ly = 0;
  addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; } }, { passive: true, signal });

  let spin = 0; // extra turn when a colour is picked
  addEventListener('qadam:spin', () => { if (!calm.matches) spin -= Math.PI * 2; wake(); }, { signal });

  const HALF = .5118 / 2; // half the shoe's height when its length is 1
  let p = progress(), last = 0, raf = 0, intro = 0;

  const frame = (now: number) => {
    raf = 0;
    const dt = Math.min(.05, (now - last) / 1000 || .016); last = now;
    const still = calm.matches, damp = (r: number) => 1 - Math.exp(-r * dt);

    const goal = progress();
    p = still ? Math.round(goal) : mix(p, goal, damp(7));
    if (Math.abs(p - goal) < .0005) p = goal;
    const i = Math.min(stops.length - 2, Math.floor(p)), a = stops[i], b = stops[i + 1];
    const f = clamp((p - i - .12) / .76), t = ease(f); // rests at each stop
    const A = a.box(), B = b.box();
    const size = mix(A.size, B.size, t);
    const lift = (o: Spot) => o.y - (o.stand ? HALF * o.size : 0);
    let x = mix(A.x, B.x, t), y = mix(lift(A), lift(B), t);
    const rx = mix(a.rot[0], b.rot[0], t), ry = mix(a.rot[1], b.rot[1], t), rz = mix(a.rot[2], b.rot[2], t);

    let air = 0, tip = 0;
    if (b.hop) { air = Math.sin(Math.PI * t) * b.hop; tip = Math.sin(Math.PI * 2 * t) * .3; y -= air * size * .42; }

    // First appearance: one hop and a full turn
    let turn = 0;
    if (intro < 1) {
      intro = still ? 1 : Math.min(1, intro + dt / 1.5);
      const e = 1 - Math.pow(1 - intro, 4);
      turn = (1 - e) * -Math.PI * 2;
      y -= Math.sin(Math.PI * Math.min(1, intro * 1.5)) * size * .22;
    }

    // Colour of the nearest stop
    const near = stops[Math.round(p)], way = typeof near.way === 'function' ? near.way() : near.way;
    if (way !== current && (wipe.uWipe.value >= 1 || still)) {
      wipe.uOld.value = maps[current]; mat.map = maps[way]; current = way;
      wipe.uWipe.value = still ? 1 : 0;
    }
    if (wipe.uWipe.value < 1) wipe.uWipe.value = Math.min(1, wipe.uWipe.value + dt / .7);

    if (!held) { yaw += vYaw; vYaw *= Math.exp(-3 * dt); yaw *= Math.exp(-1.1 * dt); pitch *= Math.exp(-1.6 * dt); }
    spin *= Math.exp(-4 * dt); if (Math.abs(spin) < .001) spin = 0;
    lx = mix(lx, mx, damp(4)); ly = mix(ly, my, damp(4));

    const stand = mix(A.stand || 0, B.stand || 0, t);
    const sway = still ? 0 : 1 - stand, s = now / 1000;
    y += Math.sin(s * 1.5) * size * .012 * sway;
    shoe.position.set(x - W / 2, H / 2 - y, 0);
    shoe.rotation.set(rx + pitch + ly * .16 * sway, ry + yaw + spin + turn + (lx * .4 + Math.sin(s * .8) * .05) * sway, rz - tip);
    shoe.scale.setScalar(size);

    const ground = stand * clamp(1 - air * 1.1);
    shade.visible = ground > .02;
    shade.material.opacity = ground;
    shade.position.set(x - W / 2, H / 2 - (y + HALF * size) - size * .012, 0);
    shade.scale.set(size * 1.08, size * .13, 1);

    gl.render(scene, cam);
    if (!document.documentElement.classList.contains('live')) document.documentElement.classList.add('live');
    if (!still || held) wake();
  };
  wake = () => { if (ready && !raf && !document.hidden && !signal.aborted) raf = requestAnimationFrame(frame); };
  document.addEventListener('visibilitychange', () => wake(), { signal });

  const watch = new ResizeObserver(() => resize());
  signal.addEventListener('abort', () => {
    cancelAnimationFrame(raf);
    watch.disconnect();
    scene.traverse((o) => { if (o instanceof THREE.Mesh) o.geometry.dispose(); });
    for (const t of Object.values(maps)) t.dispose();
    mat?.normalMap?.dispose(); mat?.roughnessMap?.dispose(); mat?.dispose();
    shade.material.map?.dispose(); shade.material.dispose();
    scene.environment?.dispose(); pm.dispose(); gl.dispose();
  });

  await load();
  if (signal.aborted) return;
  p = progress();
  if (p > .5) intro = 1;
  resize();
  addEventListener('resize', resize, { signal });
  watch.observe(document.body);
}
