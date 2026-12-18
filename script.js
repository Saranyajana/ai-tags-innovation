"use strict";

const API = "https://ai-tags-backend.onrender.com";

// =====================================
// MOBILE NAVIGATION
// =====================================

const header = document.querySelector(".header");
const navbar = document.getElementById("mainNavbar");
const navToggle = document.getElementById("navToggle");

function closeMenu() {
  if (!navbar || !navToggle) return;

  navbar.classList.remove("open", "active");
  navToggle.classList.remove("is-active");
  navToggle.setAttribute("aria-expanded", "false");
}

if (navbar && navToggle) {
  navToggle.addEventListener("click", () => {
    const isOpen = !navbar.classList.contains("open");

    navbar.classList.toggle("open", isOpen);
    navbar.classList.toggle("active", isOpen);
    navToggle.classList.toggle("is-active", isOpen);
    navToggle.setAttribute("aria-expanded", String(isOpen));
  });

  navbar.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", closeMenu);
  });

  document.addEventListener("click", (event) => {
    if (header && !header.contains(event.target)) closeMenu();
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeMenu();
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth > 900) closeMenu();
  });
}

// =====================================
// HEADER, SCROLL PROGRESS & BACK TO TOP
// =====================================

const progressBar = document.getElementById("scrollProgress");
const backToTop = document.getElementById("backToTop");

function handleScroll() {
  const scrollTop = window.scrollY;
  const scrollable = document.documentElement.scrollHeight - window.innerHeight;

  if (header) {
    header.classList.toggle("scrolled", scrollTop > 30);
  }

  if (progressBar) {
    progressBar.style.width =
      (scrollable > 0 ? (scrollTop / scrollable) * 100 : 0) + "%";
  }

  if (backToTop) {
    backToTop.classList.toggle("visible", scrollTop > 450);
  }
}

window.addEventListener("scroll", handleScroll, { passive: true });
handleScroll();

if (backToTop) {
  backToTop.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
}

// =====================================
// ACTIVE NAVIGATION LINK
// =====================================

const navLinks = document.querySelectorAll('#mainNavbar a[href^="#"]');

const sections = [...navLinks]
  .map((link) => document.querySelector(link.getAttribute("href")))
  .filter(Boolean);

if ("IntersectionObserver" in window && sections.length) {
  const sectionObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;

        navLinks.forEach((link) => {
          link.classList.toggle(
            "active",
            link.getAttribute("href") === "#" + entry.target.id,
          );
        });
      });
    },
    { rootMargin: "-35% 0px -55% 0px" },
  );

  sections.forEach((section) => sectionObserver.observe(section));
}

// =====================================
// SCROLL REVEAL
// =====================================

const revealItems = document.querySelectorAll(
  ".reveal, .service-card, .why-card, .technology-card, .about-content, .about-visual, .glass-card, .tech-stack-card, .process-card, .web-process-card, .faq-item, .media-card, .split-intro",
);

if ("IntersectionObserver" in window) {
  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          entry.target.classList.add("reveal-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 },
  );

  revealItems.forEach((item) => {
    item.classList.add("reveal");
    revealObserver.observe(item);
  });
} else {
  revealItems.forEach((item) => item.classList.add("visible"));
}

// =====================================
// ENQUIRY FORM
// =====================================

function showEnquiryMessage(form, message, type, enquiryId) {
  let output = form.querySelector(".enquiry-message");

  if (!output) {
    output = document.createElement("div");
    output.className = "enquiry-message";
    output.setAttribute("role", "status");
    form.appendChild(output);
  }

  output.replaceChildren();

  output.style.cssText = `
    padding:16px;
    margin-top:16px;
    border-radius:10px;
    text-align:center;
    line-height:1.6;
    background:${type === "success" ? "#eaf8ff" : "#fff0f0"};
    color:${type === "success" ? "#102a43" : "#b42318"};
    border:1px solid ${type === "success" ? "#b9e5f3" : "#ffcaca"};
  `;

  const paragraph = document.createElement("p");
  paragraph.textContent = message;
  output.appendChild(paragraph);

  if (type === "success" && enquiryId != null) {
    const id = document.createElement("strong");
    id.textContent = "ENQUIRY ID: " + enquiryId;
    output.appendChild(id);

    const copy = document.createElement("button");
    copy.type = "button";
    copy.textContent = "Copy ID";
    copy.style.cssText =
      "margin-left:12px;padding:9px 14px;border:0;border-radius:7px;background:#102a43;color:white;cursor:pointer";

    copy.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(String(enquiryId));
        copy.textContent = "Copied!";
      } catch {
        copy.textContent = "Copy failed";
      }
    });

    output.appendChild(copy);
  }
}

async function submitEnquiry(form) {
  if (
    form.dataset.initialized === "true" ||
    form.dataset.inlineSubmit === "true"
  )
    return;
  form.dataset.initialized = "true";

  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    if (!form.reportValidity()) return;

    const submitButton = form.querySelector(
      'button[type="submit"], input[type="submit"], #submitEnquiry',
    );

    const originalText = submitButton ? submitButton.textContent : "";

    if (submitButton) {
      submitButton.disabled = true;
      submitButton.textContent = "Submitting...";
    }

    const getValue = (...keys) => {
      for (const key of keys) {
        const field =
          form.elements.namedItem(key) || document.getElementById(key);
        if (field && String(field.value || "").trim()) {
          return String(field.value).trim();
        }
      }
      return "";
    };

    const consentField = form.querySelector(
      "#whatsappConsent, [name='whatsappConsent']",
    );

    const enquiry = {
      customerName: getValue("customerName", "softwareCustomerName"),
      phoneNumber: getValue(
        "phoneNumber",
        "customerPhone",
        "softwareCustomerPhone",
      ),
      customerEmail: getValue("customerEmail"),
      serviceType:
        getValue(
          "serviceType",
          "softwareService",
          "civilService",
        ) || "General Enquiry",
      projectDetails: getValue("projectDetails", "softwareProjectDetails"),
      whatsappConsent: Boolean(consentField && consentField.checked),
    };

    try {
      const response = await fetch(`${API}/api/enquiries`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(enquiry),
      });

      if (!response.ok) {
        throw new Error("Enquiry submission failed");
      }

      const result = await response.json();

      showEnquiryMessage(
        form,
        "Your enquiry has been submitted successfully!",
        "success",
        result.id,
      );

      form.reset();
    } catch (error) {
      console.error("Enquiry error:", error);

      showEnquiryMessage(
        form,
        "Unable to submit your enquiry. Please try again or contact us on WhatsApp.",
        "error",
      );
    } finally {
      if (submitButton) {
        submitButton.disabled = false;
        submitButton.textContent = originalText || "Submit Enquiry";
      }
    }
  });
}

[
  document.getElementById("enquiryForm"),
  document.getElementById("civilEnquiryForm"),
  document.getElementById("softwareEnquiryForm"),
]
  .filter(Boolean)
  .forEach(submitEnquiry);

// =====================================
// VISITOR ANALYTICS CONSENT
// =====================================

const consentBanner = document.getElementById("visitorConsentBanner");
const acceptTracking = document.getElementById("acceptVisitorTracking");
const rejectTracking = document.getElementById("rejectVisitorTracking");

function getConsent() {
  try {
    return localStorage.getItem("visitorAnalyticsConsent");
  } catch {
    return null;
  }
}

function setConsent(value) {
  try {
    localStorage.setItem("visitorAnalyticsConsent", value);
  } catch (error) {
    console.error("Consent storage error:", error);
  }
}

if (consentBanner && getConsent() === null) {
  consentBanner.style.display = "block";
}

if (acceptTracking) {
  acceptTracking.addEventListener("click", () => {
    setConsent("accepted");

    if (consentBanner) consentBanner.style.display = "none";

    trackWebsiteVisit();
  });
}

if (rejectTracking) {
  rejectTracking.addEventListener("click", () => {
    setConsent("rejected");

    if (consentBanner) consentBanner.style.display = "none";
  });
}

function getVisitorId() {
  try {
    let id = localStorage.getItem("aitagVisitorId");

    if (!id) {
      id =
        window.crypto && crypto.randomUUID
          ? crypto.randomUUID()
          : "visitor-" + Date.now() + "-" + Math.random().toString(36).slice(2);

      localStorage.setItem("aitagVisitorId", id);
    }

    return id;
  } catch {
    return null;
  }
}

async function trackWebsiteVisit() {
  if (getConsent() !== "accepted") return;

  const path = window.location.pathname.toLowerCase();
  if (path !== "/" && !path.endsWith("/index.html")) return;

  const visitorId = getVisitorId();
  if (!visitorId) return;

  try {
    const response = await fetch(`${API}/api/visitors/track`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        visitorId,
        pagePath: "/",
        eventType: "PAGE_VIEW",
      }),
    });

    if (!response.ok) {
      console.error("Visitor tracking failed:", response.status);
    }
  } catch (error) {
    console.error("Visitor tracking error:", error);
  }
}

if (getConsent() === "accepted") {
  window.addEventListener(
    "load",
    () => {
      if ("requestIdleCallback" in window) {
        requestIdleCallback(trackWebsiteVisit, { timeout: 2000 });
      } else {
        setTimeout(trackWebsiteVisit, 1500);
      }
    },
    { once: true },
  );
}

console.log("AI TAGS INNOVATION website scripts loaded.");
