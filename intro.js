(() => {
  const isHomePage =
    window.location.pathname === "/" ||
    window.location.pathname.endsWith("/index.html");

  if (!isHomePage) return;

  if (sessionStorage.getItem("introShown")) return;

  sessionStorage.setItem("introShown", "true");

  if (document.getElementById("brandIntro")) return;

  const intro = document.createElement("div");
  intro.id = "brandIntro";

  intro.innerHTML = `
    <canvas id="introCanvas"></canvas>

    <div class="intro-vignette"></div>
    <div class="intro-portal"></div>
    <div class="intro-portal inner"></div>

    <div class="intro-logo-stage">
      <div class="intro-emblem">
        <span>AI</span>
      </div>

      <div class="intro-wordmark">
        <h1>AI TAGS</h1>
        <p>INNOVATION</p>
      </div>

      <div class="intro-underline"></div>
    </div>

    <div class="intro-tagline">
      INNOVATION <span>·</span> TECHNOLOGY <span>·</span> CREATIVITY
    </div>

    <div class="intro-flash"></div>
  `;

  const style = document.createElement("style");
  style.textContent = `
    #brandIntro {
      position: fixed;
      inset: 0;
      z-index: 999999;
      overflow: hidden;
      display: grid;
      place-items: center;
      background:
        radial-gradient(ellipse at 50% 48%, #23638a 0%, #17466e 30%, #102e56 65%, #183b69 100%);
      animation: introEnd .55s ease 2.55s forwards;
    }

    #introCanvas {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
    }

    .intro-vignette {
      position: absolute;
      inset: 0;
      background:
        radial-gradient(ellipse at center, transparent 25%, #10284955 75%, #10284988 100%);
    }

    .intro-portal {
      position: absolute;
      width: min(65vw, 520px);
      aspect-ratio: 1;
      border-radius: 50%;
      border: 2px solid transparent;
      border-top-color: #83f5ff;
      border-right-color: #9571ff;
      box-shadow: 0 0 22px #2ceaff55, inset 0 0 22px #5e7bff22;
      opacity: 0;
      animation:
        portalOpen 1s cubic-bezier(.16,1,.3,1) .15s forwards,
        portalSpin 8s linear 1.15s infinite;
    }

    .intro-portal.inner {
      width: min(54vw, 430px);
      border-width: 1px;
      border-style: dashed;
      border-color: #83eaff66;
      animation:
        portalOpen .9s ease .3s forwards,
        portalReverse 12s linear 1.2s infinite;
    }

    .intro-logo-stage {
      position: relative;
      z-index: 4;
      display: flex;
      align-items: center;
      gap: 22px;
      opacity: 0;
      transform: perspective(900px) rotateX(18deg) scale(.55);
      filter: blur(12px);
      animation: logoBuild .9s cubic-bezier(.16,1,.3,1) .75s forwards;
    }

    .intro-emblem {
      position: relative;
      width: 88px;
      height: 88px;
      flex: 0 0 88px;
      display: grid;
      place-items: center;
      border-radius: 24px;
      background: linear-gradient(145deg, #5deeff, #4779ed 55%, #9b66ff);
      box-shadow:
        0 0 22px #46eaffaa,
        0 0 55px #5a74ff77,
        inset 0 0 15px #ffffff66;
      transform: rotate(-8deg);
    }

    .intro-emblem::before {
      content: "";
      position: absolute;
      inset: -6px;
      border-radius: 29px;
      border: 1px solid #b4faffaa;
      box-shadow: 0 0 15px #45eaff77;
    }

    .intro-emblem span {
      color: white;
      font-size: 43px;
      font-weight: 950;
      letter-spacing: -5px;
      text-shadow: 0 3px 15px #174a8a;
      transform: rotate(8deg);
    }

    .intro-wordmark h1 {
      margin: 0;
      color: #fff;
      font-size: clamp(30px, 5.5vw, 48px);
      font-weight: 900;
      letter-spacing: 3px;
      text-shadow: 0 0 22px #54eaff99, 0 3px 8px #071b38;
    }

    .intro-wordmark p {
      margin: 8px 0 0;
      color: #8cf3ff;
      font-size: 13px;
      font-weight: 700;
      letter-spacing: 9px;
      text-shadow: 0 0 16px #39eaff;
    }

    .intro-underline {
      position: absolute;
      left: 0;
      bottom: -22px;
      width: 100%;
      height: 2px;
      background: linear-gradient(90deg, transparent, #5ef4ff, #a279ff, transparent);
      box-shadow: 0 0 18px #55eaff;
      transform: scaleX(0);
      animation: underlineBuild .65s ease 1.35s forwards;
    }

    .intro-tagline {
      position: absolute;
      z-index: 5;
      bottom: 16%;
      color: #d6f4ff;
      font-size: 9px;
      letter-spacing: 4px;
      opacity: 0;
      animation: taglineBuild .45s ease 1.65s forwards;
    }

    .intro-tagline span {
      color: #a98aff;
      padding: 0 5px;
    }

    .intro-flash {
      position: absolute;
      inset: 0;
      z-index: 6;
      pointer-events: none;
      background: radial-gradient(circle, #b7faffaa, transparent 60%);
      opacity: 0;
      animation: finalFlash .4s ease 2.3s;
    }

    @keyframes portalOpen {
      from { opacity: 0; scale: .25; }
      to { opacity: .85; scale: 1; }
    }

    @keyframes portalSpin {
      to { rotate: 360deg; }
    }

    @keyframes portalReverse {
      to { rotate: -360deg; }
    }

    @keyframes logoBuild {
      to {
        opacity: 1;
        transform: perspective(900px) rotateX(0) scale(1);
        filter: blur(0);
      }
    }

    @keyframes underlineBuild {
      to { transform: scaleX(1); }
    }

    @keyframes taglineBuild {
      to { opacity: .9; }
    }

    @keyframes finalFlash {
      0% { opacity: 0; }
      40% { opacity: .65; }
      100% { opacity: 0; }
    }

    @keyframes introEnd {
      to { opacity: 0; visibility: hidden; }
    }

    @media(max-width:480px) {
      .intro-logo-stage { gap: 14px; }
      .intro-emblem { width: 64px; height: 64px; flex-basis: 64px; border-radius: 18px; }
      .intro-emblem span { font-size: 32px; }
      .intro-wordmark h1 { font-size: 26px; letter-spacing: 2px; }
      .intro-wordmark p { font-size: 9px; letter-spacing: 5px; }
      .intro-tagline { font-size: 7px; letter-spacing: 2px; }
    }

    @media(prefers-reduced-motion:reduce) {
      #brandIntro { animation: introEnd .1s ease .1s forwards; }
      .intro-logo-stage { opacity: 1; filter: none; transform: none; animation: none; }
    }
  `;

  document.head.appendChild(style);
  document.body.prepend(intro);

  const canvas = intro.querySelector("#introCanvas");
  const ctx = canvas.getContext("2d");

  let width,
    height,
    particles = [];
  let animationFrame;

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    canvas.style.width = width + "px";
    canvas.style.height = height + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    particles = Array.from({ length: 100 }, () => ({
      angle: Math.random() * Math.PI * 2,
      radius: 40 + Math.random() * Math.max(width, height) * 0.55,
      speed: 0.003 + Math.random() * 0.009,
      size: 0.5 + Math.random() * 2,
      alpha: 0.2 + Math.random() * 0.7,
    }));
  }

  function draw() {
    ctx.clearRect(0, 0, width, height);

    const cx = width / 2;
    const cy = height / 2;

    const elapsed = (performance.now() - startTime) / 1000;
    const pulse = 1 + Math.sin(elapsed * 4) * 0.04;

    const glow = ctx.createRadialGradient(
      cx,
      cy,
      5,
      cx,
      cy,
      Math.min(width, height) * 0.55,
    );
    glow.addColorStop(0, "rgba(75,225,255,0.16)");
    glow.addColorStop(0.5, "rgba(115,100,255,0.07)");
    glow.addColorStop(1, "rgba(35,90,160,0)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, width, height);

    particles.forEach((p) => {
      p.angle += p.speed;
      const x = cx + Math.cos(p.angle) * p.radius * pulse;
      const y = cy + Math.sin(p.angle) * p.radius * pulse;

      ctx.beginPath();
      ctx.arc(x, y, p.size, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(116,239,255," + p.alpha + ")";
      ctx.shadowBlur = 12;
      ctx.shadowColor = "#42eaff";
      ctx.fill();
    });

    ctx.shadowBlur = 0;

    if (elapsed < 2.8) {
      animationFrame = requestAnimationFrame(draw);
    }
  }

  const startTime = performance.now();
  resize();
  draw();

  window.addEventListener("resize", resize);

  setTimeout(() => {
    cancelAnimationFrame(animationFrame);
    window.removeEventListener("resize", resize);
    intro.remove();
    style.remove();
  }, 3200);
})();
