import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

const canvas = document.getElementById("gl");
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const isMobile = matchMedia("(max-width: 700px)").matches;
// Aparelhos fracos ficam com a versão estática (CSS)
const weak = (navigator.deviceMemory && navigator.deviceMemory <= 2) || (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 2);

function start() {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: !isMobile, alpha: true, powerPreference: "high-performance" });
  } catch { return; }
  renderer.setPixelRatio(Math.min(devicePixelRatio, isMobile ? 1.5 : 2));
  renderer.setSize(innerWidth, innerHeight, false);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(renderer), 0.04).texture;

  const camera = new THREE.PerspectiveCamera(35, innerWidth / innerHeight, 0.1, 100);
  camera.position.set(0, 0, 8);

  const key = new THREE.DirectionalLight(0xfff0e6, 1.6); key.position.set(3, 4, 5); scene.add(key);
  const rim = new THREE.DirectionalLight(0xffd3dc, 1.2); rim.position.set(-4, -1, -3); scene.add(rim);
  scene.add(new THREE.AmbientLight(0xfff5f2, 0.35));

  // ---- Materiais ----
  const pearlPink = new THREE.MeshPhysicalMaterial({ color: 0xf0bcc4, roughness: .22, metalness: .05, clearcoat: 1, clearcoatRoughness: .08, iridescence: .9, iridescenceIOR: 1.35, iridescenceThicknessRange: [200, 600], sheen: 1, sheenColor: new THREE.Color(0xffffff), sheenRoughness: .4, side: THREE.DoubleSide });
  const pearlLight = pearlPink.clone(); pearlLight.color.set(0xf8d2d8);
  const gold = new THREE.MeshPhysicalMaterial({ color: 0xd8b26c, metalness: 1, roughness: .2, clearcoat: .6 });

  // ---- Flor de lótus perolada ----
  const group = new THREE.Group();   // posição/escala responsivas
  scene.add(group);
  const lotus = new THREE.Group();   // a flor, levemente inclinada para a câmera
  lotus.rotation.x = .5; lotus.position.y = -.35;
  group.add(lotus);

  // pétala: plano curvado em forma de gota
  const petalSeg = isMobile ? 14 : 24;
  const petalGeo = (() => {
    const geo = new THREE.PlaneGeometry(1, 1, petalSeg, petalSeg), p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const u = p.getX(i) + .5, v = p.getY(i) + .5;
      const w = Math.sin(Math.PI * Math.pow(v, .75)) * (1 - v * .35) * .55;
      p.setXYZ(i, (u - .5) * 2 * w, v * 1.5, -Math.pow(Math.abs(u - .5) * 2, 2) * .18 * (1 - v * .3) + Math.pow(v, 2) * .35);
    }
    geo.computeVertexNormals();
    return geo;
  })();
  const petals = [];
  [{ n: 8, tilt: 1.15, s: 1.15, m: pearlPink, off: 0 }, { n: 8, tilt: .75, s: .95, m: pearlLight, off: .5 }, { n: 6, tilt: .35, s: .7, m: pearlPink, off: .25 }]
    .forEach(L => {
      for (let i = 0; i < L.n; i++) {
        const pivot = new THREE.Group(); pivot.rotation.y = (i + L.off) / L.n * Math.PI * 2; lotus.add(pivot);
        const m = new THREE.Mesh(petalGeo, L.m); m.scale.setScalar(L.s); m.rotation.x = L.tilt; pivot.add(m);
        petals.push({ m, base: L.tilt });
      }
    });
  // miolo dourado
  const seed = new THREE.SphereGeometry(1, 16, 16);
  for (let i = 0; i < 18; i++) {
    const b = new THREE.Mesh(seed, gold), a = i / 18 * Math.PI * 2, r = .12 + (i % 3) * .07;
    b.scale.setScalar(.07); b.position.set(Math.cos(a) * r, .2 + (i % 2) * .05, Math.sin(a) * r); lotus.add(b);
  }
  const center = new THREE.Mesh(new THREE.SphereGeometry(.16, 32, 32), gold); center.position.y = .18; lotus.add(center);
  // ondas douradas na água
  const rings = [0, 1, 2].map(i => {
    const r = new THREE.Mesh(new THREE.TorusGeometry(1, .01, 8, 96), gold.clone());
    r.material.transparent = true; r.rotation.x = Math.PI / 2; r.position.y = -.05; lotus.add(r);
    return { r, off: i / 3 };
  });
  // pérolas flutuando em volta
  const pearlGeo = new THREE.SphereGeometry(1, 32, 32);
  const floaters = [[-1.9, 1.1, .3, .2], [1.95, .7, -.2, .14], [1.5, -1.1, .6, .11], [-1.6, -.9, .5, .09]]
    .slice(0, isMobile ? 2 : 4)
    .map(([x, y, z, s], i) => {
      const m = new THREE.Mesh(pearlGeo, i % 2 ? gold : pearlPink); m.scale.setScalar(s); m.position.set(x, y, z); group.add(m);
      return { m, y, ph: i * 1.7 };
    });

  // ---- Partículas douradas ----
  const pc = document.createElement("canvas"); pc.width = pc.height = 64;
  const g = pc.getContext("2d");
  const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, "rgba(255,240,205,1)"); grad.addColorStop(.35, "rgba(222,184,110,.8)"); grad.addColorStop(1, "rgba(222,184,110,0)");
  g.fillStyle = grad; g.fillRect(0, 0, 64, 64);
  const count = isMobile ? 90 : 260;
  const pos = new Float32Array(count * 3), spd = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    pos[i * 3] = (Math.random() - .5) * 16;
    pos[i * 3 + 1] = (Math.random() - .5) * 10;
    pos[i * 3 + 2] = (Math.random() - .5) * 6 - 1;
    spd[i] = .05 + Math.random() * .15;
  }
  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  const particles = new THREE.Points(pGeo, new THREE.PointsMaterial({ size: isMobile ? .07 : .06, map: new THREE.CanvasTexture(pc), transparent: true, depthWrite: false, opacity: .85 }));
  scene.add(particles);

  // ---- Layout responsivo ----
  const layout = { x: 2.4, y: 0, s: 1 };
  function resize() {
    const w = innerWidth, h = innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h; camera.updateProjectionMatrix();
    const halfW = Math.tan(THREE.MathUtils.degToRad(17.5)) * 8 * camera.aspect;
    layout.mobile = w <= 700;
    if (layout.mobile) { layout.x = 0; layout.y = 1.25; layout.s = Math.min(.55, halfW / 2.6); }
    else { layout.x = Math.min(halfW * .55, 2.9); layout.y = .1; layout.s = Math.min(.85, halfW / 5); }
  }
  // faixa de rolagem em que a cena some: termina quando o botão do topo sai da tela
  let fadeStart = 0, fadeEnd = 1;
  const measureFade = () => {
    const cta = document.querySelector(".hero-ctas");
    const end = cta ? cta.getBoundingClientRect().bottom + scrollY - 70 : innerHeight * .8;
    fadeEnd = Math.max(200, end);
    fadeStart = fadeEnd * .35;
  };
  addEventListener("resize", () => { resize(); measureFade(); }); resize(); measureFade();

  // ---- Interação: mouse + scroll ----
  const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
  addEventListener("pointermove", e => {
    mouse.tx = (e.clientX / innerWidth - .5) * 2;
    mouse.ty = (e.clientY / innerHeight - .5) * 2;
  }, { passive: true });
  let scrollP = 0, smoothP = 0;
  addEventListener("scroll", () => { scrollP = scrollY / innerHeight; }, { passive: true });
  scrollP = scrollY / innerHeight;

  const clock = new THREE.Clock();
  const smooth = (a, b, x) => { const t = Math.min(Math.max((x - a) / (b - a), 0), 1); return t * t * (3 - 2 * t); };

  function frame() {
    const t = reduced ? 0 : clock.getElapsedTime();
    smoothP += (scrollP - smoothP) * (reduced ? 1 : .08);
    mouse.x += (mouse.tx - mouse.x) * .05; mouse.y += (mouse.ty - mouse.y) * .05;

    // ao rolar: a composição sobe um pouco e vai sumindo até o botão
    // "Agendar meu horário" do topo sair da tela (só existe na página inicial)
    const p = smoothP;
    const fade = smooth(fadeStart, fadeEnd, p * innerHeight);
    if (fade >= 1) { canvas.style.visibility = "hidden"; return; }
    canvas.style.visibility = "";
    // a flor abre e fecha devagar, gira e solta ondas douradas
    const open = (Math.sin(t * .7) + 1) / 2;
    petals.forEach(pt => pt.m.rotation.x = pt.base * (.82 + open * .3));
    lotus.rotation.y = t * .18;
    lotus.position.y = -.35 + Math.sin(t * .9) * .05;
    rings.forEach(o => {
      const k = (t * .25 + o.off) % 1;
      o.r.scale.setScalar(1.1 + k * 1.5);
      o.r.material.opacity = (1 - k) * .8;
    });
    floaters.forEach(f => { f.m.position.y = f.y + Math.sin(t * .8 + f.ph) * .12; });

    group.position.set(layout.x, layout.y + p * 1.6, 0);
    group.scale.setScalar(layout.s * (1 - fade * .15));
    group.rotation.y = mouse.x * .25 + p * .9;
    group.rotation.x = mouse.y * .12;

    camera.position.x = mouse.x * .35; camera.position.y = -mouse.y * .25;
    camera.lookAt(0, 0, 0);

    const a = pGeo.attributes.position.array;
    for (let i = 0; i < count; i++) {
      a[i * 3 + 1] += spd[i] * .01;
      a[i * 3] += Math.sin(t * .3 + i) * .0015;
      if (a[i * 3 + 1] > 5) a[i * 3 + 1] = -5;
    }
    pGeo.attributes.position.needsUpdate = true;
    particles.rotation.y = mouse.x * .05;

    // some aos poucos conforme a pessoa rola a primeira parte da página
    const op = 1 - fade;
    canvas.style.opacity = document.documentElement.classList.contains("gl-ready") ? op : "";
    renderer.render(scene, camera);
  }

  if (reduced) {
    // sem animação: uma imagem estática, redesenhada só no scroll/resize
    const draw = () => requestAnimationFrame(frame);
    addEventListener("scroll", draw, { passive: true });
    addEventListener("resize", draw);
    frame();
  } else {
    renderer.setAnimationLoop(frame);
  }
  requestAnimationFrame(() => document.documentElement.classList.add("gl-ready"));
  setTimeout(() => canvas.style.transition = "none", 1300); // depois do fade inicial, a opacidade segue o scroll
}

if (!weak) {
  // carrega depois que a página está pronta, para não atrasar o conteúdo
  const go = () => ("requestIdleCallback" in window ? requestIdleCallback(start, { timeout: 1200 }) : setTimeout(start, 200));
  document.readyState === "complete" ? go() : addEventListener("load", go);
}
