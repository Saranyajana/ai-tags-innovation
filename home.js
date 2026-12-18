/* =====================================================================
   AI TAGS INNOVATION — HOMEPAGE MOTION (index.html only)
   Pure visual effects. No content, forms, links or tracking logic here.
===================================================================== */
(() => {
  "use strict";

  const reduceMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;

  /* ---- glass cubes: add the six faces --------------------------------- */
  document.querySelectorAll(".cube").forEach((cube) => {
    cube.innerHTML = "<i></i><i></i><i></i><i></i><i></i><i></i>";
  });

  const hero = document.querySelector(".hero");
  const scene = document.querySelector(".hero .scene");

  /* ---- pause hero animations while it is off-screen ------------------- */
  if (hero && "IntersectionObserver" in window) {
    new IntersectionObserver(
      ([entry]) => {
        hero.classList.toggle("is-offscreen", !entry.isIntersecting);
      },
      { threshold: 0 },
    ).observe(hero);
  }

  /* ---- mouse parallax: the whole 3D scene follows the pointer --------- */
  const canHover = window.matchMedia("(hover: hover)").matches;

  if (hero && scene && canHover && !reduceMotion) {
    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;
    let frame = 0;

    const step = () => {
      frame = 0;
      currentX += (targetX - currentX) * 0.08;
      currentY += (targetY - currentY) * 0.08;

      scene.style.setProperty("--ry", currentX * 12 + "deg");
      scene.style.setProperty("--rx", currentY * -9 + "deg");

      if (
        Math.abs(targetX - currentX) > 0.001 ||
        Math.abs(targetY - currentY) > 0.001
      ) {
        frame = requestAnimationFrame(step);
      }
    };

    const kick = () => {
      if (!frame) frame = requestAnimationFrame(step);
    };

    hero.addEventListener(
      "pointermove",
      (event) => {
        const box = hero.getBoundingClientRect();
        targetX = (event.clientX - box.left) / box.width - 0.5;
        targetY = (event.clientY - box.top) / box.height - 0.5;
        kick();
      },
      { passive: true },
    );

    hero.addEventListener("pointerleave", () => {
      targetX = 0;
      targetY = 0;
      kick();
    });
  }
})();
