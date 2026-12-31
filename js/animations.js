/**
 * ============================================================================
 * INTERAÇÕES & ANIMAÇÕES — Portfólio Bruna
 * ============================================================================
 * Integra Lenis, GSAP + ScrollTrigger, Cursor customizado, Header inteligente,
 * Drawer em tela cheia, Modais de vídeo/projeto, Copiar contato e Som ambiente.
 */

(function () {
  const data = window.PORTFOLIO_DATA;
  if (!data) return;

  /* ------------------------------------------------------------------------
     1. RENDERIZAÇÃO DINÂMICA A PARTIR DE js/data.js
     ------------------------------------------------------------------------ */
  function safeMediaUrl(url) {
    return url ? encodeURI(url) : "";
  }

  function posterFromVideo(url) {
    if (!url) return "";
    const match = url.match(/assets\/(.+)\.mp4$/i);
    return match ? `assets/posters/${match[1]}.jpg` : "";
  }

  function previewFromVideo(url) {
    if (!url) return "";
    const match = url.match(/assets\/(.+\.mp4)$/i);
    return match ? `assets/previews/${match[1]}` : url;
  }

  const IS_COMPACT_DEVICE =
    window.matchMedia &&
    window.matchMedia("(max-width: 768px), (hover: none), (pointer: coarse)").matches;

  function videoMarkup(className, url, eager) {
    const preview = safeMediaUrl(previewFromVideo(url));
    const poster = safeMediaUrl(posterFromVideo(url));
    if (!preview) return "";

    if (eager) {
      return `<video class="${className} preview-video" src="${preview}" data-src="${preview}" poster="${poster}" muted loop autoplay playsinline webkit-playsinline preload="metadata" aria-hidden="true"></video>`;
    }
    return `<video class="${className} preview-video" data-src="${preview}" poster="${poster}" muted loop playsinline webkit-playsinline preload="none" aria-hidden="true"></video>`;
  }

  function renderHeroReels() {
    const container = document.getElementById("reels-fan");
    if (!container) return;

    const eagerLimit = IS_COMPACT_DEVICE ? 3 : 7;
    const buildCards = (isClone) =>
      data.heroReels
        .map(
          (reel, idx) => `
        <button type="button" class="reel-card" data-cursor="play" data-modal-type="reel" data-id="${reel.id}" ${isClone ? 'tabindex="-1" aria-hidden="true"' : `aria-label="Assistir ${reel.title}"`}>
          <div class="reel-card__bg">
            ${videoMarkup("reel-card__video", reel.videoUrl, !isClone && idx < eagerLimit)}
            <div class="reel-card__scrim"></div>
          </div>
          <span class="reel-card__hover-pill" aria-hidden="true">
            <svg width="10" height="12" viewBox="0 0 10 12" fill="currentColor"><path d="M1 1.2v9.6L9 6 1 1.2z"/></svg>
          </span>
        </button>
      `
        )
        .join("");

    // Duas cópias lado a lado para o loop horizontal contínuo sem emendas (todos os 16 vídeos)
    container.innerHTML = `
      <div class="reels-fan__group">${buildCards(false)}</div>
      <div class="reels-fan__group" aria-hidden="true">${buildCards(true)}</div>
    `;
  }

  function renderTunnelVideos() {
    const container = document.getElementById("tunnel-fly-grid");
    if (!container) return;

    // Todos os 16 vídeos distribuídos em rotas balanceadas (esquerda, centro e direita)
    const tunnelSelection = [
      data.heroReels[0],  // 0: esquerda frente
      data.heroReels[9],  // 1: direita frente (preenche o lado vazio)
      data.heroReels[1],  // 2: centro-esquerda médio
      data.heroReels[11], // 3: centro-direita médio
      data.heroReels[2],  // 4: centro fundo
      data.heroReels[13], // 5: direita inferior fundo
      data.heroReels[3],
      data.heroReels[14],
      data.heroReels[4],
      data.heroReels[15],
      data.heroReels[5],
      data.heroReels[8],
      data.heroReels[6],
      data.heroReels[10],
      data.heroReels[7],
      data.heroReels[12]
    ].filter(Boolean);

    container.innerHTML = tunnelSelection
      .map(
        (reel) => `
      <button type="button" class="tunnel-reel" data-cursor="play" data-modal-type="reel" data-id="${reel.id}" aria-label="Assistir ${reel.title}">
        <div class="tunnel-reel__frame">
          ${videoMarkup("tunnel-reel__video", reel.videoUrl, false)}
        </div>
        <span class="tunnel-reel__label">${reel.tag}</span>
      </button>
    `
      )
      .join("");
  }

  function renderCampaignVideos() {
    const container = document.getElementById("campaign-grid");
    if (!container || !data.campaignVideos) return;

    container.innerHTML = data.campaignVideos
      .map(
        (item) => `
      <button type="button" class="campaign-card" data-cursor="play" data-modal-type="campaign" data-id="${item.id}" aria-label="Assistir ${item.title}">
        ${videoMarkup("campaign-card__video", item.videoUrl, false)}
        <div class="campaign-card__scrim" aria-hidden="true"></div>
        <div class="campaign-card__top">
          <span class="campaign-card__num">${item.number}</span>
          <span class="campaign-card__play" aria-hidden="true">
            <svg width="10" height="12" viewBox="0 0 10 12" fill="currentColor"><path d="M1 1.2v9.6L9 6 1 1.2z"/></svg>
          </span>
        </div>
        <div class="campaign-card__bottom">
          <span class="campaign-card__tag">${item.tag}</span>
        </div>
      </button>
    `
      )
      .join("");
  }

  function renderReportagemCards() {
    const container = document.getElementById("reportagem-stack");
    if (!container) return;

    container.innerHTML = data.reportagemCards
      .map(
        (card) => `
      <article class="stack-card ${card.variant === "accent" ? "stack-card--accent" : ""}">
        <div class="stack-card__num">${card.index}</div>
        <div class="stack-card__body">
          <span class="stack-card__kicker">${card.kicker}</span>
          <h3 class="stack-card__title">${card.title}</h3>
          ${card.description ? `<p class="stack-card__desc">${card.description}</p>` : ""}
          <div class="stack-card__tags">
            ${card.tags.map((t) => `<span class="tag-pill">${t}</span>`).join("")}
          </div>
        </div>
        <button type="button" class="stack-card__sample" data-cursor="play" data-modal-type="reportagem" data-id="${card.index}">
          <div class="sample-screen ${card.aspect === "16:9" ? "sample-screen--wide" : ""}">
            ${videoMarkup("sample-screen__video", card.videoUrl, false)}
            <div class="sample-screen__scrim" aria-hidden="true"></div>
            <div class="sample-screen__bars">
              <span>REC ● ${card.aspect || "9:16"}</span>
              <span>TV</span>
            </div>
            <div class="sample-screen__play" aria-hidden="true">
              <svg width="12" height="14" viewBox="0 0 10 12" fill="currentColor"><path d="M1 1.2v9.6L9 6 1 1.2z"/></svg>
            </div>
            <div class="sample-screen__bars">
              <span>REPORTAGEM</span>
              <span>▶ VER</span>
            </div>
          </div>
          <span class="sample-title">${card.sampleTitle}</span>
          <span class="sample-meta">${card.sampleMeta}</span>
        </button>
      </article>
    `
      )
      .join("");
  }

  function renderAudiovisualServices() {
    const container = document.getElementById("services-grid");
    if (!container) return;

    container.innerHTML = data.audiovisualServices
      .map(
        (svc) => `
      <button type="button" class="service-card ${svc.variant === "accent" ? "service-card--accent" : ""}" data-cursor="play" data-modal-type="service" data-id="${svc.id}">
        <div class="service-card__glow"></div>
        <div class="service-card__top">
          <div>
            <span class="mono-kicker">${svc.kicker}</span>
            <h3 class="service-card__title">${svc.title}</h3>
          </div>
          <span class="circle-arrow" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M7 17L17 7M17 7H8M17 7V16"/>
            </svg>
          </span>
        </div>
        <div class="service-card__body-row">
          <p class="service-card__desc">${svc.description}</p>
          ${
            svc.videoUrl
              ? `<div class="service-card__bg-video" aria-hidden="true">
                   ${videoMarkup("", svc.videoUrl, false)}
                 </div>`
              : ""
          }
        </div>
        <div class="service-card__bottom">
          <div class="service-card__specs">
            ${svc.tags.map((t) => `<span class="tag-pill">${t}</span>`).join("")}
          </div>
        </div>
      </button>
    `
      )
      .join("");
  }

  function renderFeedRoraimaProjects() {
    const showcase = document.getElementById("feed-roraima-showcase");
    if (showcase) {
      const stories = data.feedRoraimaProjects.filter((i) => i.type === "video");
      const posts = data.feedRoraimaProjects.filter((i) => i.type === "image");

      showcase.innerHTML = `
        <div class="feed-showcase__panel">
          <div class="feed-showcase__head">
            <span class="mono-kicker">REELS<span class="mobile-hide"> · 9:16 EM VÍDEO</span></span>
            <span class="mono-kicker mono-kicker--muted">${stories.length} VÍDEOS</span>
          </div>
          <div class="feed-showcase__grid">
            ${stories
              .map(
                (item) => `
              <button type="button" class="feed-media-card feed-media-card--story" data-cursor="play" data-modal-type="feed" data-id="${item.id}" aria-label="Assistir ${item.title}">
                ${videoMarkup("", item.videoUrl, false)}
                <span class="feed-media-card__badge" aria-hidden="true">
                  <svg width="9" height="11" viewBox="0 0 10 12" fill="currentColor"><path d="M1 1.2v9.6L9 6 1 1.2z"/></svg>
                </span>
              </button>
            `
              )
              .join("")}
          </div>
        </div>

        <div class="feed-showcase__panel">
          <div class="feed-showcase__head">
            <span class="mono-kicker">FEED<span class="mobile-hide"> · 4:5 ARTES &amp; MANCHETES</span></span>
            <span class="mono-kicker mono-kicker--muted">${posts.length} PUBLICAÇÕES</span>
          </div>
          <div class="feed-showcase__grid">
            ${posts
              .map(
                (item) => `
              <button type="button" class="feed-media-card feed-media-card--post" data-cursor="play" data-modal-type="feed" data-id="${item.id}" aria-label="Visualizar ${item.title}">
                <img src="${safeMediaUrl(item.imageUrl)}" alt="${item.title}" loading="lazy" />
                <span class="feed-media-card__badge" aria-hidden="true">
                  <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M7 17L17 7M17 7H8M17 7V16"/></svg>
                </span>
              </button>
            `
              )
              .join("")}
          </div>
        </div>
      `;
    }

    const container = document.getElementById("feed-cases-list");
    if (!container) return;

    container.innerHTML = data.feedRoraimaProjects
      .map(
        (item, idx) => `
      <button type="button" class="case-row" data-cursor="play" data-modal-type="feed" data-id="${item.id}">
        <div class="case-row__thumb">
          ${
            item.imageUrl
              ? `<img src="${safeMediaUrl(item.imageUrl)}" alt="${item.title}" loading="lazy" />`
              : videoMarkup("", item.videoUrl, false)
          }
          <span class="case-row__thumb-num">0${idx + 1}</span>
        </div>
        <div>
          <div class="case-row__meta">
            <span>${item.year}</span>
            <span>·</span>
            <span>${item.category}</span>
            <span>·</span>
            <span>${item.format}</span>
          </div>
          <h3 class="case-row__title">${item.title}</h3>
          <p class="case-row__desc">${item.description}</p>
        </div>
        <span class="circle-arrow" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M7 17L17 7M17 7H8M17 7V16"/>
          </svg>
        </span>
      </button>
    `
      )
      .join("");
  }

  function renderFeedRoraimaMetrics() {
    const grid = document.getElementById("feed-metrics-grid");
    if (!grid || !data.feedRoraimaMetrics) return;

    grid.innerHTML = data.feedRoraimaMetrics
      .map(
        (m) => `
      <button type="button" class="metric-shot-card" data-cursor="play" data-modal-type="metric" data-id="${m.id}" aria-label="Ampliar ${m.title}">
        <div class="metric-shot-card__media">
          <img src="${safeMediaUrl(m.imageUrl)}" alt="${m.title}" loading="lazy" />
          <span class="feed-media-card__badge" aria-hidden="true">
            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M7 17L17 7M17 7H8M17 7V16"/></svg>
          </span>
        </div>
        <div class="metric-shot-card__body">
          <span class="mono-kicker" style="font-size: 10px;">${m.badge}</span>
          <h4 class="metric-shot-card__title">${m.title}</h4>
          <p class="metric-shot-card__desc">${m.subtitle}</p>
        </div>
      </button>
    `
      )
      .join("");
  }

  renderHeroReels();
  renderTunnelVideos();
  renderReportagemCards();
  renderAudiovisualServices();
  renderFeedRoraimaProjects();
  renderFeedRoraimaMetrics();
  renderCampaignVideos();

  /* Sync de dados de perfil (js/data.js -> Contato & Footer) */
  function syncProfileData() {
    const p = data.profile;
    if (!p) return;

    const emailCard = document.querySelector('[data-copy="brunaemframe@gmail.com"]');
    if (emailCard) {
      emailCard.dataset.copy = p.email;
      const val = emailCard.querySelector(".channel-card__val");
      if (val) val.textContent = p.email;
    }

    const igLink = document.querySelector('a[href="https://www.instagram.com/brunaemframe"]');
    if (igLink) {
      igLink.href = p.instagramUrl;
      const val = igLink.querySelector(".channel-card__val");
      if (val) val.textContent = p.instagramHandle;
    }

    document.querySelectorAll('a[href="https://www.instagram.com/feedroraima"]').forEach((el) => {
      el.href = p.feedRoraimaUrl;
    });

    const mailLink = document.querySelector('a[href^="mailto:"]');
    if (mailLink) {
      mailLink.href = `mailto:${p.email}`;
      mailLink.textContent = p.email;
    }
  }
  syncProfileData();

  /* ------------------------------------------------------------------------
     2. CUSTOM BLEND-MODE CURSOR
     ------------------------------------------------------------------------ */
  const cursor = document.getElementById("cursor-dot");
  const cursorLabel = cursor ? cursor.querySelector(".cursor-dot__label") : null;

  if (cursor && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    let cx = -100;
    let cy = -100;

    window.addEventListener(
      "pointermove",
      function (e) {
        cx = e.clientX;
        cy = e.clientY;
        cursor.style.setProperty("--cx", cx + "px");
        cursor.style.setProperty("--cy", cy + "px");
        cursor.style.transform = `translate3d(${cx}px, ${cy}px, 0) translate(-50%, -50%)`;

        const target = e.target;
        if (!target || !target.closest) return;

        if (target.closest("input, textarea, select")) {
          cursor.dataset.state = "text";
        } else if (target.closest('[data-cursor="play"]')) {
          cursor.dataset.state = "play";
          if (cursorLabel) cursorLabel.textContent = "VER";
        } else if (target.closest("a, button")) {
          cursor.dataset.state = "link";
        } else {
          cursor.dataset.state = "";
        }
      },
      { passive: true }
    );

    window.addEventListener("pointerdown", () => {
      cursor.dataset.state = "pressed";
    });
    window.addEventListener("pointerup", () => {
      cursor.dataset.state = "";
    });
  }

  /* ------------------------------------------------------------------------
     3. SMART HEADER & FULL-SCREEN DRAWER
     ------------------------------------------------------------------------ */
  const header = document.getElementById("site-header");
  const menuTrigger = document.getElementById("menu-trigger");
  const navDrawer = document.getElementById("nav-drawer");
  const drawerLinks = document.querySelectorAll(".nav-drawer__link, .nav-drawer__cta");
  let activeLenis = null;

  let lastScrollY = window.scrollY;

  function updateHeaderOnScroll(y) {
    if (!header) return;
    const isScrolled = y > 24;
    header.dataset.scrolled = isScrolled ? "true" : "false";

    const drawerOpen = navDrawer && navDrawer.dataset.open === "true";
    if (!drawerOpen && y > 180 && y > lastScrollY + 6) {
      header.dataset.hidden = "true";
    } else if (y < lastScrollY - 4 || y <= 180) {
      header.dataset.hidden = "false";
    }
    lastScrollY = y;
  }

  window.addEventListener(
    "scroll",
    () => updateHeaderOnScroll(window.scrollY),
    { passive: true }
  );

  function setDrawerOpen(open) {
    if (!navDrawer || !menuTrigger) return;
    navDrawer.dataset.open = open ? "true" : "false";
    menuTrigger.setAttribute("aria-expanded", open ? "true" : "false");
    document.body.style.overflow = open ? "hidden" : "";
    if (activeLenis) {
      if (open) activeLenis.stop();
      else activeLenis.start();
    }
    if (open && header) header.dataset.hidden = "false";

    drawerLinks.forEach((link, idx) => {
      if (link.classList.contains("nav-drawer__link")) {
        link.style.transitionDelay = open ? `${idx * 55}ms` : "0ms";
      }
    });
  }

  if (menuTrigger) {
    menuTrigger.addEventListener("click", () => {
      const currentlyOpen = navDrawer.dataset.open === "true";
      setDrawerOpen(!currentlyOpen);
    });
  }

  drawerLinks.forEach((link) => {
    link.addEventListener("click", () => {
      if (link.classList.contains("nav-drawer__link")) {
        document.querySelectorAll(".nav-drawer__link").forEach((l) => l.classList.remove("is-active"));
        link.classList.add("is-active");
      }
      setDrawerOpen(false);
    });
  });

  /* ------------------------------------------------------------------------
     4. LENIS SMOOTH SCROLL + GSAP SCROLLTRIGGER CHOREOGRAPHY
     ------------------------------------------------------------------------ */
  function initMotion() {
    let lenis = null;
    if (typeof window.Lenis === "function") {
      lenis = new window.Lenis({
        duration: 1.1,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true
      });
      activeLenis = lenis;

      function raf(time) {
        lenis.raf(time);
        requestAnimationFrame(raf);
      }
      requestAnimationFrame(raf);
    }

    // Smooth anchor navigation compatible with Lenis
    document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
      anchor.addEventListener("click", function (e) {
        const id = this.getAttribute("href");
        if (!id || id === "#") return;
        const target = document.querySelector(id);
        if (!target) return;
        e.preventDefault();
        if (lenis) {
          lenis.scrollTo(target, { offset: -64 });
        } else {
          target.scrollIntoView({ behavior: "smooth" });
        }
      });
    });

    if (window.gsap && window.ScrollTrigger) {
      const gsap = window.gsap;
      const ScrollTrigger = window.ScrollTrigger;
      gsap.registerPlugin(ScrollTrigger);

      if (lenis) {
        lenis.on("scroll", ScrollTrigger.update);
      }

      // Hero entrance reveal
      gsap.from(".hero-animate", {
        y: 28,
        opacity: 0,
        duration: 0.9,
        stagger: 0.1,
        ease: "power3.out",
        clearProps: "opacity,transform"
      });

      // Cream card entrance
      gsap.from("#sobre-card", {
        y: 55,
        opacity: 0,
        duration: 0.85,
        ease: "power3.out",
        clearProps: "opacity,transform",
        scrollTrigger: {
          trigger: "#sobre",
          start: "top 86%",
          once: true
        }
      });

      // Floating role chips subtle stagger
      gsap.from(".role-chip", {
        scale: 0.85,
        opacity: 0,
        duration: 0.6,
        stagger: 0.06,
        ease: "back.out(1.4)",
        clearProps: "opacity,transform",
        scrollTrigger: {
          trigger: ".funcoes-stage",
          start: "top 86%",
          once: true
        }
      });

      // Pinned 3D Z-Space Video Tunnel — distribuído por toda a tela (esquerda, centro e direita)
      const tunnelStage = document.getElementById("tunnel-stage");
      const tunnelReels = gsap.utils.toArray(".tunnel-reel");

      function hydrateVideo(v) {
        if (!v) return;
        v.muted = true;
        if (!v.getAttribute("src") && v.dataset.src) {
          v.src = v.dataset.src;
          v.preload = "auto";
        }
        v.play().catch(() => {});
      }

      function syncTunnelVideos(progress) {
        const allVideos = Array.from(tunnelStage.querySelectorAll("video"));
        if (!IS_COMPACT_DEVICE) {
          allVideos.forEach((v, idx) => {
            if (progress > 0.2 || idx < 10) hydrateVideo(v);
          });
          return;
        }
        // No mobile: mantém ativos os 6 vídeos da onda atual para fluidez 60fps
        const focusIdx = Math.round(progress * (allVideos.length - 1));
        allVideos.forEach((v, idx) => {
          if (Math.abs(idx - focusIdx) <= 3) {
            hydrateVideo(v);
          } else {
            v.pause();
          }
        });
      }

      if (tunnelStage && tunnelReels.length) {
        // Rotas balanceadas cobrindo toda a largura (lado esquerdo, centro e lado direito)
        const lanes = [
          { sx: -14, sy: 2, ex: -42, ey: 7 },    // Esquerda
          { sx: 14, sy: 3, ex: 42, ey: 8 },      // Direita (preenche lado vazio)
          { sx: -7, sy: -4, ex: -22, ey: -14 },  // Centro-Esquerda Superior
          { sx: 8, sy: -4, ex: 24, ey: -13 },    // Centro-Direita Superior
          { sx: 0, sy: 4, ex: 0, ey: 15 },       // Centro
          { sx: 11, sy: 6, ex: 34, ey: 16 },     // Direita Inferior
          { sx: -12, sy: 6, ex: -35, ey: 15 },   // Esquerda Inferior
          { sx: 5, sy: -2, ex: 17, ey: -9 },     // Centro-Direita
          { sx: -4, sy: -2, ex: -15, ey: -8 },   // Centro-Esquerda
          { sx: 16, sy: -3, ex: 44, ey: -10 },   // Extrema Direita
          { sx: -16, sy: -3, ex: -44, ey: -10 }, // Extrema Esquerda
          { sx: 2, sy: 5, ex: 8, ey: 17 },       // Centro Inferior
          { sx: 13, sy: 1, ex: 36, ey: 3 },      // Direita Média
          { sx: -10, sy: -5, ex: -29, ey: -16 }, // Esquerda Superior
          { sx: 6, sy: 4, ex: 20, ey: 13 },      // Direita Média-Baixa
          { sx: -2, sy: -5, ex: -6, ey: -16 }    // Centro Superior
        ];

        const tunnelTl = gsap.timeline({
          scrollTrigger: {
            trigger: tunnelStage,
            start: "top top",
            end: () => `+=${Math.max(2600, tunnelReels.length * 210)}`,
            pin: true,
            scrub: 0.65,
            anticipatePin: 1,
            onEnter: () => syncTunnelVideos(0),
            onEnterBack: () => syncTunnelVideos(1),
            onUpdate: (self) => syncTunnelVideos(self.progress),
            onLeave: () => {
              tunnelStage.querySelectorAll("video").forEach((v) => v.pause());
            },
            onLeaveBack: () => {
              tunnelStage.querySelectorAll("video").forEach((v) => v.pause());
            }
          }
        });

        // Pre-hidrata os vídeos do túnel quando usuário se aproxima da seção
        ScrollTrigger.create({
          trigger: "#audiovisual",
          start: "top 120%",
          once: true,
          onEnter: () => {
            tunnelStage.querySelectorAll("video").forEach((v, idx) => {
              if (idx < 8) hydrateVideo(v);
            });
          }
        });

        // Os primeiros 6 vídeos já começam visíveis cobrindo esquerda, centro e direita
        const initialStates = [
          { prog: 0.62, z: 32 }, // 0: esquerda frente
          { prog: 0.56, z: 30 }, // 1: direita frente
          { prog: 0.42, z: 26 }, // 2: centro-esquerda médio
          { prog: 0.38, z: 25 }, // 3: centro-direita médio
          { prog: 0.24, z: 22 }, // 4: centro fundo
          { prog: 0.16, z: 20 }  // 5: direita inferior fundo
        ];

        tunnelReels.forEach((el, i) => {
          const lane = lanes[i % lanes.length];

          if (i < initialStates.length) {
            const st = initialStates[i];
            const midX = lane.sx + (lane.ex - lane.sx) * st.prog;
            const midY = lane.sy + (lane.ey - lane.sy) * st.prog;
            const startScale = 0.18 + st.prog * 1.05;
            const startOp = Math.min(1, 0.35 + st.prog * 1.2);
            const firstHalf = Math.max(0.1, 0.56 - st.prog * 0.56);

            gsap.set(el, {
              xPercent: -50,
              yPercent: -50,
              x: `${midX}vw`,
              y: `${midY}vh`,
              scale: startScale,
              opacity: startOp,
              zIndex: st.z
            });

            tunnelTl
              .to(
                el,
                {
                  x: `${(lane.sx + lane.ex) * 0.52}vw`,
                  y: `${(lane.sy + lane.ey) * 0.52}vh`,
                  scale: 0.9,
                  opacity: 1,
                  duration: firstHalf,
                  ease: "none"
                },
                0
              )
              .to(
                el,
                {
                  x: `${lane.ex}vw`,
                  y: `${lane.ey}vh`,
                  scale: 1.55,
                  opacity: 0,
                  duration: 0.42,
                  ease: "power1.out"
                },
                firstHalf
              );
            return;
          }

          const startAt = (i - initialStates.length + 1) * 0.13;

          gsap.set(el, {
            xPercent: -50,
            yPercent: -50,
            x: `${lane.sx}vw`,
            y: `${lane.sy}vh`,
            scale: 0.16,
            opacity: 0,
            zIndex: Math.max(4, 22 - i)
          });

          tunnelTl
            .to(
              el,
              {
                x: `${(lane.sx + lane.ex) * 0.48}vw`,
                y: `${(lane.sy + lane.ey) * 0.48}vh`,
                scale: 0.85,
                opacity: 1,
                duration: 0.46,
                ease: "power1.in"
              },
              startAt
            )
            .to(
              el,
              {
                x: `${lane.ex}vw`,
                y: `${lane.ey}vh`,
                scale: 1.55,
                opacity: 0,
                duration: 0.42,
                ease: "power1.out"
              },
              startAt + 0.46
            );
        });
      }

      // Marketing Político cards reveal
      gsap.from(".campaign-card", {
        y: 32,
        opacity: 0,
        duration: 0.7,
        stagger: 0.08,
        ease: "power3.out",
        clearProps: "opacity,transform",
        scrollTrigger: {
          trigger: "#campaign-grid",
          start: "top 88%",
          once: true
        }
      });

      window.addEventListener("load", () => ScrollTrigger.refresh());

      // Feed Roraima metric counters (suporta inteiros e decimais como 4.87M)
      document.querySelectorAll("[data-count-to]").forEach((el) => {
        const target = parseFloat(el.dataset.countTo);
        const decimals = parseInt(el.dataset.decimals || "0", 10);
        const prefix = el.dataset.prefix || "";
        const suffix = el.dataset.suffix || "";
        const counter = { val: 0 };

        gsap.to(counter, {
          val: target,
          duration: 1.5,
          ease: "power2.out",
          scrollTrigger: {
            trigger: el,
            start: "top 88%",
            once: true
          },
          onUpdate: () => {
            const formatted =
              decimals > 0 ? counter.val.toFixed(decimals) : Math.round(counter.val);
            el.textContent = `${prefix}${formatted}${suffix}`;
          }
        });
      });
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initMotion);
  } else {
    initMotion();
  }

  /* ------------------------------------------------------------------------
     5. INTERACTIVE MEDIA / SHOWREEL PREVIEW MODAL
     ------------------------------------------------------------------------ */
  const modal = document.getElementById("media-modal");
  const modalClose = document.getElementById("modal-close");
  const modalKicker = document.getElementById("modal-kicker");
  const modalTitle = document.getElementById("modal-title");
  const modalDesc = document.getElementById("modal-desc");
  const modalMeta = document.getElementById("modal-meta");
  const modalHighlights = document.getElementById("modal-highlights");
  const modalCta = document.getElementById("modal-cta");
  const modalPlayer = document.querySelector(".modal-player");
  const defaultModalPlayerHTML = modalPlayer ? modalPlayer.innerHTML : "";

  function toYouTubeEmbed(url) {
    const match = url.match(/(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/)|youtu\.be\/)([a-zA-Z0-9_-]{6,})/);
    return match ? `https://www.youtube.com/embed/${match[1]}?autoplay=1&rel=0` : null;
  }

  const EXPAND_ICON = `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 3 21 3 21 9"/><polyline points="9 21 3 21 3 15"/><line x1="21" y1="3" x2="14" y2="10"/><line x1="3" y1="21" x2="10" y2="14"/></svg>`;
  const COMPRESS_ICON = `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="4 14 10 14 10 20"/><polyline points="20 10 14 10 14 4"/><line x1="14" y1="10" x2="21" y2="3"/><line x1="3" y1="21" x2="10" y2="14"/></svg>`;

  function wireFullscreenButton(btn, vidEl) {
    if (!btn || !modalPlayer) return;
    btn.addEventListener("click", (e) => {
      e.stopPropagation();

      if (modalPlayer.classList.contains("is-fullscreen")) {
        modalPlayer.classList.remove("is-fullscreen");
        btn.innerHTML = EXPAND_ICON;
        btn.setAttribute("aria-label", "Aumentar vídeo para tela cheia");
        if (document.fullscreenElement && document.exitFullscreen) {
          document.exitFullscreen().catch(() => {});
        }
        return;
      }

      if (vidEl && typeof vidEl.webkitEnterFullscreen === "function" && vidEl.webkitSupportsFullscreen) {
        try {
          vidEl.webkitEnterFullscreen();
          return;
        } catch {}
      }

      if (modalPlayer.requestFullscreen) {
        modalPlayer.requestFullscreen().then(() => {
          modalPlayer.classList.add("is-fullscreen");
          btn.innerHTML = COMPRESS_ICON;
          btn.setAttribute("aria-label", "Sair da tela cheia");
        }).catch(() => {
          modalPlayer.classList.add("is-fullscreen");
          btn.innerHTML = COMPRESS_ICON;
          btn.setAttribute("aria-label", "Sair da tela cheia");
        });
        return;
      }

      modalPlayer.classList.add("is-fullscreen");
      btn.innerHTML = COMPRESS_ICON;
      btn.setAttribute("aria-label", "Sair da tela cheia");
    });
  }

  document.addEventListener("fullscreenchange", () => {
    if (!document.fullscreenElement && modalPlayer) {
      modalPlayer.classList.remove("is-fullscreen");
      const btn = modalPlayer.querySelector(".modal-player__fs");
      if (btn) {
        btn.innerHTML = EXPAND_ICON;
        btn.setAttribute("aria-label", "Aumentar vídeo para tela cheia");
      }
    }
  });

  function openMediaModal(payload) {
    if (!modal) return;

    if (modalPlayer) {
      modalPlayer.classList.remove("is-fullscreen");
      modalPlayer.classList.toggle("modal-player--wide", payload.aspect === "16:9");
      modalPlayer.classList.toggle("modal-player--post", payload.aspect === "4:5");
      modalPlayer.classList.toggle("modal-player--tall", payload.aspect === "tall");
      if (payload.imageUrl) {
        modalPlayer.classList.add("modal-player--has-video");
        modalPlayer.innerHTML = `
          <img class="modal-player__fg" src="${safeMediaUrl(payload.imageUrl)}" alt="${payload.title || "Feed Roraima"}" style="object-fit: contain; background: #070707;" />
        `;
      } else if (payload.videoUrl) {
        modalPlayer.classList.add("modal-player--has-video");
        const ytEmbed = toYouTubeEmbed(payload.videoUrl);
        if (ytEmbed) {
          modalPlayer.innerHTML = `<iframe src="${ytEmbed}" title="${payload.title || "Vídeo"}" style="width:100%;height:100%;border:0;border-radius:10px;" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>`;
        } else {
          const poster = safeMediaUrl(posterFromVideo(payload.videoUrl));
          modalPlayer.innerHTML = `
            <div class="modal-player__loader">CARREGANDO VÍDEO...</div>
            <button type="button" class="modal-player__fs" aria-label="Aumentar vídeo para tela cheia">${EXPAND_ICON}</button>
            <video class="modal-player__fg" src="${safeMediaUrl(payload.videoUrl)}" ${poster ? `poster="${poster}"` : ""} controls autoplay playsinline webkit-playsinline preload="auto"></video>
          `;
          const vidEl = modalPlayer.querySelector("video");
          const loaderEl = modalPlayer.querySelector(".modal-player__loader");
          const fsBtn = modalPlayer.querySelector(".modal-player__fs");
          wireFullscreenButton(fsBtn, vidEl);
          if (vidEl) {
            const hideLoader = () => {
              if (loaderEl) loaderEl.style.display = "none";
            };
            vidEl.addEventListener("playing", hideLoader, { once: true });
            vidEl.addEventListener("canplay", hideLoader, { once: true });
            vidEl.play().catch(() => {});
            vidEl.addEventListener("loadedmetadata", () => {
              if (vidEl.videoWidth && vidEl.videoHeight) {
                modalPlayer.classList.toggle("modal-player--wide", vidEl.videoWidth > vidEl.videoHeight);
              }
            }, { once: true });
          }
        }
      } else {
        modalPlayer.classList.remove("modal-player--has-video");
        modalPlayer.innerHTML = defaultModalPlayerHTML;
        const metaInside = modalPlayer.querySelector("#modal-meta");
        if (metaInside) metaInside.textContent = payload.meta || "4K · MOBILE & BROADCAST";
      }
    }

    const activeMeta = document.getElementById("modal-meta");
    if (activeMeta) activeMeta.textContent = payload.meta || "4K · MOBILE & BROADCAST";

    modalKicker.textContent = payload.kicker || "PORTFÓLIO AUDIOVISUAL";
    modalTitle.textContent = payload.title || "Showreel Bruna";
    modalDesc.textContent = payload.description || "";
    modalHighlights.innerHTML = (payload.highlights || [])
      .map((h) => `<span class="tag-pill">${h}</span>`)
      .join("");

    modal.dataset.open = "true";
    modal.scrollTop = 0;
    document.body.style.overflow = "hidden";
    if (activeLenis) activeLenis.stop();
    document.querySelectorAll("video.preview-video").forEach((v) => v.pause());
  }

  function closeMediaModal() {
    if (!modal) return;
    if (document.fullscreenElement && document.exitFullscreen) {
      document.exitFullscreen().catch(() => {});
    }
    if (modalPlayer) {
      modalPlayer.classList.remove("is-fullscreen", "modal-player--has-video", "modal-player--wide", "modal-player--post", "modal-player--tall");
      modalPlayer.innerHTML = defaultModalPlayerHTML;
    }
    modal.dataset.open = "false";
    document.body.style.overflow = "";
    if (activeLenis) activeLenis.start();
    syncVisiblePlayback();
  }

  /* ------------------------------------------------------------------------
     5B. CARREGAMENTO SOB DEMANDA E CONTROLE DE CONCORRÊNCIA DE VÍDEOS HD
     ------------------------------------------------------------------------ */
  const previewVideos = document.querySelectorAll("video.preview-video");
  const MAX_CONCURRENT_VIDEOS = IS_COMPACT_DEVICE ? 4 : 8;
  const visiblePreviewSet = new Set();

  function activatePreviewVideo(vid) {
    vid.muted = true;
    if (!vid.getAttribute("src") && vid.dataset.src) {
      vid.src = vid.dataset.src;
      vid.preload = "auto";
    }
    vid.play().catch(() => {});
  }

  function syncVisiblePlayback() {
    if (!visiblePreviewSet.size) return;
    if (modal && modal.dataset.open === "true") return;

    const cx = window.innerWidth * 0.5;
    const cy = window.innerHeight * 0.5;

    const ranked = Array.from(visiblePreviewSet)
      .map((vid) => {
        const r = vid.getBoundingClientRect();
        const vx = r.left + r.width * 0.5;
        const vy = r.top + r.height * 0.5;
        const dist = Math.hypot(vx - cx, vy - cy);
        return { vid, dist };
      })
      .sort((a, b) => a.dist - b.dist);

    ranked.forEach((item, index) => {
      if (index < MAX_CONCURRENT_VIDEOS) {
        activatePreviewVideo(item.vid);
      } else {
        item.vid.pause();
      }
    });
  }

  previewVideos.forEach((v) => {
    v.muted = true;
    const syncAspect = () => {
      const sample = v.closest(".sample-screen");
      if (sample && v.videoWidth && v.videoHeight) {
        sample.classList.toggle("sample-screen--wide", v.videoWidth > v.videoHeight);
      }
    };
    if (v.getAttribute("src") && v.readyState >= 1) {
      syncAspect();
    } else {
      v.addEventListener("loadedmetadata", syncAspect, { once: true });
    }
  });

  if ("IntersectionObserver" in window && previewVideos.length) {
    const preloadObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const vid = entry.target;
          if (!vid.getAttribute("src") && vid.dataset.src) {
            vid.src = vid.dataset.src;
            vid.preload = "metadata";
          }
          preloadObserver.unobserve(vid);
        });
      },
      { rootMargin: IS_COMPACT_DEVICE ? "90px 120px" : "240px 200px" }
    );

    const playObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const vid = entry.target;
          if (entry.isIntersecting) {
            visiblePreviewSet.add(vid);
          } else {
            visiblePreviewSet.delete(vid);
            vid.pause();
          }
        });
        syncVisiblePlayback();
      },
      { threshold: 0.05, rootMargin: IS_COMPACT_DEVICE ? "20px 80px" : "80px 160px" }
    );

    previewVideos.forEach((v) => {
      preloadObserver.observe(v);
      playObserver.observe(v);
    });
  } else {
    previewVideos.forEach((v, idx) => {
      if (idx < MAX_CONCURRENT_VIDEOS) activatePreviewVideo(v);
    });
  }

  document.addEventListener("click", function (e) {
    const trigger = e.target.closest("[data-modal-type]");
    if (!trigger) return;

    const type = trigger.dataset.modalType;
    const id = trigger.dataset.id;

    if (type === "showreel") {
      openMediaModal({
        kicker: "SHOWREEL OFICIAL · JORNALISMO & MOBILE",
        title: "Reportagem em TV, Apresentação e Filmmaking Mobile",
        description:
          "Compilado reunindo passagens de telejornalismo, condução em estúdio, produções captadas em iPhone Pro e séries digitais para o Feed Roraima. Você pode vincular seu vídeo MP4/YouTube diretamente no arquivo js/data.js.",
        meta: "SHOWREEL · 01:45 · 16:9 & 9:16",
        highlights: ["Telejornalismo", "Apresentação", "Mobile 4K", "Feed Roraima"],
        videoUrl: data.profile.showreelVideoUrl
      });
    } else if (type === "reel") {
      const item = data.heroReels.find((r) => r.id === id);
      if (item) {
        openMediaModal({
          kicker: item.tag,
          title: item.title,
          description: item.summary,
          meta: `${item.format} · ${item.duration}`,
          highlights: item.highlights,
          videoUrl: item.videoUrl
        });
      }
    } else if (type === "reportagem") {
      const item = data.reportagemCards.find((r) => r.index === id);
      if (item) {
        openMediaModal({
          kicker: item.kicker,
          title: item.sampleTitle,
          description: item.description || item.title,
          meta: item.sampleMeta,
          highlights: item.tags,
          videoUrl: item.videoUrl,
          aspect: item.aspect
        });
      }
    } else if (type === "service") {
      const item = data.audiovisualServices.find((s) => s.id === id);
      if (item) {
        openMediaModal({
          kicker: item.kicker,
          title: item.title,
          description: item.description,
          meta: "PRODUÇÃO AUDIOVISUAL · SOB MEDIDA",
          highlights: item.previewItems,
          videoUrl: item.videoUrl
        });
      }
    } else if (type === "feed") {
      const item = data.feedRoraimaProjects.find((f) => f.id === id);
      if (item) {
        openMediaModal({
          kicker: `FEED RORAIMA · ${item.category}`,
          title: item.title,
          description: item.description,
          meta: `${item.format} · ${item.metrics}`,
          highlights: ["Feed Roraima", item.year, item.metrics],
          videoUrl: item.videoUrl,
          imageUrl: item.imageUrl,
          aspect: item.type === "image" ? "4:5" : "9:16"
        });
      }
    } else if (type === "metric") {
      const item = (data.feedRoraimaMetrics || []).find((m) => m.id === id);
      if (item) {
        openMediaModal({
          kicker: `FEED RORAIMA · ${item.badge}`,
          title: item.title,
          description: item.subtitle.replace(/<[^>]+>/g, ""),
          meta: "INSIGHTS OFICIAIS · INSTAGRAM",
          highlights: ["4.879.190 Views", "786.179 Contas", "+535,6% em 30 dias"],
          imageUrl: item.imageUrl,
          aspect: "tall"
        });
      }
    } else if (type === "campaign") {
      const item = (data.campaignVideos || []).find((c) => c.id === id);
      if (item) {
        openMediaModal({
          kicker: `CAMPANHA ${item.number} · ${item.tag}`,
          title: item.title,
          description: item.description,
          meta: `${item.format} · ${item.duration}`,
          highlights: item.highlights,
          videoUrl: item.videoUrl
        });
      }
    }
  });

  if (modalClose) modalClose.addEventListener("click", closeMediaModal);
  if (modalCta) modalCta.addEventListener("click", closeMediaModal);
  if (modal) {
    modal.addEventListener("click", (e) => {
      if (e.target === modal) closeMediaModal();
    });
  }

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      closeMediaModal();
      setDrawerOpen(false);
    }
  });

  /* ------------------------------------------------------------------------
     6. CONTATO INTERATIVO & CÓPIA RÁPIDA
     ------------------------------------------------------------------------ */
  function copyTextFallback(text) {
    const input = document.createElement("textarea");
    input.value = text;
    input.setAttribute("readonly", "");
    input.style.position = "fixed";
    input.style.opacity = "0";
    document.body.appendChild(input);
    input.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(input);
    return ok;
  }

  document.querySelectorAll("[data-copy]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const text = btn.dataset.copy;
      const actionLabel = btn.querySelector(".channel-card__action");
      let copied = false;
      try {
        if (navigator.clipboard && window.isSecureContext) {
          await navigator.clipboard.writeText(text);
          copied = true;
        } else {
          copied = copyTextFallback(text);
        }
      } catch {
        copied = copyTextFallback(text);
      }
      if (actionLabel) {
        const prev = actionLabel.textContent;
        actionLabel.textContent = copied ? "COPIADO ✓" : text;
        setTimeout(() => (actionLabel.textContent = prev), 2200);
      }
    });
  });
})();
