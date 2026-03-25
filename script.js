/* global requestAnimationFrame */
(function () {
  const reduceMotion = window.matchMedia
    ? window.matchMedia("(prefers-reduced-motion: reduce)").matches
    : false;

  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => Array.from(document.querySelectorAll(sel));

  function svgEl(tag) {
    return document.createElementNS("http://www.w3.org/2000/svg", tag);
  }

  function renderLogoShield(svg) {
    if (!svg) return;

    // Clear old children (important if re-rendering).
    while (svg.firstChild) svg.removeChild(svg.firstChild);

    const NS = "http://www.w3.org/2000/svg";
    const add = (node) => svg.appendChild(node);

    const outer = document.createElementNS(NS, "path");
    outer.setAttribute(
      "d",
      "M32 4 L50 12 V28 C50 44 40 54 32 60 C24 54 14 44 14 28 V12 L32 4 Z"
    );
    outer.setAttribute("fill", "#111114");
    outer.setAttribute("stroke", "#D7B45A");
    outer.setAttribute("stroke-width", "1.6");
    add(outer);

    const inner = document.createElementNS(NS, "path");
    inner.setAttribute(
      "d",
      "M32 9 L46 15 V28 C46 41 38 50 32 55 C26 50 18 41 18 28 V15 L32 9 Z"
    );
    inner.setAttribute("fill", "#1A1A1E");
    inner.setAttribute("stroke", "rgba(215, 180, 90, 0.35)");
    inner.setAttribute("stroke-width", "1.2");
    add(inner);

    const cols = 14;
    const rows = 10;
    const heights = [0, 1, 2, 3, 4, 5, 6, 5, 4, 3, 2, 1, 0, 0];

    const COLORS = {
      gold: "#D7B45A",
      dark: "#2B2B2F",
      stone: "#C7C8D1",
      earth: "#5A3B2E",
    };

    function pixelColorFor(i, r) {
      const isFilled = r >= rows - heights[i];
      if (!isFilled) return "dark";

      const topR = rows - heights[i];
      const isRidge = r === topR && i >= 4 && i <= 8;
      const isBase = r >= rows - 2;

      const leftFilled =
        i > 0 && r >= rows - heights[i - 1];
      const rightFilled =
        i < heights.length - 1 && r >= rows - heights[i + 1];
      const isEdge = !leftFilled || !rightFilled;

      if (isBase) return "earth";
      if (isRidge) return "gold";
      if (isEdge) return "dark";
      return "stone";
    }

    const g = svgEl("g");
    g.setAttribute("shape-rendering", "crispEdges");
    const gridX = 18;
    const gridY = 26;
    const px = 2;

    for (let r = 0; r < rows; r++) {
      for (let i = 0; i < cols; i++) {
        if (r < rows - heights[i]) continue;

        const c = pixelColorFor(i, r);
        const rect = svgEl("rect");
        rect.setAttribute("x", gridX + i * px);
        rect.setAttribute("y", gridY + r * px);
        rect.setAttribute("width", px);
        rect.setAttribute("height", px);
        rect.setAttribute("fill", COLORS[c]);
        g.appendChild(rect);
      }
    }
    add(g);

    // Small gold sparks to feel "premium HUD".
    const spark1 = svgEl("rect");
    spark1.setAttribute("x", "44");
    spark1.setAttribute("y", "30");
    spark1.setAttribute("width", "2");
    spark1.setAttribute("height", "2");
    spark1.setAttribute("fill", "#D7B45A");
    add(spark1);

    const spark2 = svgEl("rect");
    spark2.setAttribute("x", "43");
    spark2.setAttribute("y", "33");
    spark2.setAttribute("width", "2");
    spark2.setAttribute("height", "2");
    spark2.setAttribute("fill", "rgba(215, 180, 90, 0.6)");
    add(spark2);
  }

  function smoothScrollToId(id) {
    const el = document.getElementById(id);
    if (!el) return;
    el.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  // Render logos (main + hero pill).
  const mainLogo = $("#logo-shield");
  renderLogoShield(mainLogo);
  $$(".pill-logo").forEach((el) => renderLogoShield(el));

  // Mobile nav
  const navToggle = $("#navToggle");
  const navMenu = $("#navMenu");
  if (navToggle && navMenu) {
    navToggle.addEventListener("click", () => {
      const open = navMenu.classList.toggle("is-open");
      navToggle.setAttribute("aria-expanded", String(open));
      navToggle.setAttribute(
        "aria-label",
        open ? "Close menu" : "Open menu"
      );
    });

    // Close menu after navigation
    navMenu.addEventListener("click", (e) => {
      const target = e.target;
      if (!(target instanceof Element)) return;
      const link = target.closest("a[data-scroll]");
      if (!link) return;
      navMenu.classList.remove("is-open");
      navToggle.setAttribute("aria-expanded", "false");
      navToggle.setAttribute("aria-label", "Open menu");
    });
  }

  // Smooth scroll for [data-scroll] anchors
  document.addEventListener("click", (e) => {
    const target = e.target;
    if (!(target instanceof Element)) return;
    const a = target.closest("a[data-scroll]");
    if (!a) return;
    const href = a.getAttribute("href") || "";
    if (!href.startsWith("#")) return;
    e.preventDefault();
    const id = href.slice(1);
    smoothScrollToId(id);
  });

  // Scroll reveal
  if (!reduceMotion && "IntersectionObserver" in window) {
    const revealEls = $$(".reveal");
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          io.unobserve(entry.target);
        });
      },
      { threshold: 0.15 }
    );
    revealEls.forEach((el) => io.observe(el));
  } else {
    $$(".reveal").forEach((el) => el.classList.add("is-visible"));
  }

  // Projects data rendering (cards with mock image placeholders)
  const projects = [
    {
      title: "Rune Raiders",
      description:
        "Co-op dungeon runs with crunchy spell combos and HUD-first clarity.",
    },
    {
      title: "Copper Circuit",
      description: "A factory puzzle where every wire feels like a satisfying click.",
    },
    {
      title: "Neon Slingshot",
      description:
        "Arcade physics with tight aim assist and brutal score chase.",
    },
    {
      title: "Pixel Forge",
      description: "Craft & battle loops with pixel-sharp combat feedback.",
    },
    {
      title: "Pocket Siege",
      description:
        "Tactical tower defense in bite-sized sessions (big impact).",
    },
    {
      title: "Crate Kingdom",
      description: "Roguelite chaos where your loot decisions become your identity.",
    },
  ];

  const projectImgPalettes = [
    "linear-gradient(135deg, rgba(215,180,90,0.20), rgba(43,43,47,0.30))",
    "linear-gradient(135deg, rgba(90,59,46,0.18), rgba(215,180,90,0.18))",
    "linear-gradient(135deg, rgba(43,43,47,0.28), rgba(215,180,90,0.22))",
  ];

  const projectsGrid = $("#projectsGrid");
  if (projectsGrid) {
    projectsGrid.innerHTML = projects
      .map((p, idx) => {
        const pal = projectImgPalettes[idx % projectImgPalettes.length];
        return `
          <article class="project-card reveal" style="animation-delay:${idx * 40}ms">
            <div class="project-inner">
              <div class="project-img" style="background:${pal}">
                <div class="project-badge" aria-hidden="true">
                  <span></span><span></span>
                </div>
                <div class="project-seam" aria-hidden="true"></div>
              </div>
              <div class="project-title">${escapeHtml(p.title)}</div>
              <p class="project-desc">${escapeHtml(p.description)}</p>
            </div>
          </article>
        `;
      })
      .join("");
  }

  function escapeHtml(str) {
    return String(str)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#039;");
  }

  // Tech stack icons rendering (simple premium monochrome SVG icons)
  const tech = [
    { name: "Unity", kind: "cube" },
    { name: "React", kind: "atom" },
    { name: "Next.js", kind: "bolt" },
    { name: "TypeScript", kind: "code" },
    { name: "Tailwind CSS", kind: "spark" },
    { name: "Framer Motion", kind: "game" },
    { name: "Blender", kind: "brush" },
    { name: "GitHub", kind: "repo" },
  ];

  function iconSvg(kind) {
    const stroke = "rgba(215,180,90,0.85)";
    const fill = "rgba(215,180,90,0.08)";
    const common = `fill="none" stroke="${stroke}" stroke-width="2" stroke-linecap="square"`;

    if (kind === "cube") {
      return `
        <svg viewBox="0 0 64 64" width="26" height="26" aria-hidden="true">
          <path d="M22 18 L42 18 L52 26 L32 36 L12 26 Z" ${common} />
          <path d="M12 26 L32 36 L32 50 L12 40 Z" ${common} />
          <path d="M52 26 L32 36 L32 50 L52 40 Z" ${common} />
          <path d="M22 18 L32 36 L42 18" stroke="${stroke}" fill="${fill}" stroke-width="1.5" />
        </svg>
      `;
    }
    if (kind === "atom") {
      return `
        <svg viewBox="0 0 64 64" width="26" height="26" aria-hidden="true">
          <circle cx="32" cy="32" r="9" stroke="${stroke}" stroke-width="2" fill="${fill}" />
          <path d="M12 32 C20 22, 28 20, 32 23" stroke="${stroke}" fill="none" stroke-width="2" stroke-linecap="square" />
          <path d="M52 32 C44 22, 36 20, 32 23" stroke="${stroke}" fill="none" stroke-width="2" stroke-linecap="square" />
          <path d="M32 12 C22 20, 20 28, 23 32" stroke="${stroke}" fill="none" stroke-width="2" stroke-linecap="square" />
          <path d="M32 52 C22 44, 20 36, 23 32" stroke="${stroke}" fill="none" stroke-width="2" stroke-linecap="square" />
        </svg>
      `;
    }
    if (kind === "code") {
      return `
        <svg viewBox="0 0 64 64" width="26" height="26" aria-hidden="true">
          <path d="M22 20 L12 32 L22 44" ${common} />
          <path d="M42 20 L52 32 L42 44" ${common} />
          <path d="M34 18 L30 46" ${common} />
        </svg>
      `;
    }
    if (kind === "spark") {
      return `
        <svg viewBox="0 0 64 64" width="26" height="26" aria-hidden="true">
          <path d="M32 10 L36 26 L52 32 L36 38 L32 54 L28 38 L12 32 L28 26 Z"
            stroke="${stroke}" stroke-width="2" fill="${fill}" />
          <path d="M32 22 L34 30 L42 32 L34 34 L32 42 L30 34 L22 32 L30 30 Z" fill="${stroke}" />
        </svg>
      `;
    }
    if (kind === "game") {
      return `
        <svg viewBox="0 0 64 64" width="26" height="26" aria-hidden="true">
          <rect x="16" y="18" width="32" height="28" rx="4" ${common} />
          <path d="M26 28 L26 38" ${common} />
          <path d="M22 32 L30 32" ${common} />
          <circle cx="42" cy="34" r="6" stroke="${stroke}" stroke-width="2" fill="${fill}" />
        </svg>
      `;
    }
    if (kind === "brush") {
      return `
        <svg viewBox="0 0 64 64" width="26" height="26" aria-hidden="true">
          <path d="M34 14 C22 26, 18 30, 16 42 C26 40, 30 36, 42 24 Z" ${common} />
          <path d="M18 46 C14 50, 14 54, 18 54 C22 54, 24 52, 24 50" ${common} />
          <rect x="38" y="16" width="10" height="10" fill="${fill}" stroke="${stroke}" stroke-width="2" />
        </svg>
      `;
    }
    if (kind === "repo") {
      return `
        <svg viewBox="0 0 64 64" width="26" height="26" aria-hidden="true">
          <path d="M18 22 V46 Q18 50 22 50 H42 Q46 50 46 46 V22 Q46 18 42 18 H22 Q18 18 18 22 Z"
            ${common} />
          <path d="M24 24 H40" ${common} />
          <path d="M24 32 H40" ${common} />
          <path d="M24 40 H36" ${common} />
        </svg>
      `;
    }
    // bolt (default)
    return `
      <svg viewBox="0 0 64 64" width="26" height="26" aria-hidden="true">
        <path d="M34 10 L16 36 H30 L26 54 L48 26 H34 Z" stroke="${stroke}" stroke-width="2" fill="${fill}" />
        <path d="M36 18 L28 30 H34 L32 40 L42 26 H36 Z" fill="${stroke}" />
      </svg>
    `;
  }

  const techGrid = $("#techGrid");
  if (techGrid) {
    techGrid.innerHTML = tech
      .map((t) => {
        return `
          <div class="tech-card reveal" role="group" aria-label="${escapeHtml(t.name)}">
            <div class="tech-icon">${iconSvg(t.kind)}</div>
            <div class="tech-name">${escapeHtml(t.name)}</div>
            <div class="tech-sub">Studio-grade integration</div>
          </div>
        `;
      })
      .join("");
  }

  // Re-observe revealed content added by JS
  if (reduceMotion) {
    $$(".reveal").forEach((el) => el.classList.add("is-visible"));
  } else if ("IntersectionObserver" in window) {
    const revealEls = $$(".reveal");
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          io.unobserve(entry.target);
        });
      },
      { threshold: 0.15 }
    );
    revealEls.forEach((el) => io.observe(el));
  }

  // Modal logic removed: Play Now no longer opens an overlay.

  // Contact form (frontend-only)
  const contactForm = $("#contactForm");
  const formStatus = $("#formStatus");
  if (contactForm && formStatus) {
    contactForm.addEventListener("submit", (e) => {
      e.preventDefault();
      formStatus.textContent =
        "Message queued for delivery (mock). We'll pretend we replied instantly.";
      formStatus.classList.add("is-visible");

      window.setTimeout(() => {
        formStatus.classList.remove("is-visible");
      }, 2800);
    });
  }

  // Footer year
  const year = $("#year");
  if (year) year.textContent = String(new Date().getFullYear());

  // Animated background particles (canvas)
  const canvas = $("#bg-canvas");
  if (canvas && !reduceMotion) {
    const ctx = canvas.getContext("2d", { alpha: true });
    if (ctx) {
      const dpr = Math.max(1, Math.min(2, window.devicePixelRatio || 1));
      let w = 0;
      let h = 0;
      let particles = [];

      function resize() {
        w = Math.floor(window.innerWidth);
        h = Math.floor(window.innerHeight);
        canvas.width = Math.floor(w * dpr);
        canvas.height = Math.floor(h * dpr);
        canvas.style.width = w + "px";
        canvas.style.height = h + "px";

        const count = Math.floor(Math.min(90, Math.max(40, (w * h) / 45000)));
        particles = [];
        for (let i = 0; i < count; i++) {
          particles.push({
            x: Math.random() * w,
            y: Math.random() * h,
            r: Math.random() * 1.7 + 0.2,
            vx: (Math.random() - 0.5) * 0.35,
            vy: (Math.random() - 0.5) * 0.35,
            a: Math.random() * 0.5 + 0.1,
          });
        }
      }

      function draw(time) {
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, w, h);

        // Very subtle "aurora" dots.
        for (const p of particles) {
          const drift = Math.sin((time / 1000) * 0.6 + p.x * 0.01) * 0.04;
          p.x += p.vx + drift;
          p.y += p.vy - drift;

          if (p.x < -10) p.x = w + 10;
          if (p.x > w + 10) p.x = -10;
          if (p.y < -10) p.y = h + 10;
          if (p.y > h + 10) p.y = -10;

          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(215,180,90,${p.a})`;
          ctx.fill();
        }

        requestAnimationFrame(draw);
      }

      resize();
      window.addEventListener("resize", resize);
      requestAnimationFrame(draw);
    }
  }
})();

