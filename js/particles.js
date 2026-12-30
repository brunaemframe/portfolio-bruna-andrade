/**
 * ============================================================================
 * PARTICLE FIELD — Campo de Partículas 3D Sincronizado ao Scroll
 * ============================================================================
 * Recria a coreografia contínua de partículas do site de referência:
 *   0.00 - 0.22 : Campo estelar disperso com profundidade (Hero & Showreel)
 *   0.22 - 0.48 : Esfera 3D rotativa ("lente/globo jornalístico")
 *   0.48 - 0.78 : Onda cinematográfica orgânica (Audiovisual & Marquee)
 *   0.78 - 1.00 : Explosão radial sutil por trás da seção de Contato
 */

(function () {
  const canvas = document.getElementById("particle-field");
  if (!canvas) return;

  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const prefersReduced =
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let width = 0;
  let height = 0;
  let dpr = 1;
  let maxScroll = 1;

  const COUNT = window.innerWidth < 768 ? 95 : 165;
  const particles = [];

  const mouse = { x: 0, y: 0, tx: 0, ty: 0 };

  function updateMaxScroll() {
    maxScroll = Math.max(
      1,
      document.documentElement.scrollHeight - window.innerHeight
    );
  }

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    canvas.style.width = width + "px";
    canvas.style.height = height + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    updateMaxScroll();
  }

  function initParticles() {
    particles.length = 0;
    for (let i = 0; i < COUNT; i++) {
      // Coordenadas base normalizadas
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);

      particles.push({
        // Starfield
        sx: (Math.random() - 0.5) * 2.1,
        sy: (Math.random() - 0.5) * 1.6,
        sz: Math.random() * 1.5 + 0.3,
        // Sphere
        phi,
        theta,
        // Wave
        wx: ((i / COUNT) - 0.5) * 2.2,
        wz: ((i % 15) / 15 - 0.5) * 1.4,
        // Visual props
        size: Math.random() * 1.8 + 0.7,
        isAccent: i % 7 === 0,
        alpha: Math.random() * 0.45 + 0.2,
        phase: Math.random() * Math.PI * 2
      });
    }
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function clamp01(v) {
    return Math.max(0, Math.min(1, v));
  }

  window.addEventListener(
    "pointermove",
    function (e) {
      mouse.tx = (e.clientX / (width || 1) - 0.5) * 2;
      mouse.ty = (e.clientY / (height || 1) - 0.5) * 2;
    },
    { passive: true }
  );

  window.addEventListener("resize", resize);
  window.addEventListener("load", updateMaxScroll);
  if (typeof ResizeObserver === "function") {
    new ResizeObserver(updateMaxScroll).observe(document.documentElement);
  }
  resize();
  initParticles();

  let time = 0;

  function render() {
    if (document.hidden) {
      requestAnimationFrame(render);
      return;
    }

    time += prefersReduced ? 0.002 : 0.009;
    mouse.x = lerp(mouse.x, mouse.tx, 0.05);
    mouse.y = lerp(mouse.y, mouse.ty, 0.05);

    const progress = clamp01(window.scrollY / maxScroll);

    ctx.clearRect(0, 0, width, height);

    const cx = width * 0.5;
    const cy = height * 0.5;
    const fov = Math.min(width, height) * 0.58;

    // Pesos entre estados conforme o progresso de rolagem
    const wSphere = Math.sin(clamp01((progress - 0.12) / 0.36) * Math.PI);
    const wWave = Math.sin(clamp01((progress - 0.44) / 0.36) * Math.PI);
    const wBurst = clamp01((progress - 0.74) / 0.26);

    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];

      // 1. Starfield
      const starX = p.sx * 1.15 + Math.sin(time * 0.4 + p.phase) * 0.03;
      const starY = p.sy * 1.05 + Math.cos(time * 0.35 + p.phase) * 0.03;
      const starZ = p.sz;

      // 2. Sphere (3D rotating globe/lens)
      const rotY = p.theta + time * 0.55;
      const radius = 0.62;
      const sphX = radius * Math.sin(p.phi) * Math.cos(rotY);
      const sphY = radius * Math.cos(p.phi);
      const sphZ = radius * Math.sin(p.phi) * Math.sin(rotY) + 1.25;

      // 3. Wave ridge
      const wavX = p.wx;
      const wavY =
        Math.sin(p.wx * 4.2 + time * 1.4) * 0.22 +
        Math.cos(p.wz * 3.5 + time) * 0.08;
      const wavZ = p.wz + 1.25;

      // 4. Radial Burst (final CTA)
      const angle = p.theta + time * 0.2;
      const burstR = 0.22 + ((i % 12) / 12) * 1.1;
      const bstX = Math.cos(angle) * burstR;
      const bstY = Math.sin(angle) * burstR * 0.72;
      const bstZ = 1.05 - wBurst * 0.25;

      // Mistura suave
      let x = starX;
      let y = starY;
      let z = starZ;

      x = lerp(x, sphX, wSphere);
      y = lerp(y, sphY, wSphere);
      z = lerp(z, sphZ, wSphere);

      x = lerp(x, wavX, wWave);
      y = lerp(y, wavY, wWave);
      z = lerp(z, wavZ, wWave);

      x = lerp(x, bstX, wBurst);
      y = lerp(y, bstY, wBurst);
      z = lerp(z, bstZ, wBurst);

      // Parallax sutil com o cursor
      x += mouse.x * 0.08;
      y += mouse.y * 0.06;

      const scale = fov / Math.max(0.35, z + 0.65);
      const px = cx + x * scale;
      const py = cy + y * scale;

      if (px < -20 || px > width + 20 || py < -20 || py > height + 20) {
        continue;
      }

      const r = Math.max(0.6, p.size * (1.25 / Math.max(0.5, z)));
      ctx.beginPath();
      ctx.arc(px, py, r, 0, Math.PI * 2);
      ctx.fillStyle = p.isAccent
        ? `rgba(198, 85, 41, ${Math.min(0.85, p.alpha + 0.22)})`
        : `rgba(240, 234, 220, ${p.alpha})`;
      ctx.fill();
    }

    if (!prefersReduced) {
      requestAnimationFrame(render);
    }
  }

  render();
})();
