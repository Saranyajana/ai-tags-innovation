import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.128.0/build/three.module.js";

import { GLTFLoader } from "https://cdn.jsdelivr.net/npm/three@0.128.0/examples/jsm/loaders/GLTFLoader.js";

import { KTX2Loader } from "https://cdn.jsdelivr.net/npm/three@0.128.0/examples/jsm/loaders/KTX2Loader.js";

import { MeshoptDecoder } from "https://cdn.jsdelivr.net/npm/three@0.128.0/examples/jsm/libs/meshopt_decoder.module.js";

window.THREE = THREE;
document.addEventListener("DOMContentLoaded", function () {
  // Homepage service card animation
  const civilButton = document.querySelector(".civil-card");
  const softwareButton = document.querySelector(".software-card");

  if (civilButton) {
    civilButton.addEventListener("click", function (event) {
      event.preventDefault();
      civilButton.classList.add("active");

      setTimeout(function () {
        window.location.href = "civil.html";
      }, 700);
    });
  }

  if (softwareButton) {
    softwareButton.addEventListener("click", function (event) {
      event.preventDefault();
      softwareButton.classList.add("active");

      setTimeout(function () {
        window.location.href = softwareButton.getAttribute("href");
      }, 700);
    });
  }

  function showEnquiryMessage(form, message, type) {
    let notification = form.querySelector(".enquiry-message");

    if (!notification) {
      notification = document.createElement("div");
      notification.className = "enquiry-message";
      notification.style.cssText = `
      padding: 15px 20px;
      margin-top: 15px;
      border-radius: 12px;
      font-size: 15px;
      text-align: center;
      font-weight: 600;
      opacity: 0;
      transform: translateY(10px);
      transition: all 0.3s ease;
    `;
      form.appendChild(notification);
    }

    notification.textContent = message;
    notification.style.background = type === "success" ? "#e8fff1" : "#fff0f0";
    notification.style.color = type === "success" ? "#087a3d" : "#c62828";

    requestAnimationFrame(() => {
      notification.style.opacity = "1";
      notification.style.transform = "translateY(0)";
    });

    clearTimeout(notification.hideTimer);

    notification.hideTimer = setTimeout(() => {
      notification.style.opacity = "0";
      notification.style.transform = "translateY(10px)";
    }, 3000);
  }

  // Enquiry form backend connection
  async function submitEnquiry(form, serviceName) {
    form.addEventListener("submit", async function (event) {
      event.preventDefault();

      const formData = new FormData(form);

      const enquiry = {
        customerName: formData.get("customerName"),
        phoneNumber: formData.get("customerPhone"),
        serviceType:
          formData.get("civilService") ||
          formData.get("softwareService") ||
          serviceName,
        projectDetails: formData.get("projectDetails"),
      };

      try {
        const response = await fetch(
          "https://ai-tags-backend.onrender.com/api/enquiries",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify(enquiry),
          },
        );

        if (!response.ok) {
          throw new Error("Enquiry submission failed");
        }

        showEnquiryMessage(
          form,
          "Your enquiry has been submitted successfully!",
          "success",
        );

        form.reset();
      } catch (error) {
        showEnquiryMessage(
          form,
          "Unable to submit enquiry. Please try again.",
          "error",
        );

        console.error(error);
      }
    });
  }

  const civilForm = document.getElementById("civilEnquiryForm");
  const softwareForm = document.getElementById("softwareEnquiryForm");

  if (civilForm) {
    submitEnquiry(civilForm, "Civil");
  }

  if (softwareForm) {
    submitEnquiry(softwareForm, "Software");
  }
});

const consentBanner = document.getElementById("visitorConsentBanner");

const acceptTracking = document.getElementById("acceptVisitorTracking");
const rejectTracking = document.getElementById("rejectVisitorTracking");

const consentChoice = localStorage.getItem("visitorAnalyticsConsent");

if (consentBanner && consentChoice === null) {
  consentBanner.style.display = "block";
}

if (acceptTracking) {
  acceptTracking.addEventListener("click", () => {
    localStorage.setItem("visitorAnalyticsConsent", "accepted");

    if (consentBanner) {
      consentBanner.style.display = "none";
    }

    trackWebsiteVisit();
  });
}

if (rejectTracking) {
  rejectTracking.addEventListener("click", () => {
    localStorage.setItem("visitorAnalyticsConsent", "rejected");

    if (consentBanner) {
      consentBanner.style.display = "none";
    }
  });
}
if (consentChoice === "accepted") {
  window.addEventListener(
    "load",
    () => {
      if ("requestIdleCallback" in window) {
        requestIdleCallback(() => trackWebsiteVisit(), {
          timeout: 2000,
        });
      } else {
        setTimeout(trackWebsiteVisit, 1500);
      }
    },
    { once: true },
  );
}

function getAnonymousVisitorId() {
  let visitorId = localStorage.getItem("aitagVisitorId");

  if (!visitorId) {
    visitorId = crypto.randomUUID();

    localStorage.setItem("aitagVisitorId", visitorId);
  }

  return visitorId;
}
async function trackWebsiteVisit() {
  if (localStorage.getItem("visitorAnalyticsConsent") !== "accepted") {
    return;
  }

  // Track only Home page
  const currentPath = window.location.pathname.toLowerCase();

  const isHomePage = currentPath === "/" || currentPath.endsWith("/index.html");

  if (!isHomePage) {
    return;
  }

  const visitorData = {
    visitorId: getAnonymousVisitorId(),
    pagePath: "/",
    eventType: "PAGE_VIEW",
  };

  try {
    const response = await fetch(
      "https://ai-tags-backend.onrender.com/api/visitors/track",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(visitorData),
      },
    );

    if (!response.ok) {
      console.error("Visitor tracking failed:", response.status);
    }
  } catch (error) {
    console.error("Visitor tracking error:", error);
  }
}

/* ===== INTERACTIVE 3D CARD TILT ===== */

document.querySelectorAll(".selection-card").forEach((card) => {
  card.addEventListener("mousemove", (event) => {
    const rect = card.getBoundingClientRect();

    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;

    const centerX = rect.width / 2;
    const centerY = rect.height / 2;

    const rotateX = ((centerY - y) / centerY) * 10;
    const rotateY = ((x - centerX) / centerX) * 10;

    card.style.transform = `perspective(900px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-8px)`;
  });

  card.addEventListener("mouseleave", () => {
    card.style.transform = "perspective(900px) rotateX(0deg) rotateY(0deg)";
  });
});

/* ===== SCROLL REVEAL ANIMATION ===== */

const revealElements = document.querySelectorAll(
  ".selection-card, .choose-title, .locations",
);

const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("reveal-visible");
      }
    });
  },
  { threshold: 0.15 },
);

revealElements.forEach((element) => {
  element.classList.add("reveal-hidden");
  revealObserver.observe(element);
});

/* ===== ABOUT CARDS 3D TILT ===== */

document.querySelectorAll(".about-card").forEach((card) => {
  card.addEventListener("mousemove", (event) => {
    const rect = card.getBoundingClientRect();

    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;

    const rotateX = ((rect.height / 2 - y) / (rect.height / 2)) * 7;
    const rotateY = ((x - rect.width / 2) / (rect.width / 2)) * 7;

    card.style.transform = `perspective(900px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-8px)`;
  });

  card.addEventListener("mouseleave", () => {
    card.style.transform = "";
  });
});

/* ===== CIVIL SERVICE 3D TILT ===== */

document.querySelectorAll(".service-card").forEach((card) => {
  card.addEventListener("mousemove", (event) => {
    const rect = card.getBoundingClientRect();

    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;

    const rotateX = ((rect.height / 2 - y) / (rect.height / 2)) * 7;
    const rotateY = ((x - rect.width / 2) / (rect.width / 2)) * 7;

    card.style.transform = `perspective(900px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-8px)`;
  });

  card.addEventListener("mouseleave", () => {
    card.style.transform = "";
  });
});

const civilBuilding = document.querySelector(".civil-building-image");

if (civilBuilding) {
  civilBuilding.addEventListener("mousemove", (event) => {
    const rect = civilBuilding.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width;
    const y = (event.clientY - rect.top) / rect.height;

    const rotateY = (x - 0.5) * 16;
    const rotateX = (0.5 - y) * 10;

    civilBuilding.style.animation = "none";
    civilBuilding.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale(1.04)`;
  });
  console.log("Civil building 3D effect loaded");
  civilBuilding.addEventListener("mouseleave", () => {
    civilBuilding.style.transform = "";
    civilBuilding.style.animation = "";
  });
}

/* ===== PREMIUM 3D CIVIL BUILDING ===== */
(function () {
  const canvas = document.getElementById("civilBuildingCanvas");
  if (!canvas || !window.THREE) return;

  const THREE = window.THREE;
  const scene = new THREE.Scene();

  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
  camera.position.set(7, 5, 9);
  camera.lookAt(0, 2.4, 0);

  const renderer = new THREE.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
  });

  renderer.setPixelRatio(
    Math.min(window.devicePixelRatio, window.innerWidth < 768 ? 1.25 : 1.7),
  );
  renderer.setClearColor(0x000000, 0);

  if ("outputColorSpace" in renderer) {
    renderer.outputColorSpace = THREE.SRGBColorSpace;
  }

  const building = new THREE.Group();
  scene.add(building);

  // Premium materials
  const glass = new THREE.MeshPhysicalMaterial({
    color: 0x102f50,
    metalness: 0.65,
    roughness: 0.19,
    transparent: true,
    opacity: 0.94,
    clearcoat: 1,
    clearcoatRoughness: 0.12,
  });

  const darkMetal = new THREE.MeshStandardMaterial({
    color: 0x101c2b,
    metalness: 0.85,
    roughness: 0.25,
  });

  const windowMaterials = [
    new THREE.MeshStandardMaterial({
      color: 0x45caff,
      emissive: 0x0879c8,
      emissiveIntensity: 0.75,
      metalness: 0.35,
      roughness: 0.18,
    }),
    new THREE.MeshStandardMaterial({
      color: 0x163d60,
      emissive: 0x031c35,
      emissiveIntensity: 0.3,
      metalness: 0.5,
      roughness: 0.22,
    }),
    new THREE.MeshStandardMaterial({
      color: 0xffd58a,
      emissive: 0x9b5b18,
      emissiveIntensity: 0.45,
      metalness: 0.2,
      roughness: 0.3,
    }),
  ];

  function addBox(parent, w, h, d, material, x, y, z) {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  }

  // Main tower with stepped upper floors
  const towerLevels = [
    { y: 0.45, h: 0.9, w: 2.8, d: 2.0 },
    { y: 1.35, h: 0.9, w: 2.65, d: 1.9 },
    { y: 2.25, h: 0.9, w: 2.5, d: 1.8 },
    { y: 3.15, h: 0.9, w: 2.35, d: 1.7 },
    { y: 4.05, h: 0.9, w: 2.2, d: 1.6 },
    { y: 4.95, h: 0.9, w: 2.0, d: 1.5 },
  ];

  towerLevels.forEach((level) => {
    addBox(building, level.w, level.h, level.d, glass, 0, level.y, 0);

    // Front glass window grid
    const columns = 6;
    const rows = 3;
    const winW = level.w / (columns + 0.8);
    const winH = 0.19;

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < columns; c++) {
        const material =
          windowMaterials[Math.floor(Math.random() * windowMaterials.length)];

        addBox(
          building,
          winW * 0.72,
          winH,
          0.025,
          material,
          -level.w / 2 + 0.24 + c * (level.w / 6.8),
          level.y - 0.3 + r * 0.29,
          level.d / 2 + 0.018,
        );
      }
    }

    // Side windows
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 4; c++) {
        addBox(
          building,
          0.025,
          0.2,
          0.22,
          windowMaterials[(r + c) % 2],
          level.w / 2 + 0.018,
          level.y - 0.3 + r * 0.29,
          -level.d / 2 + 0.25 + c * 0.36,
        );
      }
    }

    // Floor separator
    addBox(
      building,
      level.w + 0.08,
      0.045,
      level.d + 0.08,
      darkMetal,
      0,
      level.y - level.h / 2,
      0,
    );
  });

  // Vertical architectural fins
  for (let i = 0; i < 5; i++) {
    const x = -1.05 + i * 0.52;
    addBox(building, 0.035, 5.7, 0.045, darkMetal, x, 2.95, 1.02);
  }

  // Rooftop crown
  addBox(building, 1.5, 0.18, 1.2, darkMetal, 0, 5.45, 0);
  addBox(building, 0.9, 0.55, 0.75, glass, 0, 5.78, 0);

  // Antenna
  const antenna = new THREE.Mesh(
    new THREE.CylinderGeometry(0.018, 0.035, 0.8, 12),
    new THREE.MeshStandardMaterial({
      color: 0x9ddfff,
      metalness: 0.9,
      roughness: 0.2,
    }),
  );
  antenna.position.set(0, 6.42, 0);
  building.add(antenna);

  // Podium and entrance
  addBox(building, 3.7, 0.55, 2.8, darkMetal, 0, -0.25, 0);
  addBox(
    building,
    1.0,
    0.42,
    0.08,
    new THREE.MeshStandardMaterial({
      color: 0x00cfff,
      emissive: 0x0077bb,
      emissiveIntensity: 1.2,
    }),
    0,
    -0.22,
    1.44,
  );

  // Ground platform
  const platform = new THREE.Mesh(
    new THREE.CylinderGeometry(2.8, 3.0, 0.12, 96),
    new THREE.MeshStandardMaterial({
      color: 0x071a2d,
      metalness: 0.75,
      roughness: 0.3,
      emissive: 0x00284a,
      emissiveIntensity: 0.5,
    }),
  );
  platform.position.y = -0.62;
  building.add(platform);

  // Glowing circular rings
  const ringMaterial = new THREE.MeshBasicMaterial({
    color: 0x00cfff,
    transparent: true,
    opacity: 0.75,
  });

  const ring1 = new THREE.Mesh(
    new THREE.TorusGeometry(2.55, 0.018, 8, 100),
    ringMaterial,
  );
  ring1.rotation.x = Math.PI / 2;
  ring1.position.y = -0.54;
  building.add(ring1);

  const ring2 = new THREE.Mesh(
    new THREE.TorusGeometry(3.0, 0.012, 8, 100),
    ringMaterial.clone(),
  );
  ring2.rotation.x = Math.PI / 2;
  ring2.position.y = -0.52;
  building.add(ring2);

  // Floating particles
  const particlePositions = [];
  for (let i = 0; i < 150; i++) {
    particlePositions.push(
      (Math.random() - 0.5) * 8,
      Math.random() * 7,
      (Math.random() - 0.5) * 8,
    );
  }

  const particleGeometry = new THREE.BufferGeometry();
  particleGeometry.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(particlePositions, 3),
  );

  const particles = new THREE.Points(
    particleGeometry,
    new THREE.PointsMaterial({
      color: 0x42cfff,
      size: 0.035,
      transparent: true,
      opacity: 0.8,
    }),
  );
  scene.add(particles);

  // Lighting
  scene.add(new THREE.AmbientLight(0xffffff, 1.4));

  const keyLight = new THREE.DirectionalLight(0xffffff, 2.2);
  keyLight.position.set(5, 8, 6);
  scene.add(keyLight);

  const blueLight = new THREE.PointLight(0x008cff, 4, 20);
  blueLight.position.set(-4, 4, 4);
  scene.add(blueLight);

  const rimLight = new THREE.PointLight(0x00eaff, 3, 18);
  rimLight.position.set(4, 3, -4);
  scene.add(rimLight);

  // Resize
  function resizeBuilding() {
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    if (!width || !height) return;

    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  }

  window.addEventListener("resize", resizeBuilding);
  resizeBuilding();

  let targetX = -0.08;
  let targetY = 0;

  canvas.addEventListener("pointermove", (event) => {
    const rect = canvas.getBoundingClientRect();
    targetY = ((event.clientX - rect.left) / rect.width - 0.5) * 0.55;
    targetX = ((event.clientY - rect.top) / rect.height - 0.5) * 0.22;
  });

  canvas.addEventListener("pointerleave", () => {
    targetX = -0.08;
    targetY = 0;
  });
  let buildingAnimationId = null;
  let buildingVisible = true;

  function animateBuilding() {
    if (!buildingVisible) {
      buildingAnimationId = null;
      return;
    }

    buildingAnimationId = requestAnimationFrame(animateBuilding);

    const time = performance.now() * 0.001;

    building.rotation.y += (targetY - building.rotation.y) * 0.035;
    building.rotation.x += (targetX - building.rotation.x) * 0.035;

    ring1.rotation.z += 0.004;
    ring2.rotation.z -= 0.003;

    particles.rotation.y += 0.0008;
    platform.material.emissiveIntensity = 0.35 + Math.sin(time * 1.8) * 0.2;

    renderer.render(scene, camera);
  }

  const buildingObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      buildingVisible = entry.isIntersecting;

      if (buildingVisible && buildingAnimationId === null) {
        animateBuilding();
      }
    });
  });

  buildingObserver.observe(canvas);

  animateBuilding();
})();
/* ===== PREMIUM 3D SOFTWARE LAPTOP ===== */
(function () {
  const canvas = document.getElementById("softwareLaptopCanvas");
  if (!canvas || !window.THREE) return;

  const THREE = window.THREE;
  const scene = new THREE.Scene();

  const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 100);
  camera.position.set(4.5, 3.0, 7.5);
  camera.lookAt(0, 0.9, 0);

  const renderer = new THREE.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
  });

  renderer.setPixelRatio(
    Math.min(window.devicePixelRatio, window.innerWidth < 768 ? 1.25 : 1.7),
  );
  renderer.setClearColor(0x000000, 0);

  const laptop = new THREE.Group();
  scene.add(laptop);

  // Laptop materials
  const aluminium = new THREE.MeshStandardMaterial({
    color: 0x8799ad,
    metalness: 0.92,
    roughness: 0.23,
  });

  const darkAluminium = new THREE.MeshStandardMaterial({
    color: 0x172638,
    metalness: 0.85,
    roughness: 0.25,
  });

  const cyan = new THREE.MeshBasicMaterial({
    color: 0x00cfff,
  });

  // Laptop base
  const base = new THREE.Mesh(
    new THREE.BoxGeometry(3.5, 0.16, 2.25),
    aluminium,
  );
  base.position.y = 0;
  laptop.add(base);

  // Bottom dark layer
  const bottom = new THREE.Mesh(
    new THREE.BoxGeometry(3.42, 0.06, 2.18),
    darkAluminium,
  );
  bottom.position.y = -0.09;
  laptop.add(bottom);

  // Glowing base outline
  const baseOutline = new THREE.LineSegments(
    new THREE.EdgesGeometry(new THREE.BoxGeometry(3.52, 0.17, 2.27)),
    cyan,
  );
  baseOutline.position.y = 0;
  laptop.add(baseOutline);

  // Keyboard area
  const keyboardPlate = new THREE.Mesh(
    new THREE.BoxGeometry(2.85, 0.025, 1.05),
    darkAluminium,
  );
  keyboardPlate.position.set(0, 0.095, 0.12);
  laptop.add(keyboardPlate);

  // Keyboard keys
  const keyMaterial = new THREE.MeshStandardMaterial({
    color: 0x26384c,
    metalness: 0.5,
    roughness: 0.4,
    emissive: 0x00314a,
    emissiveIntensity: 0.25,
  });

  for (let row = 0; row < 5; row++) {
    for (let col = 0; col < 14; col++) {
      const key = new THREE.Mesh(
        new THREE.BoxGeometry(0.16, 0.035, 0.135),
        keyMaterial,
      );

      key.position.set(-1.05 + col * 0.16, 0.125, -0.28 + row * 0.17);

      laptop.add(key);
    }
  }

  // Touchpad
  const touchpad = new THREE.Mesh(
    new THREE.BoxGeometry(0.85, 0.012, 0.42),
    new THREE.MeshStandardMaterial({
      color: 0x536b82,
      metalness: 0.8,
      roughness: 0.3,
    }),
  );
  touchpad.position.set(0, 0.095, 0.83);
  laptop.add(touchpad);

  // Hinge
  const hinge = new THREE.Mesh(
    new THREE.CylinderGeometry(0.055, 0.055, 2.7, 32),
    darkAluminium,
  );
  hinge.rotation.z = Math.PI / 2;
  hinge.position.set(0, 0.12, -0.92);
  laptop.add(hinge);

  // Screen frame
  const screenFrame = new THREE.Mesh(
    new THREE.BoxGeometry(3.5, 2.25, 0.13),
    darkAluminium,
  );
  screenFrame.position.set(0, 1.18, -1.02);
  screenFrame.rotation.x = -0.1;
  laptop.add(screenFrame);

  // Screen border
  const screenBorder = new THREE.LineSegments(
    new THREE.EdgesGeometry(new THREE.BoxGeometry(3.52, 2.27, 0.14)),
    cyan,
  );
  screenBorder.position.copy(screenFrame.position);
  screenBorder.rotation.copy(screenFrame.rotation);
  laptop.add(screenBorder);

  // High-resolution coding screen texture
  const screenCanvas = document.createElement("canvas");
  screenCanvas.width = 2048;
  screenCanvas.height = 1280;

  const ctx = screenCanvas.getContext("2d");

  function drawCodeScreen() {
    ctx.fillStyle = "#071321";
    ctx.fillRect(0, 0, 2048, 1280);

    // Top bar
    ctx.fillStyle = "#101f32";
    ctx.fillRect(0, 0, 2048, 90);

    ctx.fillStyle = "#00d9ff";
    ctx.font = "bold 36px Arial";
    ctx.fillText("AI TAGS INNOVATION", 65, 58);

    // Window controls
    ["#ff5f56", "#ffbd2e", "#27c93f"].forEach((color, i) => {
      ctx.beginPath();
      ctx.fillStyle = color;
      ctx.arc(1900 + i * 38, 44, 12, 0, Math.PI * 2);
      ctx.fill();
    });

    // Sidebar
    ctx.fillStyle = "#0d1b2c";
    ctx.fillRect(0, 90, 270, 1190);

    ctx.fillStyle = "#7e9ab5";
    ctx.font = "28px Arial";
    [
      "EXPLORER",
      "index.html",
      "style.css",
      "script.js",
      "components",
      "services",
      "projects",
      "database",
    ].forEach((item, i) => {
      ctx.fillText(item, 35, 165 + i * 85);
    });

    // Code editor
    const codeLines = [
      ["const", " createWebsite = () => {"],
      ["  const", " company = 'AI TAGS';"],
      ["  const", " services = ["],
      ["    ", "'Software Development',"],
      ["    ", "'Civil Construction',"],
      ["    ", "'Digital Marketing'"],
      ["  ];"],
      ["  return", " buildExperience(services);"],
      ["};"],
      ["async function", " launchProject() {"],
      ["  await", " design.create();"],
      ["  await", " technology.build();"],
      ["  return", " innovation;"],
      ["}"],
    ];

    let y = 190;

    codeLines.forEach((line, i) => {
      ctx.fillStyle = "#647d99";
      ctx.font = "25px monospace";
      ctx.fillText(String(i + 1).padStart(2, "0"), 315, y);

      ctx.fillStyle = i % 3 === 0 ? "#c792ea" : "#6bdcff";
      ctx.font = "bold 29px monospace";
      ctx.fillText(line[0], 390, y);

      ctx.fillStyle = "#d7e7f5";
      ctx.font = "29px monospace";
      ctx.fillText(line[1], 390 + ctx.measureText(line[0]).width, y);

      y += 72;
    });

    // Right side mini dashboard
    ctx.fillStyle = "#10253b";
    ctx.fillRect(1450, 150, 520, 950);

    ctx.fillStyle = "#00d9ff";
    ctx.font = "bold 34px Arial";
    ctx.fillText("PROJECT STATUS", 1500, 220);

    const bars = [450, 620, 520, 760, 680];
    bars.forEach((height, i) => {
      ctx.fillStyle = "#153d5d";
      ctx.fillRect(1510 + i * 82, 850 - height * 0.45, 42, height * 0.45);

      ctx.fillStyle = "#00cfff";
      ctx.fillRect(1510 + i * 82, 850 - height * 0.45, 42, height * 0.45);
    });

    ctx.fillStyle = "#70e5b4";
    ctx.font = "bold 30px Arial";
    ctx.fillText("SYSTEM ONLINE", 1500, 1020);
  }

  drawCodeScreen();

  const screenTexture = new THREE.CanvasTexture(screenCanvas);
  if ("colorSpace" in screenTexture) {
    screenTexture.colorSpace = THREE.SRGBColorSpace;
  } else {
    screenTexture.encoding = THREE.sRGBEncoding;
  }

  const display = new THREE.Mesh(
    new THREE.PlaneGeometry(3.22, 1.98),
    new THREE.MeshBasicMaterial({
      map: screenTexture,
      toneMapped: false,
    }),
  );

  display.position.set(0, 1.19, -0.944);
  display.rotation.x = -0.1;
  laptop.add(display);

  // Camera at top of screen
  const cameraDot = new THREE.Mesh(
    new THREE.SphereGeometry(0.025, 16, 16),
    new THREE.MeshBasicMaterial({ color: 0x00dfff }),
  );
  cameraDot.position.set(0, 2.22, -0.94);
  laptop.add(cameraDot);

  // Floating holographic information panels
  const holograms = [];

  function createHologram(x, y, z) {
    const group = new THREE.Group();

    const panel = new THREE.Mesh(
      new THREE.BoxGeometry(0.8, 1.1, 0.035),
      new THREE.MeshStandardMaterial({
        color: 0x06345b,
        metalness: 0.5,
        roughness: 0.25,
        transparent: true,
        opacity: 0.72,
        emissive: 0x003c70,
        emissiveIntensity: 0.5,
      }),
    );

    group.add(panel);

    const outline = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.BoxGeometry(0.83, 1.13, 0.04)),
      cyan,
    );
    group.add(outline);

    for (let i = 0; i < 5; i++) {
      const line = new THREE.Mesh(
        new THREE.BoxGeometry(0.42 + Math.random() * 0.2, 0.025, 0.012),
        cyan,
      );
      line.position.set(-0.02, 0.34 - i * 0.16, 0.03);
      group.add(line);
    }

    group.position.set(x, y, z);
    scene.add(group);
    holograms.push(group);
  }

  createHologram(-2.3, 1.6, -0.2);
  createHologram(2.3, 1.5, -0.2);

  // Premium circular platform
  const platform = new THREE.Mesh(
    new THREE.CylinderGeometry(2.45, 2.65, 0.14, 96),
    new THREE.MeshStandardMaterial({
      color: 0x0b2037,
      metalness: 0.85,
      roughness: 0.25,
      emissive: 0x00345c,
      emissiveIntensity: 0.6,
    }),
  );
  platform.position.y = -0.65;
  scene.add(platform);

  const platformRing = new THREE.Mesh(
    new THREE.TorusGeometry(2.42, 0.025, 8, 100),
    cyan,
  );
  platformRing.rotation.x = Math.PI / 2;
  platformRing.position.y = -0.56;
  scene.add(platformRing);

  const energyRing = new THREE.Mesh(
    new THREE.TorusGeometry(2.9, 0.012, 8, 100),
    new THREE.MeshBasicMaterial({
      color: 0x008cff,
      transparent: true,
      opacity: 0.65,
    }),
  );
  energyRing.rotation.x = 1.15;
  energyRing.position.y = 0.7;
  scene.add(energyRing);

  // Particles
  const positions = [];
  for (let i = 0; i < 130; i++) {
    positions.push(
      (Math.random() - 0.5) * 8,
      Math.random() * 4,
      (Math.random() - 0.5) * 6,
    );
  }

  const particleGeometry = new THREE.BufferGeometry();
  particleGeometry.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(positions, 3),
  );

  const particles = new THREE.Points(
    particleGeometry,
    new THREE.PointsMaterial({
      color: 0x00cfff,
      size: 0.035,
      transparent: true,
      opacity: 0.8,
    }),
  );
  scene.add(particles);

  // Lighting
  scene.add(new THREE.AmbientLight(0xffffff, 1.5));

  const mainLight = new THREE.DirectionalLight(0xffffff, 2.2);
  mainLight.position.set(4, 6, 5);
  scene.add(mainLight);

  const blueLight = new THREE.PointLight(0x008cff, 4, 20);
  blueLight.position.set(-4, 3, 4);
  scene.add(blueLight);

  const cyanLight = new THREE.PointLight(0x00ffff, 3, 20);
  cyanLight.position.set(4, 2, -4);
  scene.add(cyanLight);

  // Resize
  function resizeLaptop() {
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    if (!width || !height) return;

    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  }

  window.addEventListener("resize", resizeLaptop);
  resizeLaptop();

  let targetX = -0.1;
  let targetY = 0;

  canvas.addEventListener("pointermove", (event) => {
    const rect = canvas.getBoundingClientRect();
    targetY = ((event.clientX - rect.left) / rect.width - 0.5) * 0.5;
    targetX = ((event.clientY - rect.top) / rect.height - 0.5) * 0.22;
  });

  canvas.addEventListener("pointerleave", () => {
    targetX = -0.1;
    targetY = 0;
  });
  let laptopAnimationId = null;
  let laptopVisible = true;

  function animateLaptop() {
    if (!laptopVisible) {
      laptopAnimationId = null;
      return;
    }

    laptopAnimationId = requestAnimationFrame(animateLaptop);

    const time = performance.now() * 0.001;

    laptop.rotation.y += (targetY - laptop.rotation.y) * 0.04;
    laptop.rotation.x += (targetX - laptop.rotation.x) * 0.04;
    laptop.position.y = Math.sin(time * 1.2) * 0.055;

    holograms.forEach((panel, index) => {
      panel.position.y =
        (index === 0 ? 1.6 : 1.5) + Math.sin(time * 1.4 + index) * 0.12;

      panel.rotation.y = Math.sin(time + index) * 0.12;
    });

    energyRing.rotation.z += 0.0025;
    platformRing.rotation.z += 0.004;
    particles.rotation.y += 0.0008;

    platform.material.emissiveIntensity = 0.4 + Math.sin(time * 1.8) * 0.2;

    renderer.render(scene, camera);
  }

  const laptopObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      laptopVisible = entry.isIntersecting;

      if (laptopVisible && laptopAnimationId === null) {
        animateLaptop();
      }
    });
  });

  laptopObserver.observe(canvas);

  animateLaptop();
})();
/* SOFTWARE SERVICE ICON ANIMATION */

document
  .querySelectorAll("#software-services .service-card")
  .forEach((card) => {
    const icon = card.querySelector(".service-icon");

    card.addEventListener("mousemove", (event) => {
      if (!icon) return;

      const rect = card.getBoundingClientRect();

      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;

      const rotateY = (x / rect.width - 0.5) * 30;
      const rotateX = (y / rect.height - 0.5) * -30;

      icon.style.transform = `translateY(-12px) translateZ(35px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale(1.15)`;
    });

    card.addEventListener("mouseleave", () => {
      if (icon) {
        icon.style.transform = "";
      }
    });
  });

/* ===== AI TAGS - HOUSE TO SOFTWARE EXPERIENCE ===== */
(function () {
  const canvas = document.getElementById("experienceCanvas");
  const section = document.querySelector(".scroll-experience");

  if (!canvas || !section || !window.THREE) {
    return;
  }

  const scene = new THREE.Scene();

  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
  camera.position.set(0, 0, 12);

  const renderer = new THREE.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
  });

  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setClearColor(0x000000, 0);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  // LIGHTS

  scene.add(new THREE.AmbientLight(0xffffff, 1.35));

  const mainLight = new THREE.DirectionalLight(0xfff6ea, 1.65);
  mainLight.position.set(-5, 8, 6);
  mainLight.castShadow = true;
  mainLight.shadow.mapSize.width = 1024;
  mainLight.shadow.mapSize.height = 1024;
  mainLight.shadow.camera.near = 1;
  mainLight.shadow.camera.far = 24;
  mainLight.shadow.camera.left = -4.5;
  mainLight.shadow.camera.right = 4.5;
  mainLight.shadow.camera.top = 4.5;
  mainLight.shadow.camera.bottom = -4.5;
  mainLight.shadow.bias = -0.0005;
  scene.add(mainLight);

  // Laptop lighting
  const softwareGlow = new THREE.PointLight(0x008cff, 0, 18);
  softwareGlow.position.set(-2, 2, 5);
  scene.add(softwareGlow);

  const laptopCyanRimLight = new THREE.PointLight(0x00e5ff, 0, 16);
  laptopCyanRimLight.position.set(-3.8, 2.4, 3.6);
  scene.add(laptopCyanRimLight);

  const laptopPurpleRimLight = new THREE.PointLight(0x9d4edd, 0, 16);
  laptopPurpleRimLight.position.set(3.8, 2.2, -1.8);
  scene.add(laptopPurpleRimLight);

  const laptopScreenLight = new THREE.PointLight(0x38bdf8, 0, 8);
  laptopScreenLight.position.set(0, 0.7, 1.4);
  scene.add(laptopScreenLight);

  // GROUPS

  const laptopGroup = new THREE.Group();
  scene.add(laptopGroup);

  function createLaptopCodeEditor() {
    const codeCanvas = document.createElement("canvas");
    codeCanvas.width = 3840;
    codeCanvas.height = 2160; // Sharp 4K CanvasTexture

    const ctx = codeCanvas.getContext("2d");

    const codeLines = [
      [
        ["import ", "#d2a8ff"],
        ["React", "#ffd66b"],
        [", { ", "#f0f6fc"],
        ["useEffect", "#39d5ff"],
        [", ", "#f0f6fc"],
        ["useState", "#39d5ff"],
        [" } ", "#f0f6fc"],
        ["from ", "#d2a8ff"],
        ["'react'", "#7ee787"],
        [";", "#f0f6fc"],
      ],
      [
        ["import ", "#d2a8ff"],
        ["* as THREE ", "#ffd66b"],
        ["from ", "#d2a8ff"],
        ["'three'", "#7ee787"],
        [";", "#f0f6fc"],
      ],
      [],
      [["// AI TAGS INNOVATION — Intelligent Platform", "#8b949e"]],
      [
        ["export interface ", "#d2a8ff"],
        ["EngineConfig", "#ffd66b"],
        [" {", "#f0f6fc"],
      ],
      [
        ["  mode", "#f0f6fc"],
        [": ", "#39d5ff"],
        ["'realtime'", "#7ee787"],
        [" | ", "#d2a8ff"],
        ["'cloud'", "#7ee787"],
        [";", "#f0f6fc"],
      ],
      [
        ["  uptime", "#f0f6fc"],
        [": ", "#39d5ff"],
        ["number", "#ffd66b"],
        [";", "#f0f6fc"],
      ],
      [["}", "#f0f6fc"]],
      [],
      [
        ["export function ", "#d2a8ff"],
        ["AIWorkspace", "#ffd66b"],
        ["() {", "#f0f6fc"],
      ],
      [
        ["  const ", "#d2a8ff"],
        ["[status, setStatus]", "#f0f6fc"],
        [" = ", "#39d5ff"],
        ["useState", "#ffd66b"],
        ["(", "#f0f6fc"],
        ["'DEPLOYED'", "#7ee787"],
        [");", "#f0f6fc"],
      ],
      [
        ["  useEffect", "#ffd66b"],
        ["(() => {", "#f0f6fc"],
      ],
      [
        ["    initCore", "#39d5ff"],
        ["({ ", "#f0f6fc"],
        ["region", "#f0f6fc"],
        [": ", "#39d5ff"],
        ["'IN-SOUTH'", "#7ee787"],
        [", ", "#f0f6fc"],
        ["latency", "#f0f6fc"],
        [": ", "#39d5ff"],
        ["12", "#ffd66b"],
        [" });", "#f0f6fc"],
      ],
      [
        ["    setStatus", "#39d5ff"],
        ["(", "#f0f6fc"],
        ["'BUILDING TOMORROW'", "#7ee787"],
        [");", "#f0f6fc"],
      ],
      [["  }, []);", "#f0f6fc"]],
      [],
      [
        ["  return ", "#d2a8ff"],
        ["<StudioView ", "#39d5ff"],
        ["status", "#ffd66b"],
        ["={", "#f0f6fc"],
        ["status", "#39d5ff"],
        ["} />", "#39d5ff"],
        [";", "#f0f6fc"],
      ],
      [["}", "#f0f6fc"]],
    ];

    const files = [
      { label: "▾ AI-TAGS-APP", color: "#f0f6fc" },
      { label: "  ▾ src", color: "#c9d1d9" },
      { label: "    TS App.tsx", color: "#39d5ff", active: true },
      { label: "    TS core.ts", color: "#8b949e" },
      { label: "    TS scene.ts", color: "#8b949e" },
      { label: "    {} config.json", color: "#ffd66b" },
    ];

    function renderEditor() {
      // Subtle dark VS Code background
      ctx.fillStyle = "#161b22";
      ctx.fillRect(0, 0, 3840, 2160);

      // Top title / tab bar
      ctx.fillStyle = "#1d232c";
      ctx.fillRect(0, 0, 3840, 132);

      // Window control dots
      ["#ff5f56", "#ffbd2e", "#27c93f"].forEach((color, idx) => {
        ctx.beginPath();
        ctx.arc(76 + idx * 64, 66, 18, 0, Math.PI * 2);
        ctx.fillStyle = color;
        ctx.fill();
      });

      // Active editor tab
      ctx.fillStyle = "#161b22";
      ctx.fillRect(620, 18, 620, 114);
      ctx.fillStyle = "#39d5ff";
      ctx.fillRect(620, 18, 620, 8);
      ctx.font = '600 46px Consolas, "Courier New", monospace';
      ctx.fillStyle = "#f0f6fc";
      ctx.fillText("App.tsx", 710, 92);

      // Inactive tab
      ctx.fillStyle = "#8b949e";
      ctx.fillText("core.ts", 1330, 92);

      // Activity bar
      ctx.fillStyle = "#11161d";
      ctx.fillRect(0, 132, 130, 1932);
      ctx.fillStyle = "#39d5ff";
      ctx.fillRect(0, 175, 8, 110);

      // Explorer sidebar
      ctx.fillStyle = "#1a2029";
      ctx.fillRect(130, 132, 490, 1932);
      ctx.strokeStyle = "#2b3340";
      ctx.lineWidth = 3;
      ctx.strokeRect(620, 132, 3220, 1932);

      ctx.font = 'bold 34px "Segoe UI", Arial, sans-serif';
      ctx.fillStyle = "#8b949e";
      ctx.fillText("EXPLORER", 172, 212);

      ctx.font = '600 38px Consolas, "Courier New", monospace';
      files.forEach((file, idx) => {
        const y = 300 + idx * 82;
        if (file.active) {
          ctx.fillStyle = "rgba(57, 213, 255, 0.14)";
          ctx.fillRect(132, y - 48, 486, 68);
        }
        ctx.fillStyle = file.color;
        ctx.fillText(file.label, 166, y);
      });

      // Breadcrumb bar
      ctx.fillStyle = "#19202a";
      ctx.fillRect(622, 132, 3218, 80);
      ctx.font = '500 34px Consolas, "Courier New", monospace';
      ctx.fillStyle = "#8b949e";
      ctx.fillText("src  >  components  >  App.tsx", 686, 184);

      // Subtle active line highlight
      const activeLineIndex = 13;
      ctx.fillStyle = "rgba(57, 213, 255, 0.08)";
      ctx.fillRect(622, 304 + activeLineIndex * 92 - 64, 3218, 86);

      // Large, sharp monospace code lines & line numbers
      ctx.font = '600 66px Consolas, "Courier New", monospace';
      ctx.textBaseline = "alphabetic";

      codeLines.forEach((tokens, i) => {
        const y = 304 + i * 92;

        ctx.fillStyle = i === activeLineIndex ? "#39d5ff" : "#6e7681";
        ctx.fillText(String(i + 1).padStart(2, "0"), 676, y);

        let x = 808;
        tokens.forEach(([text, color]) => {
          ctx.fillStyle = color;
          ctx.fillText(text, x, y);
          x += ctx.measureText(text).width;
        });

        if (i === activeLineIndex) {
          ctx.fillStyle = "#39d5ff";
          ctx.fillRect(x + 8, y - 54, 6, 64);
        }
      });

      // Clean VS Code bottom status bar
      ctx.fillStyle = "#1f2937";
      ctx.fillRect(0, 2064, 3840, 96);
      ctx.fillStyle = "#39d5ff";
      ctx.fillRect(0, 2064, 3840, 4);

      ctx.font = '600 38px Consolas, "Courier New", monospace';
      ctx.fillStyle = "#f0f6fc";
      ctx.fillText("main*   0 Errors   TypeScript React", 64, 2126);
      ctx.fillText("Ln 14, Col 38   Spaces: 2   UTF-8", 2900, 2126);
    }

    renderEditor();

    const texture = new THREE.CanvasTexture(codeCanvas);
    texture.flipY = true;
    texture.generateMipmaps = true;
    texture.minFilter = THREE.LinearMipmapLinearFilter;
    texture.magFilter = THREE.LinearFilter;
    texture.anisotropy = renderer.capabilities.getMaxAnisotropy();
    texture.needsUpdate = true;

    return {
      texture,
      renderEditor: function () {},
    };
  }

  function createHoloPanelTexture(title, accentHex, lines, hasWave) {
    const panelCanvas = document.createElement("canvas");
    panelCanvas.width = 512;
    panelCanvas.height = 360;
    const ctx = panelCanvas.getContext("2d");

    const texture = new THREE.CanvasTexture(panelCanvas);
    texture.minFilter = THREE.LinearFilter;
    texture.magFilter = THREE.LinearFilter;
    texture.anisotropy = renderer.capabilities.getMaxAnisotropy();

    let lastBucket = -1;

    function updatePanel(animTime) {
      const bucket = Math.floor(animTime * 4);
      if (bucket === lastBucket) return;
      lastBucket = bucket;

      ctx.clearRect(0, 0, 512, 360);

      // Dark translucent glass background
      const bgGrad = ctx.createLinearGradient(0, 0, 512, 360);
      bgGrad.addColorStop(0, "rgba(10, 18, 38, 0.88)");
      bgGrad.addColorStop(1, "rgba(28, 14, 54, 0.84)");
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, 512, 360);

      // Top header bar
      ctx.fillStyle = "rgba(0, 217, 255, 0.14)";
      ctx.fillRect(0, 0, 512, 48);

      ctx.fillStyle = accentHex;
      ctx.fillRect(0, 0, 512, 4);

      ctx.font = "bold 17px Consolas, monospace";
      ctx.fillStyle = accentHex;
      ctx.fillText(title, 20, 31);

      // Content lines
      ctx.font = "16px Consolas, monospace";
      lines.forEach(([text, color], idx) => {
        ctx.fillStyle = color;
        ctx.fillText(text, 22, 92 + idx * 32);
      });

      if (hasWave) {
        // Animated telemetry bar/wave inside panel
        ctx.strokeStyle = accentHex;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        for (let x = 22; x <= 486; x += 12) {
          const waveY =
            290 +
            Math.sin(x * 0.045 + animTime * 3.2) * 16 +
            Math.cos(x * 0.09 - animTime * 2) * 7;
          if (x === 22) ctx.moveTo(x, waveY);
          else ctx.lineTo(x, waveY);
        }
        ctx.stroke();
      } else {
        // Animated progress bars
        [0.86, 0.64, 0.92].forEach((base, idx) => {
          const y = 248 + idx * 30;
          const pct = Math.min(
            1,
            Math.max(0.35, base + Math.sin(animTime * 2 + idx) * 0.08),
          );
          ctx.fillStyle = "rgba(255, 255, 255, 0.09)";
          ctx.fillRect(22, y, 466, 12);
          const barGrad = ctx.createLinearGradient(22, y, 488, y);
          barGrad.addColorStop(0, "#00e5ff");
          barGrad.addColorStop(1, "#a855f7");
          ctx.fillStyle = barGrad;
          ctx.fillRect(22, y, 466 * pct, 12);
        });
      }

      texture.needsUpdate = true;
    }

    updatePanel(0);
    return { texture, updatePanel };
  }

  const codeEditor = createLaptopCodeEditor();
  const codeTexture = codeEditor.texture;
  let laptopScreenMaterial = null;

  // ===== HOLOGRAPHIC FLOATING PANELS, PARTICLES & DIGITAL STAGE (INSIDE laptopGroup) =====
  const laptopFxGroup = new THREE.Group();
  laptopGroup.add(laptopFxGroup);

  const fxOpacityItems = [];
  const holoPanels = [];

  function registerFxOpacity(material, baseOpacity) {
    fxOpacityItems.push({ material, baseOpacity });
    return material;
  }

  function addHoloPanel(title, accentHex, lines, hasWave, pos, rotY, size) {
    const panelData = createHoloPanelTexture(title, accentHex, lines, hasWave);
    const panelGroup = new THREE.Group();

    const planeMat = registerFxOpacity(
      new THREE.MeshBasicMaterial({
        map: panelData.texture,
        transparent: true,
        opacity: 0,
        side: THREE.DoubleSide,
        depthWrite: false,
      }),
      0.9,
    );

    const plane = new THREE.Mesh(
      new THREE.PlaneGeometry(size[0], size[1]),
      planeMat,
    );
    panelGroup.add(plane);

    const borderMat = registerFxOpacity(
      new THREE.LineBasicMaterial({
        color: new THREE.Color(accentHex),
        transparent: true,
        opacity: 0,
      }),
      0.8,
    );
    const border = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.PlaneGeometry(size[0], size[1])),
      borderMat,
    );
    border.position.z = 0.01;
    panelGroup.add(border);

    panelGroup.position.set(pos[0], pos[1], pos[2]);
    panelGroup.rotation.y = rotY;
    laptopFxGroup.add(panelGroup);

    holoPanels.push({
      group: panelGroup,
      basePos: new THREE.Vector3(pos[0], pos[1], pos[2]),
      baseRotY: rotY,
      updatePanel: panelData.updatePanel,
      phase: holoPanels.length * 1.7,
    });
  }

  addHoloPanel(
    "// NEURAL TELEMETRY",
    "#00e5ff",
    [
      ["const model = 'AI-TAGS-v4';", "#c792ea"],
      ["cluster.sync({ latency: '12ms' });", "#d6deeb"],
      ["status: ACTIVE // 99.98% UPTIME", "#c3e88d"],
    ],
    true,
    [-2.75, 0.55, 0.35],
    0.36,
    [1.65, 1.15],
  );

  addHoloPanel(
    "// BUILD PIPELINE",
    "#b366ff",
    [
      ["import { WebGL } from 'three';", "#82aaff"],
      ["deploy({ edge: 'GLOBAL' });", "#d6deeb"],
      ["shaders: COMPILED  [OK]", "#00e5ff"],
    ],
    false,
    [2.75, 0.45, 0.3],
    -0.36,
    [1.65, 1.15],
  );

  // Sleek dark reflective metallic-glass stage & neon rings beneath the GLB laptop
  const stageDiscMat = registerFxOpacity(
    new THREE.MeshStandardMaterial({
      color: 0x091124,
      metalness: 0.9,
      roughness: 0.16,
      transparent: true,
      opacity: 0,
    }),
    0.85,
  );
  const stageDisc = new THREE.Mesh(
    new THREE.CylinderGeometry(2.15, 2.35, 0.06, 64),
    stageDiscMat,
  );
  stageDisc.position.set(0, -1.06, 0.05);
  laptopFxGroup.add(stageDisc);

  const cyanRingMat = registerFxOpacity(
    new THREE.MeshBasicMaterial({
      color: 0x00e5ff,
      transparent: true,
      opacity: 0,
    }),
    0.85,
  );
  const cyanStageRing = new THREE.Mesh(
    new THREE.TorusGeometry(2.22, 0.018, 10, 96),
    cyanRingMat,
  );
  cyanStageRing.rotation.x = Math.PI / 2;
  cyanStageRing.position.set(0, -1.02, 0.05);
  laptopFxGroup.add(cyanStageRing);

  const purpleRingMat = registerFxOpacity(
    new THREE.MeshBasicMaterial({
      color: 0x9d4edd,
      transparent: true,
      opacity: 0,
    }),
    0.65,
  );
  const purpleOrbitRing = new THREE.Mesh(
    new THREE.TorusGeometry(2.68, 0.012, 8, 96),
    purpleRingMat,
  );
  purpleOrbitRing.rotation.x = Math.PI / 2.25;
  purpleOrbitRing.position.set(0, -0.45, 0);
  laptopFxGroup.add(purpleOrbitRing);

  // Subtle digital circuit lines radiating around stage
  const circuitPoints = [];
  for (let i = 0; i < 16; i++) {
    const angle = (i / 16) * Math.PI * 2;
    const r1 = 2.3;
    const r2 = i % 2 === 0 ? 2.95 : 2.65;
    circuitPoints.push(
      Math.cos(angle) * r1,
      -1.02,
      Math.sin(angle) * r1 + 0.05,
      Math.cos(angle) * r2,
      -1.02,
      Math.sin(angle) * r2 + 0.05,
    );
  }
  const circuitGeo = new THREE.BufferGeometry();
  circuitGeo.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(circuitPoints, 3),
  );
  const circuitMat = registerFxOpacity(
    new THREE.LineBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0,
    }),
    0.55,
  );
  const circuitLines = new THREE.LineSegments(circuitGeo, circuitMat);
  laptopFxGroup.add(circuitLines);

  // Subtle glowing particles around the laptop
  const laptopParticleCount = 90;
  const laptopParticlePositions = new Float32Array(laptopParticleCount * 3);
  const laptopParticleColors = new Float32Array(laptopParticleCount * 3);
  const cCyan = new THREE.Color(0x00e5ff);
  const cPurple = new THREE.Color(0xa855f7);

  for (let i = 0; i < laptopParticleCount; i++) {
    const radius = 2.0 + Math.random() * 2.2;
    const theta = Math.random() * Math.PI * 2;
    laptopParticlePositions[i * 3] = Math.cos(theta) * radius;
    laptopParticlePositions[i * 3 + 1] = -0.8 + Math.random() * 2.6;
    laptopParticlePositions[i * 3 + 2] = Math.sin(theta) * radius;

    const col = i % 2 === 0 ? cCyan : cPurple;
    laptopParticleColors[i * 3] = col.r;
    laptopParticleColors[i * 3 + 1] = col.g;
    laptopParticleColors[i * 3 + 2] = col.b;
  }

  const laptopParticleGeo = new THREE.BufferGeometry();
  laptopParticleGeo.setAttribute(
    "position",
    new THREE.BufferAttribute(laptopParticlePositions, 3),
  );
  laptopParticleGeo.setAttribute(
    "color",
    new THREE.BufferAttribute(laptopParticleColors, 3),
  );
  const laptopParticleMat = registerFxOpacity(
    new THREE.PointsMaterial({
      size: 0.048,
      vertexColors: true,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }),
    0.85,
  );
  const laptopParticles = new THREE.Points(
    laptopParticleGeo,
    laptopParticleMat,
  );
  laptopFxGroup.add(laptopParticles);

  // ===== LAPTOP HELPER FUNCTIONS =====

  function addBox(parent, material, x, y, z, w, h, d) {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);

    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;

    parent.add(mesh);
    return mesh;
  }

  function ensureScreenUVs(geometry) {
    if (geometry.attributes.uv) return;

    const position = geometry.attributes.position;

    if (!position) return;

    geometry.computeBoundingBox();

    const box = geometry.boundingBox;
    const width = box.max.x - box.min.x || 1;
    const height = box.max.y - box.min.y || 1;

    const uvs = [];

    for (let i = 0; i < position.count; i++) {
      const x = position.getX(i);
      const y = position.getY(i);

      uvs.push((x - box.min.x) / width, (y - box.min.y) / height);
    }

    geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  }

  // ===== REALISTIC BLENDER LAPTOP MODEL =====
  const ktx2Loader = new KTX2Loader();

  ktx2Loader.setTranscoderPath(
    "https://www.gstatic.com/basis-universal/versioned/2021-04-15-ba1c3e4/",
  );

  ktx2Loader.detectSupport(renderer);
  const laptopLoader = new GLTFLoader();
  laptopLoader.setMeshoptDecoder(MeshoptDecoder);
  laptopLoader.setKTX2Loader(ktx2Loader);

  laptopLoader.load(
    "models/laptop.glb",

    function (gltf) {
      const laptopModel = gltf.scene;

      const box = new THREE.Box3().setFromObject(laptopModel);
      const size = box.getSize(new THREE.Vector3());
      const center = box.getCenter(new THREE.Vector3());

      const maxDimension = Math.max(size.x, size.y, size.z);
      const scale = 3.5 / maxDimension;

      laptopModel.scale.setScalar(scale);

      laptopModel.position.set(
        -center.x * scale,
        -center.y * scale,
        -center.z * scale,
      );

      laptopGroup.children.forEach((child) => {
        if (child !== laptopFxGroup) {
          child.visible = false;
        }
      });

      laptopGroup.add(laptopModel);

      laptopModel.traverse((child) => {
        if (child.isMesh) {
          child.castShadow = true;
          child.receiveShadow = true;

          if (child.name.toLowerCase() === "screen") {
            ensureScreenUVs(child.geometry);

            child.material = new THREE.MeshStandardMaterial({
              color: new THREE.Color(0x000000),
              emissive: new THREE.Color(0xffffff),
              emissiveMap: codeTexture,
              emissiveIntensity: 0.92,
              roughness: 0.92,
              metalness: 0.0,
              side: THREE.DoubleSide,
              transparent: true,
              opacity: 0,
              toneMapped: false,
            });

            laptopScreenMaterial = child.material;
          } else if (child.material) {
            child.material = child.material.clone();
            // Enhance metallic silver chassis appearance while keeping baked keyboard/touchpad detail
            child.material.color.lerp(new THREE.Color(0xdbe4ef), 0.35);
            child.material.metalness = Math.max(
              child.material.metalness || 0.65,
              0.78,
            );
            child.material.roughness = Math.min(
              child.material.roughness || 0.35,
              0.28,
            );
            child.material.needsUpdate = true;
          }
        }
      });

      console.log("Realistic laptop model loaded!");
    },

    undefined,

    function (error) {
      console.error("Laptop model loading failed:", error);
    },
  );
  // LAPTOP BODY (fallback while GLB loads)
  const laptopBody = new THREE.Mesh(
    new THREE.BoxGeometry(4.7, 0.18, 2.8),
    new THREE.MeshStandardMaterial({
      color: 0xc5d0dc,
      metalness: 0.88,
      roughness: 0.2,
    }),
  );

  laptopBody.position.set(0, -1.55, 0);
  laptopGroup.add(laptopBody);

  // Laptop keyboard
  const keyboardMat = new THREE.MeshStandardMaterial({
    color: 0x161d29,
    roughness: 0.5,
  });

  addBox(laptopGroup, keyboardMat, 0, -1.43, 0.32, 3.7, 0.035, 1.05);

  // Glass touchpad
  const touchpadMat = new THREE.MeshStandardMaterial({
    color: 0x2c3b4e,
    metalness: 0.5,
    roughness: 0.12,
  });
  addBox(laptopGroup, touchpadMat, 0, -1.44, 1.08, 1.35, 0.02, 0.55);

  // Keyboard keys
  const keyMat = new THREE.MeshStandardMaterial({
    color: 0x2a3647,
    roughness: 0.4,
  });

  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 13; col++) {
      addBox(
        laptopGroup,
        keyMat,
        -1.65 + col * 0.275,
        -1.395,
        -0.05 + row * 0.22,
        0.18,
        0.035,
        0.12,
      );
    }
  }
  const darkMat = new THREE.MeshStandardMaterial({
    color: 0xc5d0dc,
    metalness: 0.85,
    roughness: 0.22,
  });
  // Laptop screen frame
  addBox(laptopGroup, darkMat, 0, -0.15, -1.25, 4.7, 2.7, 0.14);

  // Screen display
  const screenMat = new THREE.MeshBasicMaterial({
    color: 0xffffff,
    map: codeTexture,
    transparent: true,
    opacity: 0.95,
  });

  addBox(laptopGroup, screenMat, 0, -0.15, -1.16, 4.45, 2.45, 0.025);

  // INITIAL POSITIONS

  laptopGroup.scale.setScalar(0.85);

  let sectionDocumentTop = 0;
  let sectionScrollDistance = 1;

  function updateExperienceMetrics() {
    const rect = section.getBoundingClientRect();

    sectionDocumentTop = rect.top + window.scrollY;
    sectionScrollDistance = Math.max(1, rect.height - window.innerHeight);
  }

  function getScrollProgress() {
    const scrollPosition = window.scrollY - sectionDocumentTop;

    return THREE.MathUtils.clamp(scrollPosition / sectionScrollDistance, 0, 1);
  }

  // GROUP VISIBILITY - OPTIMIZED
  let laptopMaterials = null;

  function setOpacity(group, opacity) {
    // Collect materials only once
    if (!laptopMaterials) {
      laptopMaterials = [];

      const materialSet = new Set();

      group.traverse((object) => {
        if (!object.isMesh) return;

        const materials = Array.isArray(object.material)
          ? object.material
          : [object.material];

        materials.forEach((material) => {
          if (material && !materialSet.has(material)) {
            materialSet.add(material);
            laptopMaterials.push(material);
          }
        });
      });
    }

    // Update cached materials
    laptopMaterials.forEach((material) => {
      material.transparent = true;
      material.opacity = opacity;
      material.depthWrite = opacity > 0.95;
    });
  }

  // RESPONSIVE
  const heroSection = canvas.closest(".hero");
  let heroDocumentTop = 0;

  function updateHeroMetrics() {
    if (!heroSection) return;

    const rect = heroSection.getBoundingClientRect();
    heroDocumentTop = rect.top + window.scrollY;
  }
  function resizeScene() {
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;

    console.log("Canvas:", width, height);
    console.log("Camera aspect:", width / height);

    if (!width || !height) return;

    renderer.setSize(width, height, false);

    camera.aspect = width / height;

    // RESPONSIVE CAMERA SETTINGS
    if (width <= 480) {
      camera.fov = 48;
      camera.position.set(0, 0, 12);
    } else if (width <= 768) {
      camera.fov = 45;
      camera.position.set(0, 0, 14);
    } else if (width <= 1100) {
      camera.fov = 42;
      camera.position.set(0, 0, 21);
    } else {
      camera.fov = 42;
      camera.position.set(0, 0, 19);
    }

    camera.lookAt(0, 0, 0);
    camera.updateProjectionMatrix();
    updateExperienceMetrics();
  }
  window.addEventListener("resize", resizeScene);
  resizeScene();

  // ANIMATION
  let time = 0;
  let progress = 0;
  let experienceVisible = false;
  let experienceAnimationId = null;

  const experienceObserver = new IntersectionObserver(
    (entries) => {
      experienceVisible = entries[0].isIntersecting;

      if (experienceVisible && experienceAnimationId === null) {
        animateExperience();
      }
    },
    { threshold: 0 },
  );
  experienceObserver.observe(section);
  const sceneTitle = document.getElementById("sceneTitle");
  const sceneDescription = document.getElementById("sceneDescription");
  if (sceneTitle) {
    sceneTitle.textContent = "ENGINEERING THE DIGITAL FUTURE";
    sceneTitle.style.color = "#00D9FF";
    sceneTitle.style.textShadow = "0 0 15px rgba(0, 217, 255, 0.5)";
  }

  if (sceneDescription) {
    sceneDescription.textContent =
      "Turning innovative ideas into intelligent software.";
  }
  function animateExperience() {
    if (!experienceVisible) {
      experienceAnimationId = null;
      return;
    }

    experienceAnimationId = requestAnimationFrame(animateExperience);

    time += 0.008;

    const target = getScrollProgress();
    progress += (target - progress) * 0.045;

    const laptopOpacity = THREE.MathUtils.smoothstep(progress, 0.05, 0.32);

    softwareGlow.intensity = laptopOpacity * 16;
    laptopCyanRimLight.intensity = laptopOpacity * 9;
    laptopPurpleRimLight.intensity = laptopOpacity * 8;
    laptopScreenLight.intensity = laptopOpacity * 4.5;

    // Laptop visibility
    setOpacity(laptopGroup, laptopOpacity);
    laptopGroup.visible = laptopOpacity > 0.01;

    if (laptopScreenMaterial) {
      laptopScreenMaterial.opacity = laptopOpacity;
      laptopScreenMaterial.emissiveIntensity = 0.92 * laptopOpacity;
    }

    if (laptopOpacity > 0.02) {
      fxOpacityItems.forEach(({ material, baseOpacity }) => {
        material.opacity = baseOpacity * laptopOpacity;
      });

      holoPanels.forEach((panel) => {
        panel.group.position.y =
          panel.basePos.y + Math.sin(time * 2.2 + panel.phase) * 0.09;

        panel.group.rotation.y =
          panel.baseRotY + Math.sin(time * 1.4 + panel.phase) * 0.05;

        panel.updatePanel(time * 2.5);
      });

      purpleOrbitRing.rotation.z = time * 0.55;
      circuitLines.rotation.y = time * 0.12;
      laptopParticles.rotation.y = time * 0.25;
    }

    // Laptop movement
    const scrollPan = (laptopOpacity - 1) * 0.28;

    laptopGroup.rotation.y = scrollPan + Math.sin(time * 0.4) * 0.11;

    laptopGroup.rotation.x = Math.sin(time * 0.3) * 0.025;
    laptopGroup.position.y = Math.sin(time * 1.2) * 0.06;

    laptopGroup.scale.setScalar(0.7 + laptopOpacity * 0.15);

    renderer.render(scene, camera);
  }

  console.log("AI TAGS laptop experience loaded");
})();

/* ===== AI TAGS - PREMIUM CINEMATIC HERO EARTH ===== */
(function () {
  const canvas = document.getElementById("heroBuildingCanvas");

  if (!canvas || !window.THREE) return;

  const scene = new THREE.Scene();

  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
  camera.position.set(0, 0, 19);
  camera.lookAt(0, 0, 0);

  const renderer = new THREE.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
  });

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setClearColor(0x000000, 0);

  if ("outputEncoding" in renderer) {
    renderer.outputEncoding = THREE.sRGBEncoding;
  }

  // EARTH GROUP
  const earthGroup = new THREE.Group();
  earthGroup.position.set(4.5, -1.2, 0);
  scene.add(earthGroup);

  // TEXTURE LOADER
  const loader = new THREE.TextureLoader();

  let completedTextures = 0;
  const totalTextures = 3;

  function onTextureComplete() {
    completedTextures++;

    if (completedTextures === totalTextures) {
      earthGroup.visible = true;
    }
  }

  const earthTexture = loader.load(
    "https://threejs.org/examples/textures/planets/earth_atmos_2048.jpg",
    onTextureComplete,
    undefined,
    onTextureComplete,
  );

  const normalTexture = loader.load(
    "https://threejs.org/examples/textures/planets/earth_normal_2048.jpg",
    onTextureComplete,
    undefined,
    onTextureComplete,
  );

  const cloudTexture = loader.load(
    "https://threejs.org/examples/textures/planets/earth_clouds_1024.png",
    onTextureComplete,
    undefined,
    () => {
      clouds.visible = false;
      onTextureComplete();
    },
  );

  earthTexture.encoding = THREE.sRGBEncoding;
  cloudTexture.encoding = THREE.sRGBEncoding;

  // EARTH SURFACE
  const earth = new THREE.Mesh(
    new THREE.SphereGeometry(3.25, 128, 128),
    new THREE.MeshPhongMaterial({
      map: earthTexture,
      normalMap: normalTexture,
      color: 0xffffff,
      shininess: 28,
      specular: 0x263f65,
    }),
  );

  earthGroup.add(earth);

  // CLOUD LAYER
  const clouds = new THREE.Mesh(
    new THREE.SphereGeometry(3.29, 128, 128),
    new THREE.MeshLambertMaterial({
      map: cloudTexture,
      color: 0xffffff,
      transparent: true,
      opacity: 0.38,
      depthWrite: false,
    }),
  );

  earthGroup.add(clouds);

  // ATMOSPHERE - INNER GLOW
  const atmosphere = new THREE.Mesh(
    new THREE.SphereGeometry(3.48, 96, 96),
    new THREE.MeshBasicMaterial({
      color: 0x20bfff,
      transparent: true,
      opacity: 0.22,
      side: THREE.BackSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }),
  );

  earthGroup.add(atmosphere);

  // ATMOSPHERE - OUTER BLUE HALO
  const outerAtmosphere = new THREE.Mesh(
    new THREE.SphereGeometry(3.68, 96, 96),
    new THREE.MeshBasicMaterial({
      color: 0x087dff,
      transparent: true,
      opacity: 0.1,
      side: THREE.BackSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }),
  );

  earthGroup.add(outerAtmosphere);

  earthGroup.visible = false;

  // RESPONSIVE POSITION
  // Tablets held upright (e.g. 820x1180, 1024x1408) use the same stacked
  // layout as phones: Earth on top, text below. Otherwise the Earth is
  // pushed off the right edge of the narrow screen.
  function isStackedTablet() {
    return (
      window.innerWidth > 768 &&
      window.innerWidth <= 1100 &&
      window.innerHeight > window.innerWidth
    );
  }

  // Remembers where the layout wants the Earth (set by adjustEarthForMobile)
  let earthBaseX = 4.5;

  function adjustEarthForMobile() {
    const width = window.innerWidth;

    if (width <= 400) {
      earthGroup.position.set(0, 3.5, 0);
    } else if (width <= 480) {
      earthGroup.position.set(0, 3.4, 0);
    } else if (width <= 768) {
      earthGroup.position.set(0, 3.0, 0);
    } else if (isStackedTablet()) {
      earthGroup.position.set(0, 2.8, 0);
    } else if (width <= 1100) {
      earthGroup.position.set(3.8, -0.5, 0);
    } else {
      earthGroup.position.set(4.5, -1.2, 0);
    }

    earthBaseX = earthGroup.position.x;
  }

  adjustEarthForMobile();
  window.addEventListener("resize", adjustEarthForMobile);

  // ORBIT RING 1
  const ring1 = new THREE.Mesh(
    new THREE.TorusGeometry(4.15, 0.012, 8, 180),
    new THREE.MeshBasicMaterial({
      color: 0x16caff,
      transparent: true,
      opacity: 0.48,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }),
  );

  ring1.rotation.set(1.1, 0.3, 0.25);
  earthGroup.add(ring1);

  // ORBIT RING 2
  const ring2 = new THREE.Mesh(
    new THREE.TorusGeometry(4.4, 0.009, 8, 180),
    new THREE.MeshBasicMaterial({
      color: 0x777bff,
      transparent: true,
      opacity: 0.35,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }),
  );

  ring2.rotation.set(0.4, 1, 0.7);
  earthGroup.add(ring2);

  // CINEMATIC LIGHTING
  scene.add(new THREE.AmbientLight(0xc5e5ff, 0.65));

  const heroSunlight = new THREE.DirectionalLight(0xffffff, 2.8);
  heroSunlight.position.set(-5, 4, 7);
  scene.add(heroSunlight);

  const heroBlueLight = new THREE.PointLight(0x168cff, 28, 20);
  heroBlueLight.position.set(4, -2, 5);
  scene.add(heroBlueLight);

  const rimLight = new THREE.PointLight(0x00dfff, 18, 16);
  rimLight.position.set(5, 3, -4);
  scene.add(rimLight);

  // SPACE PARTICLES
  const positions = [];

  for (let i = 0; i < 650; i++) {
    positions.push(
      (Math.random() - 0.5) * 22,
      (Math.random() - 0.5) * 14,
      (Math.random() - 0.5) * 12,
    );
  }

  const particleGeometry = new THREE.BufferGeometry();

  particleGeometry.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(positions, 3),
  );

  const particles = new THREE.Points(
    particleGeometry,
    new THREE.PointsMaterial({
      color: 0x40caff,
      size: 0.035,
      transparent: true,
      opacity: 0.55,
      depthWrite: false,
      sizeAttenuation: true,
    }),
  );

  scene.add(particles);

  // HERO SCROLL METRICS
  const heroSection = canvas.closest(".hero");
  let heroDocumentTop = 0;

  function updateHeroMetrics() {
    if (!heroSection) return;

    const rect = heroSection.getBoundingClientRect();
    heroDocumentTop = rect.top + window.scrollY;
  }

  // RESPONSIVE CAMERA
  function resizeEarth() {
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;

    if (!width || !height) return;

    renderer.setSize(width, height, false);
    camera.aspect = width / height;

    if (width <= 480) {
      camera.fov = 48;
      camera.position.set(0, 0, 19);
    } else if (width <= 768) {
      camera.fov = 46;
      camera.position.set(0, 0, 21);
    } else if (width <= 1100) {
      camera.fov = 48;
      camera.position.set(0, 0, 19);
    } else {
      camera.fov = 42;
      camera.position.set(0, 0, 19);
    }

    camera.lookAt(0, 0, 0);
    camera.updateProjectionMatrix();

    updateHeroMetrics();
  }

  window.addEventListener("resize", resizeEarth);
  resizeEarth();

  // MOUSE MOVEMENT
  let mouseX = 0;
  let mouseY = 0;

  window.addEventListener(
    "mousemove",
    (event) => {
      mouseX = (event.clientX / window.innerWidth - 0.5) * 0.18;
      mouseY = (event.clientY / window.innerHeight - 0.5) * 0.12;
    },
    { passive: true },
  );

  // ANIMATION
  let time = 0;
  let earthAnimationId = null;
  let earthVisible = false;

  function animateEarthHero() {
    if (!earthVisible) {
      earthAnimationId = null;
      return;
    }

    earthAnimationId = requestAnimationFrame(animateEarthHero);

    time += 0.003;

    // SCROLL ZOOM OUT
    const exitProgress = THREE.MathUtils.clamp(
      (window.scrollY - heroDocumentTop) / (window.innerHeight * 0.8),
      0,
      1,
    );

    const earthScale = 1.3 - exitProgress * 0.35;

    const responsiveScale =
      window.innerWidth <= 400
        ? 0.5
        : window.innerWidth <= 480
          ? 0.6
          : window.innerWidth <= 768
            ? 0.8
            : isStackedTablet()
              ? 0.8
              : window.innerWidth <= 1100
                ? 0.95
                : 1;

    // Keep the whole Earth (and its rings) inside the canvas for ANY
    // screen shape, e.g. 320x1440 phones or square 1440x1440 windows.
    const halfWidth =
      Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) *
      camera.position.z *
      camera.aspect;
    const fitX = earthBaseX > 0 ? Math.min(earthBaseX, halfWidth * 0.44) : 0;
    earthGroup.position.x = fitX;
    const maxScale = (halfWidth * 0.96 - Math.abs(fitX)) / 4.4;

    earthGroup.scale.setScalar(
      Math.max(0.2, Math.min(responsiveScale * earthScale, maxScale)),
    );

    // EARTH FADE
    const fadeOpacity = 1 - exitProgress;

    earth.material.transparent = true;
    earth.material.opacity = fadeOpacity;

    clouds.material.opacity = 0.38 * fadeOpacity;
    atmosphere.material.opacity = 0.22 * fadeOpacity;
    outerAtmosphere.material.opacity = 0.1 * fadeOpacity;

    ring1.material.opacity = 0.48 * fadeOpacity;
    ring2.material.opacity = 0.35 * fadeOpacity;

    particles.material.opacity = 0.55 * fadeOpacity;

    // NATURAL ROTATION
    earth.rotation.y += 0.00025;
    clouds.rotation.y += 0.00034;

    // ORBIT MOVEMENT
    ring1.rotation.z += 0.0008;
    ring2.rotation.z -= 0.0006;

    // SUBTLE MOUSE PARALLAX
    earthGroup.rotation.y += (mouseX - earthGroup.rotation.y) * 0.008;
    earthGroup.rotation.x += (mouseY - earthGroup.rotation.x) * 0.008;

    // SOFT PARTICLE MOVEMENT
    particles.rotation.y += 0.0003;
    particles.rotation.x = Math.sin(time * 0.3) * 0.015;

    renderer.render(scene, camera);
  }

  // START / STOP WHEN HERO IS VISIBLE
  const earthObserver = new IntersectionObserver(
    (entries) => {
      earthVisible = entries[0].isIntersecting;

      if (earthVisible && earthAnimationId === null) {
        animateEarthHero();
      }
    },
    { threshold: 0 },
  );

  earthObserver.observe(heroSection || canvas);

  console.log("AI TAGS Premium Cinematic Earth loaded");
})();

// ===== AI TAGS CINEMATIC PARTICLE + FLOATING WORD INTRO =====
(function () {
  const intro = document.getElementById("logoIntro");
  const canvas = document.getElementById("logoParticles");
  const logo = intro?.querySelector(".intro-logo");

  if (!intro || !canvas || !logo) return;

  // Keep the intro from replaying when returning from an internal page or refreshing.
  if (location.hash === "#home") {
    sessionStorage.setItem("aitagsLogoIntroPlayed", "yes");
  }

  if (sessionStorage.getItem("aitagsLogoIntroPlayed") === "yes") {
    intro.style.display = "none";
    document.body.style.overflow = "";
    return;
  }

  sessionStorage.setItem("aitagsLogoIntroPlayed", "yes");

  const ctx = canvas.getContext("2d");
  if (!ctx) {
    intro.style.display = "none";
    document.body.style.overflow = "";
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

// ===== RESPONSIVE NAVBAR, SMOOTH SCROLL & ACTIVE SECTION UNDERLINE =====
(function () {
  const header = document.querySelector(".header");
  const navbar = document.getElementById("mainNavbar");
  const navToggle = document.getElementById("navToggle");

  if (!header || !navbar) return;

  const navLinks = Array.from(navbar.querySelectorAll("a.nav-link"));

  function closeMobileMenu() {
    navbar.classList.remove("open");
    if (navToggle) {
      navToggle.classList.remove("is-active");
      navToggle.setAttribute("aria-expanded", "false");
    }
  }

  if (navToggle) {
    navToggle.addEventListener("click", () => {
      const isOpen = navbar.classList.toggle("open");
      navToggle.classList.toggle("is-active", isOpen);
      navToggle.setAttribute("aria-expanded", String(isOpen));
    });

    document.addEventListener("click", (event) => {
      if (!header.contains(event.target)) {
        closeMobileMenu();
      }
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        closeMobileMenu();
      }
    });

    window.addEventListener("resize", () => {
      if (window.innerWidth > 900) {
        closeMobileMenu();
      }
    });
  }

  const sectionTargets = {
    home: document.querySelector(".hero"),
    services: document.querySelector(".universe-selection"),
    about: document.getElementById("about"),
    contact: document.getElementById("contact"),
  };

  navLinks.forEach((link) => {
    link.addEventListener("click", (event) => {
      const sectionKey = link.dataset.section;
      closeMobileMenu();

      if (sectionKey === "home") {
        event.preventDefault();
        console.log("HOME CLICK EVENT WORKING");
        window.scrollTo({ top: 0, behavior: "smooth" });
      } else if (sectionKey === "services" && sectionTargets.services) {
        event.preventDefault();
        const headerOffset = header.offsetHeight + 28;
        const targetTop =
          sectionTargets.services.getBoundingClientRect().top +
          window.scrollY -
          headerOffset;
        window.scrollTo({ top: Math.max(0, targetTop), behavior: "smooth" });
      }
    });
  });

  function setActiveLink(sectionKey) {
    navLinks.forEach((link) => {
      link.classList.toggle("active", link.dataset.section === sectionKey);
    });
  }

  function updateNavbarOnScroll() {
    header.classList.toggle("is-scrolled", window.scrollY > 30);

    const sections = Object.entries(sectionTargets)
      .filter(([, el]) => Boolean(el))
      .map(([key, el]) => ({
        key,
        top: el.getBoundingClientRect().top + window.scrollY,
      }))
      .sort((a, b) => a.top - b.top);

    if (!sections.length) return;

    const scrollMarker = window.scrollY + header.offsetHeight + 120;
    let currentKey = sections[0].key;

    for (const section of sections) {
      if (scrollMarker >= section.top) {
        currentKey = section.key;
      }
    }

    if (
      window.innerHeight + window.scrollY >=
      document.documentElement.scrollHeight - 40
    ) {
      currentKey = sections[sections.length - 1].key;
    }

    setActiveLink(currentKey);
  }

  let ticking = false;
  window.addEventListener(
    "scroll",
    () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          updateNavbarOnScroll();
          ticking = false;
        });
        ticking = true;
      }
    },
    { passive: true },
  );

  updateNavbarOnScroll();
})();
/* ===== CINEMATIC SCROLL REVEAL ===== */
(function () {
  const sections = document.querySelectorAll(
    ".civil-3d-container, .software-3d-container",
  );

  if (!sections.length) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("scene-visible");
        } else {
          entry.target.classList.remove("scene-visible");
        }
      });
    },
    {
      threshold: 0.18,
    },
  );

  sections.forEach((section) => observer.observe(section));
})();
/* ===== OPTIMIZED 3D SCROLL PARALLAX ===== */
(function () {
  const scenes = [
    {
      canvas: document.getElementById("civilBuildingCanvas"),
      container: document.querySelector(".civil-3d-container"),
    },
    {
      canvas: document.getElementById("softwareLaptopCanvas"),
      container: document.querySelector(".software-3d-container"),
    },
  ];

  function updateScrollParallax() {
    scenes.forEach(({ canvas, container }) => {
      if (!canvas || !container) return;

      const rect = container.getBoundingClientRect();
      const vh = window.innerHeight;

      const progress = Math.max(
        -1,
        Math.min(1, (vh * 0.5 - (rect.top + rect.height * 0.5)) / vh),
      );

      canvas.style.transform = `translateY(${progress * -16}px) scale(${1 + Math.abs(progress) * 0.025})`;
    });
  }

  let ticking = false;

  function requestUpdate() {
    if (ticking) return;

    ticking = true;

    requestAnimationFrame(() => {
      updateScrollParallax();
      ticking = false;
    });
  }

  window.addEventListener("scroll", requestUpdate, { passive: true });
  window.addEventListener("resize", requestUpdate);

  updateScrollParallax();
})();
/* ===== GLOBAL SCROLL PROGRESS + BACK TO TOP ===== */

(function () {
  const progress = document.getElementById("scrollProgress");
  const topButton = document.getElementById("backToTop");

  if (!progress || !topButton) return;

  let ticking = false;

  function updateScroll() {
    const scrollable =
      document.documentElement.scrollHeight - window.innerHeight;

    const percentage = scrollable > 0 ? (window.scrollY / scrollable) * 100 : 0;

    progress.style.width = percentage + "%";

    topButton.classList.toggle("visible", window.scrollY > 400);

    ticking = false;
  }

  window.addEventListener(
    "scroll",
    () => {
      if (!ticking) {
        requestAnimationFrame(updateScroll);
        ticking = true;
      }
    },
    { passive: true },
  );

  topButton.addEventListener("click", () => {
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  });

  updateScroll();
})();
/* ===== SCROLL REVEAL OBSERVER ===== */

document.addEventListener("DOMContentLoaded", () => {
  const revealElements = document.querySelectorAll(
    "section h1, section h2, section h3, section p, .service-card, .portfolio-card",
  );

  revealElements.forEach((element) => {
    element.classList.add("reveal");
  });

  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("active");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15 },
  );

  revealElements.forEach((element) => {
    revealObserver.observe(element);
  });
});
/* ===== MOUSE SPOTLIGHT MOVEMENT ===== */

if (window.matchMedia("(pointer: fine)").matches) {
  let spotlightFrame = null;

  document.addEventListener(
    "mousemove",
    (event) => {
      if (spotlightFrame) return;

      spotlightFrame = requestAnimationFrame(() => {
        document.body.style.setProperty("--mouse-x", `${event.clientX}px`);
        document.body.style.setProperty("--mouse-y", `${event.clientY}px`);
        spotlightFrame = null;
      });
    },
    { passive: true },
  );
}

const heroWords = [
  "INNOVATION",
  "TECHNOLOGY",
  "CREATIVITY",
  "DIGITAL FUTURE",
  "NEW POSSIBILITIES",
];

let heroWordIndex = 0;

const heroChangingText = document.getElementById("heroChangingText");

if (heroChangingText) {
  setInterval(() => {
    heroChangingText.style.animation = "none";
    heroChangingText.offsetHeight;

    heroWordIndex = (heroWordIndex + 1) % heroWords.length;

    heroChangingText.textContent = heroWords[heroWordIndex];
    heroChangingText.style.animation =
      "textShine 3s linear infinite, textReveal 0.8s ease";
  }, 2500);
}

/* ===== SERVICE CARD MOUSE LIGHT ===== */
document.querySelectorAll(".service-card").forEach((card) => {
  card.addEventListener("mousemove", (event) => {
    const rect = card.getBoundingClientRect();

    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;

    card.style.setProperty("--card-mouse-x", `${x}px`);
    card.style.setProperty("--card-mouse-y", `${y}px`);
  });
});
