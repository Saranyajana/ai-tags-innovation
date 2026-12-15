/* AI TAGS intro - classic script so it starts immediately, without waiting
   for Three.js / loaders to download and the 3D scenes to initialise.
   script.js waits for window.__introReady before building the heavy 3D scenes,
   so the intro animation has the CPU/GPU to itself and stays smooth. */
(function () {
  let release;
  window.__introReady = new Promise(function (resolve) {
    release = resolve;
  });
  // Safety net: never block the 3D scenes for more than 7 seconds.
  window.setTimeout(release, 7000);
  window.__releaseIntro = release;
})();

// ===== AI TAGS CINEMATIC PARTICLE + FLOATING WORD INTRO =====
(function () {
  const intro = document.getElementById("logoIntro");
  const canvas = document.getElementById("logoParticles");
  const logo = intro?.querySelector(".intro-logo");

  if (!intro || !canvas || !logo) {
    window.__releaseIntro();
    return;
  }

  // Keep the intro from replaying when returning from an internal page or refreshing.
  if (location.hash === "#home") {
    sessionStorage.setItem("aitagsLogoIntroPlayed", "yes");
  }

  if (sessionStorage.getItem("aitagsLogoIntroPlayed") === "yes") {
    intro.style.display = "none";
    document.body.style.overflow = "";
    window.__releaseIntro();
    return;
  }

  sessionStorage.setItem("aitagsLogoIntroPlayed", "yes");

  const ctx = canvas.getContext("2d");
  if (!ctx) {
    intro.style.display = "none";
    document.body.style.overflow = "";
    window.__releaseIntro();
    return;
  }

  let width = 0;
  let height = 0;
  let particles = [];
  let animationFrame = 0;
  let resizeTimer = 0;
  let wordTimer = 0;
  let finishTimer = 0;

  document.body.style.overflow = "hidden";
  logo.innerHTML = `
    <div class="intro-word-stage" aria-live="polite" aria-atomic="true">
      <span class="intro-word-kicker">AI TAGS INNOVATION</span>
      <strong class="intro-changing-word">INNOVATION</strong>
      <span class="intro-word-line">BUILDING THE DIGITAL FUTURE</span>
    </div>
  `;
  const wordStage = logo.querySelector(".intro-word-stage");
  const changingWord = logo.querySelector(".intro-changing-word");
  const words = ["INNOVATION", "TECHNOLOGY", "CREATIVITY", "DIGITAL FUTURE"];
  let wordIndex = 0;

  function createParticleTargets() {
    const offscreen = document.createElement("canvas");
    offscreen.width = width;
    offscreen.height = height;
    const octx = offscreen.getContext("2d", { willReadFrequently: true });
    if (!octx) return [];

    octx.fillStyle = "#102a43";
    octx.textAlign = "center";
    octx.textBaseline = "middle";

    const mainSize = Math.min(width * 0.13, 110);
    octx.font = `900 ${mainSize}px Arial, sans-serif`;
    octx.fillText("AI TAGS", width / 2, height / 2 - 35);

    octx.font = `800 ${Math.min(width * 0.045, 34)}px Arial, sans-serif`;
    octx.fillText("INNOVATION", width / 2, height / 2 + 45);

    const pixels = octx.getImageData(0, 0, width, height).data;
    const gap = width < 600 ? 8 : 9;
    const targets = [];

    for (let y = 0; y < height; y += gap) {
      for (let x = 0; x < width; x += gap) {
        if (pixels[(y * width + x) * 4 + 3] > 128) {
          targets.push({ x, y });
        }
      }
    }

    // Hard cap so low-end phones never draw thousands of dots.
    const maxParticles = width < 600 ? 700 : 1100;
    if (targets.length > maxParticles) {
      const step = targets.length / maxParticles;
      const thinned = [];
      for (let i = 0; i < maxParticles; i++) {
        thinned.push(targets[Math.floor(i * step)]);
      }
      return thinned;
    }

    return targets;
  }

  function resize() {
    const pixelRatio = Math.min(window.devicePixelRatio || 1, 1.25);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.round(width * pixelRatio);
    canvas.height = Math.round(height * pixelRatio);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

    const targets = createParticleTargets();
    particles = targets.map((target) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      targetX: target.x,
      targetY: target.y,
      size: Math.random() * 1.5 + 0.65,
      speed: Math.random() * 0.035 + 0.035,
    }));
  }

  function animateParticles() {
    ctx.clearRect(0, 0, width, height);

    // One path per layer instead of one per dot, and no shadowBlur
    // (shadowBlur on every dot was the main cause of the lag).
    ctx.beginPath();
    for (const particle of particles) {
      particle.x += (particle.targetX - particle.x) * particle.speed;
      particle.y += (particle.targetY - particle.y) * particle.speed;
      const r = particle.size * 2.4;
      ctx.moveTo(particle.x + r, particle.y);
      ctx.arc(particle.x, particle.y, r, 0, Math.PI * 2);
    }
    ctx.fillStyle = "rgba(22, 135, 184, 0.14)"; // soft glow halo
    ctx.fill();

    ctx.beginPath();
    for (const particle of particles) {
      ctx.moveTo(particle.x + particle.size, particle.y);
      ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
    }
    ctx.fillStyle = "#1687b8"; // bright core
    ctx.fill();

    animationFrame = requestAnimationFrame(animateParticles);
  }

  function showNextWord() {
    changingWord.classList.remove("is-visible");
    window.setTimeout(() => {
      wordIndex = (wordIndex + 1) % words.length;
      changingWord.textContent = words[wordIndex];
      changingWord.classList.add("is-visible");
    }, 220);
  }

  resize();
  animateParticles();
  function handleIntroResize() {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(resize, 120);
  }
  window.addEventListener("resize", handleIntroResize, { passive: true });

  // First let the particle logo assemble, then transition into floating words.
  window.setTimeout(() => {
    canvas.classList.add("intro-particles-fade");
    wordStage.classList.add("is-active");
    changingWord.classList.add("is-visible");
    wordTimer = window.setInterval(showNextWord, 850);
    // Canvas is invisible after the fade, so stop drawing it.
    window.setTimeout(() => cancelAnimationFrame(animationFrame), 700);
  }, 1450);

  finishTimer = window.setTimeout(() => {
    window.clearInterval(wordTimer);
    intro.classList.add("hide");
    window.setTimeout(() => {
      intro.style.display = "none";
      document.body.style.overflow = "";
      cancelAnimationFrame(animationFrame);
      window.removeEventListener("resize", handleIntroResize);
    }, 1500);
    // Start the heavy 3D scenes as the intro fades out.
    window.__releaseIntro();
  }, 5000);

  // Safety fallback: never leave the page scroll-locked if the tab is backgrounded.
  document.addEventListener("visibilitychange", function onVisibilityChange() {
    if (
      document.visibilityState === "visible" &&
      intro.classList.contains("hide")
    ) {
      window.clearInterval(wordTimer);
      window.clearTimeout(finishTimer);
      document.body.style.overflow = "";
      document.removeEventListener("visibilitychange", onVisibilityChange);
    }
  });
})();
